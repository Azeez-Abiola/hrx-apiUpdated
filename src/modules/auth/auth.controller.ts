import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';

import { Public } from './decorators/public.decorator';
import { AuthService } from './auth.service';
import { UserLoginDto } from './dtos/user-login.dto';
import { GuestLoginDto } from './dtos/guest-login.dto';

@Public()
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login/user')
  @ApiOkResponse({ description: 'User login success!' })
  userLogin(@Req() req: Request, @Body() loginDto: UserLoginDto) {
    return this.authService.userLogin(req, loginDto);
  }

  @Post('login/guest')
  @ApiOkResponse({ description: 'Guest login success!' })
  guestLogin(@Req() req: Request, @Body() loginDto: GuestLoginDto) {
    return this.authService.guestLogin(req, loginDto);
  }

  @Get('refresh-token')
  @ApiOkResponse()
  refresh(@Query('refreshToken') refreshToken: string) {
    return this.authService.refreshUserWithToken(refreshToken);
  }
}
