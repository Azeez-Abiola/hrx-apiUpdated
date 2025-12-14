import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDate,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MaxDate,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RefereeDto } from './referee.dto';

import moment from 'moment';

import { Gender } from '../enums/gender.enum';
import { MaritalStatus } from '../enums/marital-status.enum';
import { NextOfKinDto } from './next-of-kin.dto';

export class UserBioDataDto {
  @ApiProperty({ type: 'string', format: 'binary' })
  file: Express.Multer.File;

  @IsString()
  @ApiProperty({ type: String, example: 'John', description: 'First Name' })
  otherNames: string;

  @IsString()
  @ApiProperty({ type: String, example: 'Doe', description: 'Last Name' })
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

  @IsEnum(MaritalStatus)
  @IsNotEmpty()
  maritalStatus: MaritalStatus;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dateOfMarriage?: Date;

  @IsOptional()
  @IsString()
  spouseName?: string;

  @IsNumber()
  @Min(0)
  numberOfChildren: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NextOfKinDto)
  nextOfKin: NextOfKinDto[];

  @ApiPropertyOptional({
    example: 'None',
    description: 'Any disability the applicant has',
  })
  @IsOptional()
  @IsString()
  disability?: string;

  @ApiProperty({
    example: 1.75,
    description: 'Height in metres',
  })
  @IsNumber()
  @Min(0)
  heightInMetres: number;

  @ApiProperty({
    example: 70,
    description: 'Weight in kilograms',
  })
  @IsNumber()
  @Min(0)
  weightInKilograms: number;

  @ApiProperty({
    example: false,
    description: 'Whether the applicant has a conflict of interest',
  })
  @IsBoolean()
  isConflicted: boolean;

  @ApiPropertyOptional({
    example: 'Conflict with XYZ organization',
    description: 'Details of the conflict if any',
  })
  @IsOptional()
  @IsString()
  conflictDetails?: string;

  @ApiPropertyOptional({
    example: 'Brother-in-law',
    description: 'Relationship with the conflicted entity',
  })
  @IsOptional()
  @IsString()
  relationshipWithConflictedEntity?: string;

  @ApiPropertyOptional({
    example: 'Minor traffic offence in 2019',
    description: 'Details of any past conviction',
  })
  @IsOptional()
  @IsString()
  convictionDetails?: string;

  @ApiProperty({
    type: () => [RefereeDto],
    minItems: 2,
    description: 'List of referees (minimum of 2 required)',
  })
  @IsArray()
  @ArrayMinSize(2)
  @ValidateNested({ each: true })
  @Type(() => RefereeDto)
  referees: RefereeDto[];
}
