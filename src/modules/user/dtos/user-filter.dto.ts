import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsDate, IsMongoId } from 'class-validator';
import { PaginationQueryDto } from '../../../core/dtos/pagination-query.dto';

import { UserRole } from '../enums/user-role.enum';
import { UserStatus } from '../enums/user-status.enum';
import { Gender } from '../enums/gender.enum';
import { Religion } from '../enums/religion.enum';

export class UserFilterQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'John', description: 'Filter by first name' })
  firstName?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'Doe', description: 'Filter by last name' })
  lastName?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'john.doe@example.com', description: 'Filter by email' })
  email?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: '+2348012345678', description: 'Filter by phone number' })
  phone?: string;

  @IsOptional()
  @IsEnum(UserRole)
  @ApiPropertyOptional({ enum: UserRole, description: 'Filter by user role' })
  role?: UserRole;

  @IsOptional()
  @IsEnum(UserStatus)
  @ApiPropertyOptional({ enum: UserStatus, description: 'Filter by user status' })
  userStatus?: UserStatus;

  @IsOptional()
  @IsEnum(Gender)
  @ApiPropertyOptional({ enum: Gender, description: 'Filter by gender' })
  gender?: Gender;

  @IsOptional()
  @IsEnum(Religion)
  @ApiPropertyOptional({ enum: Religion, description: 'Filter by religion' })
  religion?: Religion;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  @ApiPropertyOptional({ example: '1990-05-12', description: 'Filter by date of birth' })
  dateOfBirth?: Date;

  @IsOptional()
  @IsMongoId()
  @ApiPropertyOptional({ description: 'Filter by department ID' })
  department?: string;

  @IsOptional()
  @IsMongoId()
  @ApiPropertyOptional({ description: 'Filter by line manager ID' })
  lineManager?: string;

  @IsOptional()
  @ApiPropertyOptional({ example: 'Engineer', description: 'Filter by designation' })
  @IsString()
  designation?: string;
}
