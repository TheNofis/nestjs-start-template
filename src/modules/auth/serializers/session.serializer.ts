import { Injectable } from "@nestjs/common";
import { PassportSerializer } from "@nestjs/passport";
import { PrismaService } from "src/infrastructure/database/prisma/prisma.service";

@Injectable()
export class SessionSerializer extends PassportSerializer {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  serializeUser(user: any, done: (err: any, id?: any) => void): any {
    done(null, user.id);
  }

  async deserializeUser(
    id: string,
    done: (err: any, payload?: any) => void
  ): Promise<any> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id }
      });

      if (!user) {
        return done(null, null);
      }

      const { passwordHash, ...safeUser } = user as any;

      return done(null, safeUser);
    } catch (error) {
      return done(error, null);
    }
  }
}
