import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsMongoId, IsNotEmpty, MinDate } from 'class-validator';
import { Type } from 'class-transformer';

import mongoose from 'mongoose';
import moment from 'moment';

import { ValidateEndDate } from '../../../core/decorators/validate-end-date.decorator';

export class CreateLeaveRequestDto {
  @IsNotEmpty()
  @IsMongoId()
  @ApiProperty({
    type: String,
    description: 'The ID of the employee applying for the leave request.',
    example: '671f6a4f14d2c94e7f764abc',
  })
  userId: mongoose.Types.ObjectId;

  @IsNotEmpty()
  @IsMongoId()
  @ApiProperty({
    type: String,
    description: 'The ID of the relief officer',
    example: '671f6a4f14d2c94e7f764abc',
  })
  reliefOfficerId: mongoose.Types.ObjectId;

  @IsNotEmpty()
  @IsMongoId()
  @ApiProperty({
    type: String,
    description: 'The ID of the leave type.',
    example: '671f6a4f14d2c94e7f764abc',
  })
  leaveTypeId: mongoose.Types.ObjectId;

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
}
