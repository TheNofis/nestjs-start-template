import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength } from "class-validator";

export class ResetPasswordDto {
  @ApiProperty()
  @IsString()
  @MinLength(1, { message: "Токен обязателен" })
  token: string;

  @ApiProperty({ example: "NewPassword123!", minLength: 8 })
  @IsString()
  @MinLength(8, { message: "Новый пароль должен быть не менее 8 символов" })
  newPassword: string;
}
