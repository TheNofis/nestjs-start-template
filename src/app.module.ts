import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ResponseModule } from "./core/http/response.module";
import { RedisModule } from "./infrastructure/database/redis/redis.module";
import { PrismaModule } from "./infrastructure/database/prisma/prisma.module";
import { AuthModule } from "./modules/auth/auth.module";
import appConfig from "./config/app.config";
import authConfig from "./config/auth.config";
import dbConfig from "./config/db.config";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, authConfig, dbConfig]
    }),

    ResponseModule,
    RedisModule,
    PrismaModule,
    AuthModule
  ]
})
export class AppModule {}
