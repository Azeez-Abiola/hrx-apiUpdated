import { IsBoolean, IsEnum, IsStrongPassword } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

import { UserRole } from 'src/core/enums/user-role.enum';
import { Match } from 'src/modules/auth/decorators/match.decorator';

export class UpdateSecurityDto {
  @IsEnum(UserRole, { message: 'Invalid Account Role Provided' })
  @ApiProperty({ type: String, description: 'Account Role', example: UserRole.Admin })
  accountRole: UserRole;

  @IsStrongPassword(
    {
      minLength: 8,
      minNumbers: 1,
      minSymbols: 1,
      minLowercase: 1,
      minUppercase: 1,
    },
    {
      message: 'Password must contain at least 8 characters, 1 number, 1 symbol, 1 uppercase and 1 lower case character',
    },
  )
  @ApiProperty({ type: String, description: 'Password' })
  password: string;

  @Match('password')
  @ApiProperty({ type: String, description: 'Confirm Password' })
  confirmPassword: string;

  @IsBoolean()
  @ApiProperty({ type: Boolean, description: 'Enable 2FA', example: false })
  isTwoFactorAuthEnabled: boolean;
}
