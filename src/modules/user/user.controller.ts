import { Body, Controller, Get, Param, Post, Put, Query, Req, Res, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiCreatedResponse, ApiExcludeEndpoint, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request, Response } from 'express';

import mongoose from 'mongoose';

import { UserService } from '../user/user.service';
import { UserRole } from './enums/user-role.enum';

import { Roles } from '../auth/decorators/role.decorator';
import { ApiPaginatedResponse } from '../../core/decorators/api-paginated-response.decorator';

import { ObjectIdPipe } from '../../core/pipes/object-id.pipe';
import { ImageFileValidationPipe } from '../../core/pipes/image-file-validation.pipe';

import { SessionHistoryService } from '../session/session.service';
import { SessionHistory } from '../session/session.schema';

import { UserBioDataDto } from './dtos/user-biodata.dto';
import { UpdateSecurityDto } from './dtos/update-security.dto';
import { PaginationQueryDto } from '../../core/dtos/pagination-query.dto';
import { UserFilterQueryDto } from './dtos/user-filter.dto';
import { User } from 'src/core/decorators/user.decorator';
import { UserDocument } from './schemas/user.schema';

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
  async getAllUsers(@Query() userFilterQueryDto: UserFilterQueryDto) {
    return this.userService.getAllUsers(userFilterQueryDto);
  }

  @Post()
  @Roles([UserRole.Admin])
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiCreatedResponse({ description: 'Employee created successfully!.' })
  @ApiExcludeEndpoint()
  registerUser(@Req() req: Request, @UploadedFile(new ImageFileValidationPipe()) file: Express.Multer.File, @Body() userBiodataDto: UserBioDataDto) {
    return this.userService.registerUser(file, userBiodataDto);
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
  @ApiExcludeEndpoint()
  sendOnboardingEmail(@Param('id', ObjectIdPipe) userId: mongoose.Types.ObjectId) {
    return this.userService.sendOnboardingEmail(userId);
  }

  @Put('biodata')
  @Roles([])
  @ApiOkResponse({ description: 'Employee Biodata Updated Successfully!' })
  updateUserBiodata(@User() user: UserDocument, @Body() userBiodataDto: UserBioDataDto) {}

  @Put(':userId/department/:departmentId')
  @Roles([UserRole.Admin])
  @ApiParam({
    name: 'userId',
    type: String,
    description: 'The ID of the employee',
    example: '671f6a4f14d2c94e7f764abc',
  })
  @ApiParam({
    name: 'departmentId',
    type: String,
    description: 'The ID of the department',
    example: '671f6a4f14d2c94e7f764abc',
  })
  @ApiOkResponse({ description: 'The user with the given id does not exist!' })
  assignUserToDepartment(
    @Param('userId', ObjectIdPipe) userId: mongoose.Types.ObjectId,
    @Param('departmentId', ObjectIdPipe) departmentId: mongoose.Types.ObjectId,
  ) {
    return this.userService.assignUserToDepartment(userId, departmentId);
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

  @Put('/security')
  @Roles([UserRole.Guest])
  @ApiOkResponse({ description: 'Security details updated successfully!' })
  securityUpdate(@Req() req: Request, @Body() updateSecurityDto: UpdateSecurityDto) {
    return this.userService.updateSecurityDetails(req.user._id, updateSecurityDto);
  }
}
