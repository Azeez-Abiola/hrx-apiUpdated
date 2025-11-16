import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDepartmentDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, example: 'Tech Hub', description: 'Name of Department' })
  name: string;

  @IsString()
  @MinLength(5)
  @ApiProperty({ type: String, example: 'Powering Technology through Innovation', description: 'Description of Department' })
  description: string;
}
