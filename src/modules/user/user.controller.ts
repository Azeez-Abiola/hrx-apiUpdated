import { Body, Controller, Param, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';

import mongoose from 'mongoose';

import { UserService } from 'src/modules/user/user.service';
import { CreateUserDto } from 'src/modules/user/dtos/create-user.dto';
import { UpdateSecurityDto } from './dtos/update-security.dto';

import { UserRole } from 'src/core/enums/user-role.enum';
import { ObjectIdPipe } from 'src/core/pipes/object-id.pipe';

import { Roles } from 'src/modules/auth/decorators/role.decorator';

@ApiTags('user')
@ApiBearerAuth('x-api-token')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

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
    description: 'The ID of the user',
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
    description: 'The ID of the user',
    example: '671f6a4f14d2c94e7f764abc',
  })
  @ApiOkResponse({ description: 'Employee deactivated successfully!' })
  disableUser(@Param('id', ObjectIdPipe) userId: mongoose.Types.ObjectId) {
    return this.userService.disableUser(userId);
  }
}
