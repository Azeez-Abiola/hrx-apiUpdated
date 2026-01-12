import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsNumber, IsString, Max, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class InsuranceNomineeDto {
  @ApiProperty({
    description: 'Full name of the insurance nominee',
    example: 'Jane Doe',
  })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({
    description: 'Relationship of nominee to the insured',
    example: 'Spouse',
  })
  @IsString()
  @IsNotEmpty()
  relationship: string;

  @ApiProperty({
    description: 'Percentage allocation for this nominee (0–100)',
    example: 50,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  percentage: number;
}

export class CreateInsuranceDataDto {
  @ApiProperty({
    description: 'List of insurance nominees',
    type: [InsuranceNomineeDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InsuranceNomineeDto)
  insuranceNominees: InsuranceNomineeDto[];
}
