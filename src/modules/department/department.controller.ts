import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';

import { Roles } from '../auth/decorators/role.decorator';
import { UserRole } from '../user/enums/user-role.enum';

import { DepartmentService } from './department.service';
import { CreateDepartmentDto } from './dtos/create-department.dto';

import { Department } from './department.schema';
import { ApiPaginatedResponse } from '../../core/decorators/api-paginated-response.decorator';
import { DepartmentFilterQueryDto } from './dtos/department-filter.dto';

@ApiTags('department')
@ApiBearerAuth('Authorization')
@Controller('department')
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  @Get()
  @Roles([])
  @ApiPaginatedResponse(Department)
  getAllDepartments(@Query() departmentQueryFilterDto: DepartmentFilterQueryDto) {
    return this.departmentService.getAllDepartments(departmentQueryFilterDto);
  }

  @Post()
  @Roles([UserRole.Admin])
  @ApiCreatedResponse({ description: 'Department Created Successfully!' })
  createDepartment(@Body() createDepartmentDto: CreateDepartmentDto) {
    return this.departmentService.createDepartment(createDepartmentDto);
  }
}
