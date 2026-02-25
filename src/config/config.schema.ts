import { z } from 'zod';

export const envConfigSchema = z.object({
  DATABASE_URL: z.string().url(),

  REDIS_HOST: z.string(),
  REDIS_PORT: z.coerce.number(),
  CACHE_TTL: z.coerce.number(),

  PORT: z.coerce.number().default(3001),
  IS_PRODUCTION: z.coerce.boolean().default(false),
  FRONTEND_URL: z.string().url(),
  BACKEND_URL: z.string().url(),

  JWT_ACCESS_SECRET: z.string(),
  JWT_REFRESH_SECRET: z.string(),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
});

export const configSchema = envConfigSchema.transform(env => ({
  databaseUrl: env.DATABASE_URL,

  redisHost: env.REDIS_HOST,
  redisPort: env.REDIS_PORT,
  cacheTTL: env.CACHE_TTL,

  port: env.PORT,
  isProduction: env.IS_PRODUCTION,
  frontendUrl: env.FRONTEND_URL,
  backendUrl: env.BACKEND_URL,

  jwtAccessSecret: env.JWT_ACCESS_SECRET,
  jwtRefreshSecret: env.JWT_REFRESH_SECRET,
  jwtAccessExpiresIn: env.JWT_ACCESS_EXPIRES_IN,
  jwtRefreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
}));

export type AppConfig = z.infer<typeof configSchema>;