import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, Min, ValidateNested, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';
import { RefereeDto } from './referee.dto';

export class DeclarationDto {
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
