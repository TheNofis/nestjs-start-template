import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

import * as session from "express-session";
import { RedisStore } from "connect-redis";
import * as passport from "passport";

import { RedisService } from "./infrastructure/database/redis/redis.service";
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
  const redisService = app.get(RedisService);

  app.setGlobalPrefix("api");

  const swaggerConfig = new DocumentBuilder()
    .setTitle("MDL API")
    .setDescription("API документация MDL backend")
    .setVersion("1.0")
    .addCookieAuth("connect.sid", {
      type: "apiKey",
      in: "cookie",
      description: "Сессионная cookie, устанавливаемая при логине"
    })
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("api/docs", app, document);

  app.useGlobalInterceptors(new ResponseInterceptor(responseService));
  app.useGlobalFilters(new HttpExceptionFilter(responseService));

  const redisStore = new RedisStore({ client: redisService.client });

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

  const isProduction = configService.get<boolean>("app.isProduction");
  app.use(
    session({
      store: redisStore,
      secret: configService.get<string>("auth.sessionSecret") as string,
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: isProduction,
        maxAge: 3600000 * 24, // 24 hours
        httpOnly: true,
        sameSite: "none",
        domain: ".thenofis.ru"
      }
    })
  );
  app.use(passport.initialize());
  app.use(passport.session());

  await app.listen(configService.get<number>("app.port") as number);
}
bootstrap();
