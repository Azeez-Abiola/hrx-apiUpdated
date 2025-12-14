import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsPhoneNumber, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { AddressDto } from './address.dto';

export class RefereeDto {
  @ApiProperty({
    example: 'John Doe',
    description: 'Full name of the referee',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    type: () => AddressDto,
    description: 'Residential address of the referee',
  })
  @ValidateNested()
  @Type(() => AddressDto)
  address: AddressDto;

  @ApiProperty({
    example: '2348012345678',
    description: 'Phone number of the next of kin',
  })
  @IsPhoneNumber('NG', { message: 'Invalid Nigerian phone number' })
  phoneNumber: string;

  @ApiProperty({
    example: 'john.doe@email.com',
    description: 'Email address of the referee',
  })
  @IsEmail()
  email: string;
}
