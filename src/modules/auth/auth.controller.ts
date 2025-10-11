import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { Public } from './decorators/public.decorator';
import { AuthService } from './auth.service';
import { LoginDto } from './dtos/login.dto';

@Public()
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOkResponse({ description: 'Login success!' })
  login(@Req() req, @Body() loginDto: LoginDto) {
    return this.authService.login(req, loginDto);
  }

  @Get('refresh-token')
  @ApiOkResponse()
  refresh(@Query('refreshToken') refreshToken: string) {
    return this.authService.refreshUserWithToken(refreshToken);
  }
}
