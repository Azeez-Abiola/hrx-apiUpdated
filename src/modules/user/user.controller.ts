import { Body, Controller, Get, Param, Post, Put, Query, Req, Res, UploadedFile, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiCreatedResponse, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { FileFieldsInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { Request, Response } from 'express';

import mongoose from 'mongoose';

import { UserDocument } from './schemas/user.schema';
import { UserRole } from './enums/user-role.enum';
import { UserService } from '../user/user.service';

import { SessionHistoryService } from '../session/session.service';
import { SessionHistory } from '../session/session.schema';

import { ApiPaginatedResponse } from '../../core/decorators/api-paginated-response.decorator';
import { User } from '../../core/decorators/user.decorator';
import { Roles } from '../auth/decorators/role.decorator';

import { ObjectIdPipe } from '../../core/pipes/object-id.pipe';
import { ImageFileValidationPipe } from '../../core/pipes/image-file-validation.pipe';
import { MultiImageFileValidationPipe } from '../../core/pipes/multi-image-file-validation.pipe';

import { CreateBankDetailsDto } from './dtos/bank-details.dto';
import { CreateInsuranceDataDto } from './dtos/insurance.dto';
import { EmergencyContactDto } from './dtos/emergency-contact.dto';
import { UpdateSecurityDto } from './dtos/update-security.dto';
import { UserBioDataDto } from './dtos/user-biodata.dto';
import { UserFilterQueryDto } from './dtos/user-filter.dto';
import { PaginationQueryDto } from '../../core/dtos/pagination-query.dto';

import { PROFILE_IMAGE_FIELDS } from '../../core/utils/constants';
import { ProfileImage } from './interfaces/profile.interface';

@ApiTags('user')
@ApiBearerAuth('Authorization')
@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly sessionHistoryService: SessionHistoryService,
  ) {}

  @Post()
  @Roles([UserRole.Admin])
  @UseInterceptors(FileFieldsInterceptor(PROFILE_IMAGE_FIELDS))
  @ApiConsumes('multipart/form-data')
  @ApiCreatedResponse({ description: 'Employee created successfully!.' })
  registerUser(@UploadedFiles(new MultiImageFileValidationPipe()) images: ProfileImage, @Body() userBiodataDto: UserBioDataDto) {
    return this.userService.registerUser({
      images,
      userBiodata: userBiodataDto,
    });
  }

  @Put('biodata')
  @Roles([])
  @UseInterceptors(FileFieldsInterceptor(PROFILE_IMAGE_FIELDS))
  @ApiConsumes('multipart/form-data')
  @ApiOkResponse({ description: 'Employee Biodata Updated Successfully!' })
  updateUserBiodata(
    @UploadedFiles(new MultiImageFileValidationPipe()) images: ProfileImage,
    @User() currentUser: UserDocument,
    @Body() userBiodataDto: UserBioDataDto,
  ) {
    return this.userService.updateUserBiodata({
      images,
      currentUser,
      userBiodata: userBiodataDto,
    });
  }

  @Put('data-consent')
  @Roles([UserRole.User])
  @UseInterceptors(FileInterceptor('signature'))
  @ApiConsumes('multipart/form-data')
  @ApiOkResponse({ description: 'Employee Data Consent Updated Successfully!' })
  @ApiBody({
    description: 'User signature file (PNG or JPG)',
    schema: {
      type: 'object',
      properties: {
        signature: {
          type: 'string',
          format: 'binary',
          description: 'Signature image file to upload',
        },
      },
      required: ['signature'],
    },
  })
  updateUserDataConsent(@UploadedFile(new ImageFileValidationPipe()) signature: Express.Multer.File, @User() user: UserDocument) {
    return this.userService.updateUserDataConsent(user, signature);
  }

  @Put('banking-information')
  @Roles([UserRole.User])
  @UseInterceptors(FileInterceptor('signature'))
  @ApiConsumes('multipart/form-data')
  @ApiOkResponse({ description: 'Employee Banking Information Updated Successfully!' })
  updateUserBankingInformation(
    @Body() bankDetailsDto: CreateBankDetailsDto,
    @UploadedFile(new ImageFileValidationPipe()) signature: Express.Multer.File,
    @User() user: UserDocument,
  ) {
    return this.userService.updateUserBankingInformation({
      currentUser: user,
      bankingInformation: bankDetailsDto,
      signature,
    });
  }

  @Put('emergency-contact')
  @Roles([UserRole.User])
  @UseInterceptors(FileInterceptor('signature'))
  @ApiConsumes('multipart/form-data')
  @ApiOkResponse({ description: 'Employee Emergency Contact Updated Successfully!' })
  updateUserEmergencyContact(
    @UploadedFile(new ImageFileValidationPipe()) signature: Express.Multer.File,
    @Body() emergencyContactDto: EmergencyContactDto,
    @User() user: UserDocument,
  ) {
    return this.userService.updateUserEmergencyContact({
      currentUser: user,
      signature,
      emergencyContact: emergencyContactDto,
    });
  }

  @Put('medical-consent')
  @Roles([UserRole.User])
  @UseInterceptors(FileInterceptor('signature'))
  @ApiConsumes('multipart/form-data')
  @ApiOkResponse({ description: 'Employee Medical Consent Updated Successfully!' })
  updateUserMedicalConsent(@UploadedFile(new ImageFileValidationPipe()) signature: Express.Multer.File, @User() user: UserDocument) {
    return this.userService.updateUserMedicalConsent(user, signature);
  }

  @Put('insurance-data')
  @Roles([UserRole.User])
  @UseInterceptors(FileInterceptor('signature'))
  @ApiConsumes('multipart/form-data')
  @ApiOkResponse({ description: 'Employee Insurance Data Updated Successfully!' })
  updateUserInsuranceData(
    @UploadedFile(new ImageFileValidationPipe()) signature: Express.Multer.File,
    @Body() createInsuranceDto: CreateInsuranceDataDto,
    @User() user: UserDocument,
  ) {
    return this.userService.updateUserInsuranceData({
      currentUser: user,
      signature,
      insuranceData: createInsuranceDto,
    });
  }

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
