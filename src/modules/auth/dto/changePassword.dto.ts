import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength } from "class-validator";

export class ChangePasswordDto {
  @ApiProperty({ example: "OldPassword123!", minLength: 8 })
  @IsString()
  @MinLength(8, { message: "Текущий пароль должен быть не менее 8 символов" })
  currentPassword: string;

  @ApiProperty({ example: "NewPassword123!", minLength: 8 })
  @IsString()
  @MinLength(8, { message: "Новый пароль должен быть не менее 8 символов" })
  newPassword: string;
}
