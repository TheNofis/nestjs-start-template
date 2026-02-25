import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

import * as passport from "passport";
import * as cookieParser from "cookie-parser";

import { ConfigService } from "@nestjs/config";
import { ResponseService } from "./core/http/response.service";

import { ResponseInterceptor } from "./core/http/response.interceptor";
import { HttpExceptionFilter } from "./core/http/http-exception.filter";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { ValidationPipe } from "@nestjs/common";
import { NestExpressApplication } from "@nestjs/platform-express";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const configService = app.get(ConfigService);
  const responseService = app.get(ResponseService);

  app.setGlobalPrefix("api");

  const swaggerConfig = new DocumentBuilder()
    .setTitle("MDL API")
    .setDescription("API документация MDL backend")
    .setVersion("1.0")
    .addBearerAuth({
      type: "http",
      scheme: "bearer",
      bearerFormat: "JWT",
      description: "JWT access токен в формате Bearer"
    })
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("api/docs", app, document);

  app.useGlobalInterceptors(new ResponseInterceptor(responseService));
  app.useGlobalFilters(new HttpExceptionFilter(responseService));

  app.use(cookieParser());

  // Enable CORS
  app.enableCors({
    origin: configService.get<string>("app.frontendUrl"),
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["Set-Cookie"]
  });

  app.set("trust proxy", 1);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true
    })
  );

  app.use(passport.initialize());

  await app.listen(configService.get<number>("app.port") as number);
}
bootstrap();
