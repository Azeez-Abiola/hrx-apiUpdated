import mongoose from 'mongoose';

import { Body, Controller, Get, Param, Post, Query, Req, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';

import { Roles } from '../auth/decorators/role.decorator';
import { ApiPaginatedResponse } from '../../core/decorators/api-paginated-response.decorator';

import { UserRole } from '../user/enums/user-role.enum';
import { LeaveRequest } from './schemas/leave-request.schema';
import { LeavePolicy } from './schemas/leave-policy.schema';

import { LeaveService } from './leave.service';
import { UtilService } from '../../core/services/util.service';
import { ObjectIdPipe } from '../../core/pipes/object-id.pipe';

import { CreateLeaveRequestDto } from './dtos/create-leave-request.dto';
import { CreateLeavePolicyDto } from './dtos/create-leave-policy.dto';
import { LeaveFilterQueryDto } from './dtos/leave-request-filter.dto';
import { LeavePolicyQueryDto } from './dtos/leave-policy-filter.dto';

@ApiTags('leave')
@ApiBearerAuth('Authorization')
@Controller('leave')
export class LeaveController {
  constructor(private readonly leaveService: LeaveService) {}

  @Get('/dashboard')
  @Roles([])
  @ApiOkResponse({ description: 'Leave dashboard retrieved successfully!' })
  async getLeaveDashboard() {
    return this.leaveService.getLeaveDashboard();
  }

  @Get('/download')
  @Roles([UserRole.Admin])
  @ApiOkResponse({ description: 'Leave details downloaded successfully!' })
  async downloadLeaveRequests(@Res() res: Response, @Query() leaveFilterQueryDto: LeaveFilterQueryDto) {
    const { results } = await this.leaveService.getAllLeaveRequests(leaveFilterQueryDto);

    res.header('Content-Type', 'text/csv');
    res.attachment(`leave_requests_${Date.now()}.csv`);

    const fields = [
      {
        label: 'User Name',
        value: 'user.firstName',
      },
      {
        label: 'Relief Officer',
        value: 'relief.firstName',
      },
      {
        label: 'Leave Type',
        value: 'leaveType.name',
      },
      {
        label: 'Leave Status',
        value: 'leaveStatus',
      },
      {
        label: 'Duration In Days',
        value: 'durationInDays',
      },
      {
        label: 'Start Date',
        value: 'startDate',
      },
      {
        label: 'End Date',
        value: 'endDate',
      },
    ];

    res.send(UtilService.exportJSONToCSV<LeaveRequest>(fields, results));
  }

  @Get()
  @Roles([UserRole.Admin])
  @ApiPaginatedResponse(LeaveRequest)
  async getAllLeaveRequests(@Query() leaveFilterQueryDto: LeaveFilterQueryDto) {
    return this.leaveService.getAllLeaveRequests(leaveFilterQueryDto);
  }

  @Get('policy')
  @Roles([])
  @ApiPaginatedResponse(LeavePolicy)
  async getAllLeavePolicies(@Req() req: Request, @Query() leavePolicyQueryDto: LeavePolicyQueryDto) {
    return this.leaveService.getAllLeavePolicies(req, leavePolicyQueryDto);
  }

  @Get('types')
  @Roles([])
  @ApiOkResponse({ description: 'Leave types retrieved successfully!' })
  async getAllLeaveTypes() {
    return this.leaveService.getLeaveTypes();
  }

  @Post('policy/:id')
  @Roles([])
  @ApiParam({
    name: 'id',
    type: String,
    description: 'The ID of the leave policy',
    example: '671f6a4f14d2c94e7f764abc',
  })
  @ApiOkResponse({ description: 'Leave Policy Retrieved Successfully!' })
  async getOneLeavePolicy(@Req() req: Request, @Param('id', ObjectIdPipe) leavePolicyId: mongoose.Types.ObjectId) {
    return this.leaveService.getOneLeavePolicy(req.user, leavePolicyId);
  }

  @Post()
  @Roles([])
  @ApiCreatedResponse({ description: 'Leave Request Submitted Successfully!' })
  async createLeaveRequest(@Body() createLeaveRequestDto: CreateLeaveRequestDto) {
    return this.leaveService.createLeaveRequest(createLeaveRequestDto);
  }

  @Post('policy')
  @Roles([UserRole.Admin])
  @ApiCreatedResponse({ description: 'Leave Policy Created Successfully!' })
  async createLeavePolicy(@Body() createLeavePolicyDto: CreateLeavePolicyDto) {
    return this.leaveService.createLeavePolicy(createLeavePolicyDto);
  }

  @Post('types')
  @Roles([UserRole.Admin])
  @ApiCreatedResponse({ description: 'Leave Types Seeded Successfully!' })
  async seedLeaveTypes() {
    return this.leaveService.seedLeaveTypes();
  }
}
