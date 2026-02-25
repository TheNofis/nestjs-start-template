import { Global, Module } from "@nestjs/common";
import { ResponseInterceptor } from "./response.interceptor";
import { HttpExceptionFilter } from "./http-exception.filter";
import { ResponseService } from "./response.service";

@Global()
@Module({
  providers: [ResponseService, ResponseInterceptor, HttpExceptionFilter],
  exports: [ResponseService]
})
export class ResponseModule {}
