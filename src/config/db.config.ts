import { registerAs } from '@nestjs/config';
import { envConfigSchema } from './config.schema';

export default registerAs('db', () => {
  const envConfig = envConfigSchema.parse(process.env);

  return {
    databaseUrl: envConfig.DATABASE_URL,

    redisHost: envConfig.REDIS_HOST,
    redisPort: envConfig.REDIS_PORT,
    cacheTTL: envConfig.CACHE_TTL,
  };
});
