import { Module } from "@nestjs/common";
import { PassportModule } from "@nestjs/passport";
import { JwtModule } from "@nestjs/jwt";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { RolesGuard } from "./guards/roles.guard";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { JwtAccessStrategy } from "./strategies/jwt-access.strategy";
import { RedisModule } from "src/infrastructure/database/redis/redis.module";

@Module({
  imports: [
    PassportModule.register({
      defaultStrategy: "jwt"
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>("auth.accessSecret") as string
      })
    }),
    RedisModule
  ],
  providers: [AuthService, RolesGuard, JwtAuthGuard, JwtAccessStrategy],
  controllers: [AuthController],
  exports: [AuthService, RolesGuard, JwtAuthGuard, JwtModule]
})
export class AuthModule {}
