import { ApiProperty } from "@nestjs/swagger";
import { UserDto } from "./user.dto";

export class SuccessResponseDto {
  @ApiProperty({ example: true })
  success: boolean;
}

export class RegisterResponseDto extends SuccessResponseDto {
  @ApiProperty({ type: () => UserDto })
  user: UserDto;
}

export class LoginResponseDto extends SuccessResponseDto {
  @ApiProperty({ type: () => UserDto })
  user: UserDto;

  @ApiProperty({
    description: "JWT access token для авторизации (Bearer токен)",
    example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  })
  accessToken: string;
}

