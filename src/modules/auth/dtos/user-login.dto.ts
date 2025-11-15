import { IsEmail, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UserLoginDto {
  @IsEmail()
  @ApiProperty({
    type: String,
    description: 'Email Address',
    example: 'john@gmail.com',
  })
  email: string;

  @IsString()
  @ApiProperty({
    type: String,
    description: 'Password',
  })
  password: string;
}
