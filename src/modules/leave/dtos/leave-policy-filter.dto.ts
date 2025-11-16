import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

import { PaginationQueryDto } from '../../../core/dtos/pagination-query.dto';

export class LeavePolicyQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsMongoId()
  @ApiPropertyOptional({ description: 'Filter by leave type' })
  leaveType?: string;
}
