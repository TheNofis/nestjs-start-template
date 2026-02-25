import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsOptional, IsString, MinLength } from "class-validator";

export class RegisterDto {
  @ApiProperty({ example: "user@example.com" })
  @IsEmail({}, { message: "Некорректный формат email" })
  email: string;

  @ApiProperty({ example: "StrongPassword123!", minLength: 8 })
  @IsString()
  @MinLength(8, { message: "Пароль должен быть не менее 8 символов" })
  password: string;

  @ApiProperty({ example: "Иван" })
  @IsString()
  @MinLength(1, { message: "Имя обязательно" })
  firstName: string;

  @ApiProperty({ example: "Иванов" })
  @IsString()
  @MinLength(1, { message: "Фамилия обязательна" })
  lastName: string;

  @ApiProperty({ example: "Иванович", required: false })
  @IsOptional()
  @IsString()
  middleName?: string;

  @ApiProperty({ example: "+79998887766", required: false })
  @IsOptional()
  @IsString()
  phone?: string;
}
