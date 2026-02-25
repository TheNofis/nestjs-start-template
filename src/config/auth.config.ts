import { registerAs } from '@nestjs/config';
import { envConfigSchema } from './config.schema';

export default registerAs('auth', () => {
  const envConfig = envConfigSchema.parse(process.env);

  return {
    sessionSecret: envConfig.SESSION_SECRET,
  };
});
