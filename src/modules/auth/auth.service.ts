import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { pick } from 'lodash';

import * as moment from 'moment';

import { LoginDto } from './dtos/login.dto';
import { UserService } from '../user/user.service';
import { AuthResponse } from './interfaces/auth-response.interface';
import { User } from 'src/core/schemas/user.schema';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async generateTokens(user: User): Promise<AuthResponse> {
    const accessSecret = this.configService.get<string>('JWT_SECRET');
    const refreshSecret = this.configService.get<string>('REFRESH_SECRET');

    if (!accessSecret || !refreshSecret) {
      throw new HttpException('JWT secret keys not configured', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    const auth = pick(user.toObject(), ['_id', 'firstName', 'lastName', 'email', 'phoneNumber', 'role']);

    const accessToken = await this.jwtService.signAsync(user.toObject<User>(), {
      secret: accessSecret,
      expiresIn: '1h',
    });

    user.refreshToken = await this.jwtService.signAsync(pick(auth, ['_id']), {
      secret: refreshSecret,
      expiresIn: '7d',
    });

    user.refreshTokenExpiryDate = moment().add(7, 'd').toDate();
    user = await user.save();

    return {
      user: auth,
      accessToken,
      refreshToken: user.refreshToken!,
    };
  }

  async refreshUserWithToken(refreshToken: string): Promise<AuthResponse> {
    try {
      const user = await this.userService.getUserByRefreshToken(refreshToken);

      if (!user) {
        throw new HttpException('Invalid refresh token', HttpStatus.UNAUTHORIZED);
      }

      await this.verifyRefreshToken(user.refreshToken!);

      return this.generateTokens(user);
    } catch (error) {
      this.logger.error(`Failed to validate token: ${(<Error>error).message}`, (<Error>error).stack);

      throw new HttpException('Invalid or expired refresh token', HttpStatus.UNAUTHORIZED);
    }
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const user = await this.userService.getOneUserByEmail(loginDto.email);

    if (!user) {
      throw new HttpException('Invalid credentials', HttpStatus.BAD_REQUEST);
    }

    if (!user.isActive) {
      throw new HttpException('Your account is inactive!', HttpStatus.BAD_REQUEST);
    }

    const isValidPassword = await user.validatePassword(loginDto.password);

    if (!isValidPassword) {
      throw new HttpException('Invalid credentials', HttpStatus.BAD_REQUEST);
    }

    return this.generateTokens(user);
  }

  verifyRefreshToken(refreshToken: string) {
    const refreshSecret = this.configService.get<string>('REFRESH_SECRET');

    if (!refreshSecret) {
      throw new Error('JWT Secret not found!');
    }

    return this.jwtService.verifyAsync(refreshToken, {
      secret: refreshSecret,
    });
  }

  verifyAccessToken<T>(accessToken: string) {
    const accessSecret = this.configService.get<string>('JWT_SECRET');

    if (!accessSecret) {
      throw new Error('JWT Secret not found!');
    }

    return this.jwtService.verifyAsync(accessToken, { secret: accessSecret }) as T;
  }
}
