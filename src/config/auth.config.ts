import { registerAs } from "@nestjs/config";
import { envConfigSchema } from "./config.schema";

export default registerAs("auth", () => {
  const envConfig = envConfigSchema.parse(process.env);

  return {
    accessSecret: envConfig.JWT_ACCESS_SECRET,
    refreshSecret: envConfig.JWT_REFRESH_SECRET,
    accessExpiresIn: envConfig.JWT_ACCESS_EXPIRES_IN,
    refreshExpiresIn: envConfig.JWT_REFRESH_EXPIRES_IN
  };
});
