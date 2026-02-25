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
