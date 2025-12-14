import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsNotEmpty, IsPhoneNumber, IsString, ValidateNested } from 'class-validator';
import { AddressDto } from './address.dto';

export class NextOfKinDto {
  @ApiProperty({
    example: 'John Doe',
    description: 'Full name of the next of kin',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: 'Brother',
    description: 'Relationship of the individual to the next of kin',
  })
  @IsString()
  @IsNotEmpty()
  relationship: string;

  @ApiProperty({
    example: '2348012345678',
    description: 'Phone number of the next of kin',
  })
  @IsPhoneNumber('NG', { message: 'Invalid Nigerian phone number' })
  phoneNumber: string;

  @ApiProperty({
    type: () => AddressDto,
    description: 'Address details of the next of kin',
  })
  @ValidateNested()
  @Type(() => AddressDto)
  address: AddressDto;

  @ApiPropertyOptional({
    example: '1985-06-15',
    description: 'Date of birth of the next of kin',
  })
  @IsDate()
  @Type(() => Date)
  dateOfBirth?: Date;
}
