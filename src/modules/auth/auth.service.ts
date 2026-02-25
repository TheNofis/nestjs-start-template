import {
  Injectable,
  BadRequestException,
  NotFoundException,
  UnauthorizedException
} from "@nestjs/common";
import * as bcrypt from "bcrypt";
import * as crypto from "crypto";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "src/infrastructure/database/prisma/prisma.service";
import { RedisService } from "src/infrastructure/database/redis/redis.service";
import { JwtPayload } from "./strategies/jwt-access.strategy";
import { UserRole } from "@prisma/client";

interface SafeUser {
  id: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  middleName?: string | null;
  phone?: string | null;
  isActive: boolean;
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface RefreshTokenPayload extends JwtPayload {
  jti: string;
  type: "refresh";
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return null;
    }

    if (!user.isActive) {
      return null;
    }

    const { passwordHash, ...safeUser } = user as any;

    return safeUser as SafeUser;
  }

  async login(email: string, password: string): Promise<{
    user: SafeUser;
    tokens: AuthTokens;
  }> {
    const user = await this.validateUser(email, password);

    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const tokens = await this.generateTokens(user);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    return { user, tokens };
  }

  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    middleName?: string;
  }) {
    const existing = await this.prisma.user.findUnique({
      where: { email: data.email }
    });

    if (existing) {
      throw new BadRequestException("User with this email already exists");
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        middleName: data.middleName ?? null
      }
    });

    const { passwordHash: _, ...safeUser } = user as any;

    return safeUser as SafeUser;
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.passwordHash
    );

    if (!isPasswordValid) {
      throw new BadRequestException("Current password is incorrect");
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash }
    });

    return { success: true };
  }

  async requestPasswordReset(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email }
    });

    if (!user) return { success: true };

    const token = crypto.randomBytes(24).toString("hex");
    const key = `password-reset:${token}`;

    await this.redis.set(
      key,
      JSON.stringify({ userId: user.id }),
      60 * 60 // 1 час
    );

    return { success: true };
  }

  async resetPassword(token: string, newPassword: string) {
    const key = `password-reset:${token}`;
    const payload = await this.redis.get<{ userId: string }>(key);

    if (!payload?.userId) {
      throw new BadRequestException("Invalid or expired token");
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await this.prisma.user.update({
      where: { id: payload.userId },
      data: { passwordHash }
    });

    await this.redis.delete(key);

    return { success: true };
  }

  async refreshTokens(refreshToken: string): Promise<{
    user: SafeUser;
    tokens: AuthTokens;
  }> {
    if (!refreshToken) {
      throw new UnauthorizedException("Refresh token is missing");
    }

    const refreshSecret = this.configService.get<string>("auth.refreshSecret");

    let payload: RefreshTokenPayload;
    try {
      payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(
        refreshToken,
        {
          secret: refreshSecret
        }
      );
    } catch {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    if (payload.type !== "refresh" || !payload.jti) {
      throw new UnauthorizedException("Invalid refresh token");
    }

    const key = this.getRefreshTokenKey(payload.sub, payload.jti);
    const exists = await this.redis.get<string>(key);

    if (!exists) {
      throw new UnauthorizedException("Refresh token revoked or expired");
    }

    await this.redis.delete(key);

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub }
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException("User not found or inactive");
    }

    const { passwordHash, ...safeUser } = user as any;

    const tokens = await this.generateTokens(safeUser as SafeUser);

    return { user: safeUser as SafeUser, tokens };
  }

  async logout(refreshToken: string | null | undefined): Promise<void> {
    if (!refreshToken) {
      return;
    }

    const refreshSecret = this.configService.get<string>("auth.refreshSecret");

    try {
      const payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(
        refreshToken,
        {
          secret: refreshSecret
        }
      );

      if (payload.type !== "refresh" || !payload.jti) {
        return;
      }

      const key = this.getRefreshTokenKey(payload.sub, payload.jti);
      await this.redis.delete(key);
    } catch {
      return;
    }
  }

  private async generateTokens(user: SafeUser): Promise<AuthTokens> {
    const accessPayload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role
    };

    const accessExpiresIn =
      this.configService.get<string>("auth.accessExpiresIn") ?? "15m";
    const refreshExpiresIn =
      this.configService.get<string>("auth.refreshExpiresIn") ?? "7d";

    const accessToken = await this.jwtService.signAsync(
      accessPayload as any,
      {
        secret: this.configService.get<string>("auth.accessSecret") as string,
        expiresIn: accessExpiresIn as any
      }
    );

    const jti = crypto.randomUUID();

    const refreshPayload: RefreshTokenPayload = {
      ...accessPayload,
      jti,
      type: "refresh"
    };

    const refreshToken = await this.jwtService.signAsync(
      refreshPayload as any,
      {
        secret: this.configService.get<string>("auth.refreshSecret") as string,
        expiresIn: refreshExpiresIn as any
      }
    );

    await this.saveRefreshToken(accessPayload.sub, jti);

    return { accessToken, refreshToken };
  }

  private async saveRefreshToken(userId: string, jti: string): Promise<void> {
    const key = this.getRefreshTokenKey(userId, jti);
    const ttlSeconds = this.getSecondsFromDuration(
      this.configService.get<string>("auth.refreshExpiresIn") ?? "7d"
    );

    await this.redis.set(key, "1", ttlSeconds);
  }

  private getRefreshTokenKey(userId: string, jti: string): string {
    return `auth:refresh:${userId}:${jti}`;
  }

  private getSecondsFromDuration(value: string): number {
    const match = /^(\d+)([smhd])?$/i.exec(value.trim());

    if (!match) {
      return 0;
    }

    const amount = parseInt(match[1], 10);
    const unit = (match[2] ?? "s").toLowerCase();

    const multipliers: Record<string, number> = {
      s: 1,
      m: 60,
      h: 60 * 60,
      d: 60 * 60 * 24
    };

    return amount * (multipliers[unit] ?? 1);
  }
}

