import { registerAs } from '@nestjs/config';
import { envConfigSchema } from './config.schema';

export default registerAs('app', () => {
  const envConfig = envConfigSchema.parse(process.env);

  return {
    port: envConfig.PORT,
    isProduction: envConfig.IS_PRODUCTION,
    frontendUrl: envConfig.FRONTEND_URL,
    backendUrl: envConfig.BACKEND_URL,
  };
});
