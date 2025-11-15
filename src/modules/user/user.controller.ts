import { Body, Controller, Get, Param, Post, Put, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';

import mongoose from 'mongoose';

import { UserService } from '../user/user.service';
import { CreateUserDto } from '../user/dtos/create-user.dto';
import { UpdateSecurityDto } from './dtos/update-security.dto';
import { Roles } from '../auth/decorators/role.decorator';

import { UserRole } from './enums/user-role.enum';
import { ObjectIdPipe } from '../../core/pipes/object-id.pipe';

import { SessionHistoryService } from '../session/session.service';
import { SessionHistory } from '../session/session.schema';

import { ApiPaginatedResponse } from '../../core/decorators/api-paginated-response.decorator';
import { PaginationQueryDto } from '../../core/dtos/pagination-query.dto';

@ApiTags('user')
@ApiBearerAuth('Authorization')
@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly sessionHistoryService: SessionHistoryService,
  ) {}

  @Get(':id/download')
  @Roles([UserRole.Admin])
  @ApiParam({
    name: 'id',
    type: String,
    description: 'The ID of the employee',
    example: '671f6a4f14d2c94e7f764abc',
  })
  @ApiOkResponse({ description: 'Employee details downloaded successfully!' })
  async downloadUser(@Param('id', ObjectIdPipe) userId: mongoose.Types.ObjectId, @Res() res: Response) {
    const user = await this.userService.getOneUserById(userId);

    res.setHeader('Content-Disposition', `attachment; filename="${user.firstName}.json"`);
    res.setHeader('Content-Type', 'application/json');

    res.send(JSON.stringify(user));
  }

  @Get(':id/sessions')
  @Roles([UserRole.Admin])
  @ApiParam({
    name: 'id',
    type: String,
    description: 'The ID of the employee',
    example: '671f6a4f14d2c94e7f764abc',
  })
  @ApiPaginatedResponse(SessionHistory)
  async getUserSessions(@Param('id', ObjectIdPipe) userId: mongoose.Types.ObjectId, @Query() paginationQueryDto: PaginationQueryDto) {
    return this.sessionHistoryService.getSessionsByUser(userId, paginationQueryDto);
  }

  @Get('dashboard')
  @Roles([UserRole.Admin])
  async getUserDashboard() {
    return this.userService.getUserDashboard();
  }

  @Get()
  @Roles([UserRole.Admin])
  @ApiPaginatedResponse(SessionHistory)
  async getAllUsers(@Query() paginationQueryDto: PaginationQueryDto) {
    return this.userService.getAllUsers(paginationQueryDto);
  }

  @Post()
  @Roles([UserRole.Admin])
  @ApiCreatedResponse({ description: 'Employee created successfully!.' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.createUser(createUserDto);
  }

  @Post(':id/onboard')
  @Roles([UserRole.Admin])
  @ApiParam({
    name: 'id',
    type: String,
    description: 'The ID of the employee',
    example: '671f6a4f14d2c94e7f764abc',
  })
  @ApiOkResponse({ description: 'Onboarding email sent successfully!.' })
  sendOnboardingEmail(@Param('id', ObjectIdPipe) userId: mongoose.Types.ObjectId) {
    return this.userService.sendOnboardingEmail(userId);
  }

  @Put(':id/security')
  @Roles([UserRole.Admin])
  @ApiParam({
    name: 'id',
    type: String,
    description: 'The ID of the employee',
    example: '671f6a4f14d2c94e7f764abc',
  })
  @ApiOkResponse({ description: 'Security details updated successfully!' })
  adminSecurityUpdate(@Param('id', ObjectIdPipe) userId: mongoose.Types.ObjectId, @Body() updateSecurityDto: UpdateSecurityDto) {
    return this.userService.updateSecurityDetails(userId, updateSecurityDto);
  }

  @Put(':id/disable')
  @Roles([UserRole.Admin])
  @ApiParam({
    name: 'id',
    type: String,
    description: 'The ID of the employee',
    example: '671f6a4f14d2c94e7f764abc',
  })
  @ApiOkResponse({ description: 'Employee deactivated successfully!' })
  disableUser(@Param('id', ObjectIdPipe) userId: mongoose.Types.ObjectId) {
    return this.userService.disableUser(userId);
  }
}
