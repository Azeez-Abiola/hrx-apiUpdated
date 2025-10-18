import { IsNotEmpty, IsOptional, IsPositive, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOKRDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, description: 'Name of OKR' })
  name: string;

  @IsString()
  @MinLength(10)
  @ApiProperty({ type: String, description: 'Description of OKR' })
  description: string;

  @IsPositive()
  @ApiProperty({ type: Number, description: 'Numeric Value of Weight', example: 1 })
  weight: number;

  @IsString()
  @IsOptional()
  @ApiProperty({ type: String, description: 'Comments' })
  comments?: string;
}
