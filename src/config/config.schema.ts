import { z } from 'zod';

export const envConfigSchema = z.object({
  DATABASE_URL: z.string().url(),

  REDIS_HOST: z.string(),
  REDIS_PORT: z.coerce.number(),
  CACHE_TTL: z.coerce.number(),

  PORT: z.coerce.number().default(3001),
  IS_PRODUCTION: z.coerce.boolean().default(false),
  SESSION_SECRET: z.string(),
  FRONTEND_URL: z.string().url(),
  BACKEND_URL: z.string().url(),
});

export const configSchema = envConfigSchema.transform((env) => ({
  databaseUrl: env.DATABASE_URL,

  redisHost: env.REDIS_HOST,
  redisPort: env.REDIS_PORT,
  cacheTTL: env.CACHE_TTL,

  port: env.PORT,
  isProduction: env.IS_PRODUCTION,
  sessionSecret: env.SESSION_SECRET,
  frontendUrl: env.FRONTEND_URL,
  backendUrl: env.BACKEND_URL,
}));

export type AppConfig = z.infer<typeof configSchema>;