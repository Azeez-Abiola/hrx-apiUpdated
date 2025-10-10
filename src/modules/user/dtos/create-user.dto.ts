import { ArrayUnique, IsArray, IsDate, IsEmail, IsEnum, IsPhoneNumber, IsString, MaxDate } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Gender } from '../../../core/enums/gender.enum';

import moment from 'moment';

export class CreateUserDto {
  @IsString()
  @ApiProperty({ type: String, description: 'First Name' })
  otherNames: string;

  @IsString()
  @ApiProperty({ type: String, description: 'Last Name' })
  surname: string;

  @IsString()
  @ApiProperty({ type: String, description: 'Home Address' })
  homeAddress: string;

  @IsPhoneNumber('NG', { message: 'Invalid Nigerian phone number' })
  @ApiProperty({ type: String, description: 'Phone Number' })
  phoneNumber: string;

  @IsEnum(Gender, { message: `Gender must be ${Gender.Male} or ${Gender.Female}` })
  @ApiProperty({ type: String, description: 'Gender', example: 'Male' })
  sex: Gender;

  @IsEmail()
  @ApiProperty({ type: String, description: 'Email Address' })
  email: string;

  @Type(() => Date)
  @IsDate()
  @MaxDate(moment().subtract(18, 'y').toDate(), { message: 'Employee must be at least 18 years old' })
  @ApiProperty({
    type: String,
    format: 'date',
    example: '1998-04-15',
    description: 'Date of Birth (YYYY-MM-DD)',
  })
  dateOfBirth: Date;

  @IsString()
  @ApiProperty({ type: String, description: 'Nationality', example: 'Nigerian' })
  nationality: string;

  @IsString()
  @ApiProperty({ type: String, description: 'State of Origin', example: 'Lagos' })
  stateOfOrigin: string;

  @IsArray()
  @IsString({ each: true })
  @ArrayUnique()
  @ApiProperty({ type: Array, description: 'Social Links', example: ['twitter.com/marcel'] })
  socialLinks: string[];
}
