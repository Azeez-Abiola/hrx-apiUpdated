import mongoose from 'mongoose';

import { Body, Controller, Get, Param, ParseFilePipeBuilder, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiCreatedResponse, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';

import { Roles } from '../auth/decorators/role.decorator';
import { Objective } from './schemas/objective.schema';
import { PerformanceService } from './performance.service';

import { UserRole } from '../user/enums/user-role.enum';
import { ApiPaginatedResponse } from '../../core/decorators/api-paginated-response.decorator';
import { PaginationQueryDto } from '../../core/dtos/pagination-query.dto';
import { ObjectIdPipe } from '../../core/pipes/object-id.pipe';
import { FileUploadDto } from '../../core/dtos/file-upload.dto';

import { CreateObjectiveDto } from './dtos/create-objective.dto';
import { CreateOKRDto } from './dtos/create-okr.dto';
import { ObjectiveFilterQueryDto } from './dtos/objective-filter.dto';

@ApiTags('performance')
@ApiBearerAuth('Authorization')
@Controller('performance')
export class PerformanceController {
  constructor(private readonly performanceService: PerformanceService) {}

  @Post(':objectiveId/objectives/okr')
  @Roles([UserRole.Admin])
  @ApiParam({
    name: 'objectiveId',
    type: String,
    description: 'The ID of the objective',
    example: '671f6a4f14d2c94e7f764abc',
  })
  @ApiCreatedResponse({ description: 'Created the OKR successfully!' })
  async createOKRForObjective(@Param('objectiveId', ObjectIdPipe) objectiveId: mongoose.Types.ObjectId, @Body() createOkrDto: CreateOKRDto) {
    return this.performanceService.createOKRForObjective(objectiveId, createOkrDto);
  }

  @Post(':objectiveId/objectives/document')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiParam({
    name: 'objectiveId',
    type: String,
    description: 'The ID of the objective',
    example: '671f6a4f14d2c94e7f764abc',
  })
  @ApiBody({
    description: 'Document for OKR',
    type: FileUploadDto,
  })
  async uploadDocumentForOkr(
    @Param('objectiveId', ObjectIdPipe) objectiveId: mongoose.Types.ObjectId,
    @UploadedFile(new ParseFilePipeBuilder().addFileTypeValidator({ fileType: 'pdf' }).addMaxSizeValidator({ maxSize: 2_048_000 }).build())
    file: Express.Multer.File,
  ) {
    return this.performanceService.uploadDocumentForObjective(objectiveId, file);
  }

  @Get(':userId/objectives')
  @Roles([UserRole.Admin])
  @ApiParam({
    name: 'userId',
    type: String,
    description: 'The ID of the employee',
    example: '671f6a4f14d2c94e7f764abc',
  })
  @ApiPaginatedResponse(Objective)
  async getObjectivesForUser(@Param('userId', ObjectIdPipe) userId: mongoose.Types.ObjectId, @Query() paginationQueryDto: PaginationQueryDto) {
    return this.performanceService.getObjectivesForUser(userId, paginationQueryDto);
  }

  @Get('dashboard')
  @Roles([])
  @ApiOkResponse({ description: 'Performance dashboard retrieved successfully!' })
  async getPerformanceDashboard() {
    return this.performanceService.getPerformanceDashboard();
  }

  @Get('objectives')
  @Roles([UserRole.Admin])
  @ApiPaginatedResponse(Objective)
  async getObjectivesByFilters(@Query() objectiveFilterQueryDto: ObjectiveFilterQueryDto) {
    return this.performanceService.getObjectivesByFilters(objectiveFilterQueryDto);
  }

  @Post('objectives')
  @Roles([UserRole.Admin])
  @ApiCreatedResponse({ description: 'Objective created successfully!.' })
  createObjective(@Body() createObjectiveDto: CreateObjectiveDto) {
    return this.performanceService.createObjective(createObjectiveDto);
  }
}
