import mongoose from 'mongoose';

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsMongoId } from 'class-validator';
import { PaginationQueryDto } from '../../../core/dtos/pagination-query.dto';

export class ObjectiveFilterQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsMongoId()
  @ApiPropertyOptional({ description: 'Filter by department ID' })
  department?: mongoose.Types.ObjectId;
}
