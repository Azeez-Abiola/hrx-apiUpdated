import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsArray,
  ArrayNotEmpty,
  IsNumber,
  Min,
  IsDateString,
  IsMongoId,
  MinDate,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { JobExperience } from '../enums/job-experience.enum';
import { LeaveGender } from '../../../modules/leave/enums/leave-gender.enum';

export class CreateJobOpeningDto {
  @ApiProperty({ example: 'Senior Backend Engineer' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ type: String, description: 'Department ObjectId' })
  @IsMongoId()
  @IsOptional()
  department: string;

  @ApiPropertyOptional({ type: String, description: 'Manager (User) ObjectId' })
  @IsMongoId()
  @IsOptional()
  lineManager: string;

  @ApiProperty({ example: 'Responsible for building scalable backend systems.' })
  @IsString()
  @MinLength(10)
  overview: string;

  @ApiProperty({ example: 'Lagos, Nigeria' })
  @IsString()
  @IsNotEmpty()
  location: string;

  @ApiProperty({ enum: LeaveGender })
  @IsEnum(LeaveGender)
  gender: LeaveGender;

  @ApiProperty({ enum: JobExperience })
  @IsEnum(JobExperience)
  experienceLevel: JobExperience;

  @ApiProperty({
    type: [String],
    example: ['Sales', 'Marketing'],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  qualifications: string[];

  @ApiProperty({ example: 3, minimum: 1 })
  @IsNumber()
  @Min(1)
  numberOfVacancies: number;

  @ApiProperty({ example: 5000000, minimum: 1 })
  @IsNumber()
  @Min(1)
  budget: number;

  @ApiProperty({ example: '2025-01-15' })
  @IsDateString()
  @MinDate(new Date())
  startDate: Date;

  @ApiPropertyOptional({ example: 'Urgent hire needed before Q2.' })
  @IsString()
  @IsOptional()
  comment?: string;
}
