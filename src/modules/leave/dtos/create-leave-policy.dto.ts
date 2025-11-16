import { IsBoolean, IsEnum, IsNotEmpty, IsOptional, IsMongoId, IsNumber, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LeaveGender } from '../enums/leave-gender.enum';
import { LeaveCategory } from '../enums/leave-category.enum';
import { LeavePaymentMethod } from '../enums/leave-payment-method.enum';
import { LeavePayGrade } from '../enums/leave-paygrade.enum';

export class CreateLeavePolicyDto {
  @ApiProperty({ description: 'Name of the leave policy' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Description of the leave policy' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ description: 'Leave type ID', type: String })
  @IsMongoId()
  leaveType: string;

  @ApiProperty({ description: 'Gender eligibility for this leave', enum: LeaveGender })
  @IsEnum(LeaveGender)
  gender: LeaveGender;

  @ApiProperty({ description: 'Category of the leave', enum: LeaveCategory })
  @IsEnum(LeaveCategory)
  category: LeaveCategory;

  @ApiProperty({ description: 'Payment method for this leave', enum: LeavePaymentMethod })
  @IsEnum(LeavePaymentMethod)
  paymentMethod: LeavePaymentMethod;

  @ApiProperty({ description: 'Pay grade eligibility for this leave', enum: LeavePayGrade })
  @IsEnum(LeavePayGrade)
  payGrade: LeavePayGrade;

  @ApiPropertyOptional({ description: 'Service eligibility in months', minimum: 0 })
  @IsNumber()
  @IsOptional()
  @Min(0)
  serviceEligibilityLength?: number;

  @ApiProperty({ description: 'Indicates if the leave accrues over time' })
  @IsBoolean()
  isAccrual: boolean;

  @ApiProperty({ description: 'Indicates if access to this leave is restricted' })
  @IsBoolean()
  isAccessRestricted: boolean;

  @ApiProperty({ description: 'Indicates if backdated leave is allowed' })
  @IsBoolean()
  isBackdated: boolean;

  @ApiProperty({ description: 'Indicates if providing a leave reason is required' })
  @IsBoolean()
  isLeaveReasonRequired: boolean;

  @ApiProperty({ description: 'Indicates if relief officer functionality is disabled for this leave' })
  @IsBoolean()
  isReliefOfficerDisabled: boolean;

  @ApiProperty({ description: 'Indicates if weekends are included in leave calculations' })
  @IsBoolean()
  isWeekendIncluded: boolean;

  @ApiProperty({ description: 'Indicates if public holidays are included in leave calculations' })
  @IsBoolean()
  isPublicHolidayIncluded: boolean;

  @ApiPropertyOptional({ description: 'Indicates if leave can be split across multiple periods' })
  @IsBoolean()
  @IsOptional()
  isSplittable?: boolean;

  @ApiProperty({ description: 'Indicates if the leave is visible to employees' })
  @IsBoolean()
  isVisibleToEmployees: boolean;

  @ApiProperty({ description: 'Indicates if the leave has allowance associated with it' })
  @IsBoolean()
  hasAllowance: boolean;
}
