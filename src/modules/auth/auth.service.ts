import {
  Injectable,
  BadRequestException,
  NotFoundException
} from "@nestjs/common";
import * as bcrypt from "bcrypt";
import { PrismaService } from "src/infrastructure/database/prisma/prisma.service";
import { RedisService } from "src/infrastructure/database/redis/redis.service";
import * as crypto from "crypto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService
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

    return safeUser;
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

    return safeUser;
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
}
