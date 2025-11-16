import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsMongoId, IsOptional } from 'class-validator';

import { PaginationQueryDto } from '../../../core/dtos/pagination-query.dto';

export class LeaveFilterQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsMongoId()
  @ApiPropertyOptional({ description: 'Filter by leave type' })
  leaveType?: string;

  @IsBoolean()
  @ApiPropertyOptional({ description: 'Filter by active status' })
  isActive: boolean;
}
