import _ from 'lodash';

import mongoose, { Model, RootFilterQuery } from 'mongoose';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { CreateDepartmentDto } from './dtos/create-department.dto';
import { PaginatedDto } from '../../core/dtos/paginated-response.dto';
import { DepartmentFilterQueryDto } from './dtos/department-filter.dto';

import { ApiResponse } from '../../core/interfaces/api-response.interface';
import { Department, DepartmentDocument } from './department.schema';

@Injectable()
export class DepartmentService {
  private readonly logger = new Logger(DepartmentService.name);

  constructor(@InjectModel(Department.name) private departmentModel: Model<DepartmentDocument>) {}

  private getDepartmentFilterQuery(departmentFilterQueryDto: DepartmentFilterQueryDto) {
    const filters = _.omit(departmentFilterQueryDto, ['page', 'limit']);
    const departmentFilter: RootFilterQuery<Department> = {};

    for (const [key, value] of Object.entries(filters)) {
      if (!value) continue;

      departmentFilter[key] = { $regex: value, $options: 'i' };
    }

    return departmentFilter;
  }

  async getAllDepartments(departmentFilterQueryDto: DepartmentFilterQueryDto): Promise<PaginatedDto<DepartmentDocument>> {
    const { page = 1, limit = 10 } = departmentFilterQueryDto;

    const filters = this.getDepartmentFilterQuery(departmentFilterQueryDto);
    const offset = (page - 1) * limit;

    const [departments, total] = await Promise.all([
      this.departmentModel.find(filters).skip(offset).limit(limit).select('name description _id').sort({ createdAt: 1 }).exec(),
      this.departmentModel.countDocuments(filters),
    ]);

    return {
      total,
      limit,
      offset,
      pageCount: Math.ceil(total / limit),
      results: departments,
    };
  }

  async getOneDepartment(departmentId: mongoose.Types.ObjectId): Promise<ApiResponse<DepartmentDocument>> {
    const department = await this.departmentModel.findById(departmentId);

    if (!department) {
      throw new NotFoundException('The department with the given id does not exist!');
    }

    return {
      success: true,
      message: 'Retrieved the department',
      data: department,
    };
  }

  async createDepartment(createDepartmentDto: CreateDepartmentDto): Promise<ApiResponse<Partial<DepartmentDocument>>> {
    const department = await this.departmentModel.create({
      name: createDepartmentDto.name,
      description: createDepartmentDto.description,
    });

    this.logger.log('Department created successfully:' + JSON.stringify(department));

    return {
      success: true,
      message: 'Department created successfully!',
      data: department,
    };
  }
}
