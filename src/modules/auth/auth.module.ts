import { Module } from "@nestjs/common";
import { PassportModule } from "@nestjs/passport";
import { AuthService } from "./auth.service";
import { LocalStrategy } from "./strategies/local.strategy";
import { SessionSerializer } from "./serializers/session.serializer";
import { AuthController } from "./auth.controller";
import { RolesGuard } from "./guards/roles.guard";
import { AuthenticatedGuard } from "./guards/authenticated.guard";
import { RedisModule } from "src/infrastructure/database/redis/redis.module";

@Module({
  imports: [
    PassportModule.register({
      session: true
    }),
    RedisModule
  ],
  providers: [
    AuthService,
    LocalStrategy,
    RolesGuard,
    AuthenticatedGuard,
    SessionSerializer
  ],
  controllers: [AuthController],
  exports: [SessionSerializer, AuthService, RolesGuard, AuthenticatedGuard]
})
export class AuthModule {}
