import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDate,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MaxDate,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import moment from 'moment';

import { UtilService } from '../../../core/services/util.service';
import { Gender } from '../enums/gender.enum';
import { MaritalStatus } from '../enums/marital-status.enum';
import { NextOfKinDto } from './next-of-kin.dto';
import { RefereeDto } from './referee.dto';

export class UserBioDataDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Passport photograph or profile image',
  })
  profilePicture: Express.Multer.File;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'User signature image file (PNG or JPG)',
  })
  signature: Express.Multer.File;

  @ApiProperty({
    example: 'John Michael',
    description: 'Other names',
  })
  @IsString()
  otherNames: string;

  @ApiProperty({
    example: 'Doe',
    description: 'Surname / Last name',
  })
  @IsString()
  surname: string;

  @ApiProperty({
    example: '12 Allen Avenue, Ikeja, Lagos',
    description: 'Home address',
  })
  @IsString()
  homeAddress: string;

  @ApiProperty({
    example: '+2348012345678',
    description: 'Nigerian phone number',
  })
  @IsPhoneNumber('NG', { message: 'Invalid Nigerian phone number' })
  phoneNumber: string;

  @ApiProperty({
    enum: Gender,
    example: Gender.Male,
    description: 'Gender',
  })
  @IsEnum(Gender, { message: `Gender must be ${Gender.Male} or ${Gender.Female}` })
  sex: Gender;

  @ApiProperty({
    example: 'john.doe@email.com',
    description: 'Email address',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    type: String,
    format: 'date',
    example: '1998-04-15',
    description: 'Date of birth (must be at least 18 years old)',
  })
  @Type(() => Date)
  @IsDate()
  @MaxDate(moment().subtract(18, 'years').toDate(), {
    message: 'Employee must be at least 18 years old',
  })
  dateOfBirth: Date;

  @ApiProperty({
    example: 'Nigerian',
    description: 'Nationality',
  })
  @IsString()
  nationality: string;

  @ApiProperty({
    example: 'Lagos',
    description: 'State of origin',
  })
  @IsString()
  stateOfOrigin: string;

  @ApiProperty({
    enum: MaritalStatus,
    example: MaritalStatus.Single,
    description: 'Marital status',
  })
  @IsEnum(MaritalStatus)
  maritalStatus: MaritalStatus;

  @ApiPropertyOptional({
    type: String,
    format: 'date',
    example: '2020-06-10',
    description: 'Date of marriage (required if married)',
  })
  @ValidateIf((o: UserBioDataDto) => o.maritalStatus === MaritalStatus.Married)
  @Type(() => Date)
  @IsDate()
  @MaxDate(moment().toDate())
  dateOfMarriage?: Date;

  @ApiPropertyOptional({
    example: 'Jane Doe',
    description: 'Spouse name (required if married)',
  })
  @ValidateIf((o: UserBioDataDto) => o.maritalStatus === MaritalStatus.Married)
  @IsString()
  spouseName?: string;

  @ApiProperty({
    example: 2,
    minimum: 0,
    description: 'Number of children',
  })
  @ValidateIf((o: UserBioDataDto) => o.maritalStatus === MaritalStatus.Married)
  @IsNumber()
  @Min(0)
  numberOfChildren?: number;

  @ApiProperty({
    type: () => [NextOfKinDto],
    minItems: 1,
    description: 'Next of kin details',
  })
  @UtilService.transformJsonValue(NextOfKinDto)
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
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
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  heightInMetres: number;

  @ApiProperty({
    example: 70,
    description: 'Weight in kilograms',
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  weightInKilograms: number;

  @ApiProperty({
    example: false,
    description: 'Whether the applicant has a conflict of interest',
  })
  @Type(() => Boolean)
  @IsBoolean()
  isConflicted: boolean;

  @ApiPropertyOptional({
    example: 'Conflict with XYZ organization',
    description: 'Conflict details (required if conflicted)',
  })
  @ValidateIf((o: UserBioDataDto) => o.isConflicted)
  @IsString()
  conflictDetails?: string;

  @ApiPropertyOptional({
    example: 'Brother-in-law',
    description: 'Relationship with the conflicted entity',
  })
  @ValidateIf((o: UserBioDataDto) => o.isConflicted)
  @IsString()
  relationshipWithConflictedEntity?: string;

  @ApiPropertyOptional({
    example: 'Minor traffic offence in 2019',
    description: 'Conviction details if any',
  })
  @IsOptional()
  @IsString()
  convictionDetails?: string;

  @ApiProperty({
    type: () => [RefereeDto],
    minItems: 2,
    description: 'List of referees (minimum of 2 required)',
  })
  @UtilService.transformJsonValue(RefereeDto)
  @IsArray()
  @ArrayMinSize(2)
  @ValidateNested({ each: true })
  referees: RefereeDto[];
}
