import { Body, Controller, Param, Post, Put } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';

import mongoose from 'mongoose';

import { UserService } from 'src/modules/user/user.service';
import { CreateUserDto } from 'src/modules/user/dto/create-user.dto';
import { Roles } from 'src/modules/auth/decorators/role.decorator';
import { UserRole } from 'src/core/enums/user-role.enum';
import { ObjectIdPipe } from 'src/core/pipes/object-id.pipe';
import { UpdateSecurityDto } from './dto/update-security.dto';
import { Public } from '../auth/decorators/public.decorator';

@Public()
@ApiTags('user')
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
  //   @Roles([UserRole.Admin])
  @ApiParam({
    name: 'id',
    type: String,
    description: 'The ID of the user',
    example: '671f6a4f14d2c94e7f764abc',
  })
  @ApiOkResponse({ description: 'Security details updated successfully!' })
  adminSecurityUpdate(@Param('id', ObjectIdPipe) userId: mongoose.Types.ObjectId, @Body() updateSecurityDto: UpdateSecurityDto) {
    console.log(updateSecurityDto);
    return this.userService.updateSecurityDetails(userId, updateSecurityDto);
  }
}
