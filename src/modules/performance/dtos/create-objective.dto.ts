import { IsDate, IsEnum, IsMongoId, IsNotEmpty, IsPositive, IsString, MinDate, MinLength } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

import { ValidateEndDate } from '../../../core/decorators/validate-end-date.decorator';
import { PerformanceWeightType } from '../../performance/enums/performance-weight-type.enum';

import moment from 'moment';

export class CreateObjectiveDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, description: 'Name of Objective' })
  name: string;

  @IsString()
  @MinLength(10)
  @ApiProperty({ type: String, description: 'Description of Objective' })
  description: string;

  @IsPositive()
  @ApiProperty({ type: Number, description: 'Numeric Value of Weight', example: 1 })
  weightValue: number;

  @IsEnum(PerformanceWeightType)
  @ApiProperty({ type: String, description: 'Weight Type', example: PerformanceWeightType.Percentage })
  weightType: string;

  @Type(() => Date)
  @IsDate()
  @MinDate(moment().add(1, 'day').toDate(), { message: 'Start Date must be in the future' })
  @ApiProperty({
    type: String,
    format: 'date',
    example: '2025-12-01',
    description: 'Start Date (YYYY-MM-DD)',
  })
  startDate: Date;

  @Type(() => Date)
  @IsDate()
  @ValidateEndDate()
  @ApiProperty({
    type: String,
    format: 'date',
    example: '2026-01-30',
    description: 'End Date (YYYY-MM-DD)',
  })
  endDate: Date;

  @IsMongoId()
  @ApiProperty({
    type: String,
    format: 'date',
    description: 'The ID of the employee',
    example: '671f6a4f14d2c94e7f764abc',
  })
  userId: string;
}
