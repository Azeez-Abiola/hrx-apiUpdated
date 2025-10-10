import { Body, Controller, Get, Param, Post, Put, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';

import mongoose from 'mongoose';

import { UserService } from '../user/user.service';
import { CreateUserDto } from '../user/dtos/create-user.dto';
import { UpdateSecurityDto } from './dtos/update-security.dto';
import { Roles } from '../auth/decorators/role.decorator';

import { UserRole } from '../../core/enums/user-role.enum';
import { ObjectIdPipe } from '../../core/pipes/object-id.pipe';
import { Response } from 'express';

@ApiTags('user')
@ApiBearerAuth('x-api-token')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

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

  @Post()
  @Roles([UserRole.Admin])
  @ApiCreatedResponse({ description: 'Employee created successfully!.' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.createUser(createUserDto);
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
