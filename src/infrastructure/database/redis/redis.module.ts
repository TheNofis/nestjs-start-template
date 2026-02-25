import { Global, Logger, Module } from "@nestjs/common";
import { RedisService } from "./redis.service";

@Global()
@Module({
  providers: [Logger, RedisService],
  exports: [RedisService],
})
export class RedisModule {}
