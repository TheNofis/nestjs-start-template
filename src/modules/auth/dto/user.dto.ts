import { ApiProperty } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";

export class UserDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ example: "user@example.com" })
  email: string;

  @ApiProperty({ enum: UserRole })
  role: UserRole;

  @ApiProperty({ example: "Иван" })
  firstName: string;

  @ApiProperty({ example: "Иванов" })
  lastName: string;

  @ApiProperty({ example: "Иванович", nullable: true, required: false })
  middleName?: string | null;

  @ApiProperty({ example: "+79998887766", nullable: true, required: false })
  phone?: string | null;

  @ApiProperty({ example: true })
  isActive: boolean;
}
