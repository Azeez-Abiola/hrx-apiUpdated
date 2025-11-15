import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { pick } from 'lodash';
import { Request } from 'express';

import moment from 'moment';

import { UserLoginDto } from './dtos/user-login.dto';
import { UserService } from '../user/user.service';
import { AuthResponse } from './interfaces/auth-response.interface';
import { UserDocument } from '../user/schemas/user.schema';
import { SessionHistoryService } from '../session/session.service';
import { GuestLoginDto } from './dtos/guest-login.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
    private readonly sessionHistoryService: SessionHistoryService,
    private readonly userService: UserService,
  ) {}

  async generateTokens(user: UserDocument): Promise<AuthResponse> {
    const result = await this.signUser(user);

    user.refreshToken = result.refreshToken;
    user.refreshTokenExpiryDate = moment().add(7, 'd').toDate();
    user = await user.save();

    return result;
  }

  async guestLogin(req: Request, guestLoginDto: GuestLoginDto): Promise<AuthResponse> {
    const user = await this.userService.getOneGuestByLogin(guestLoginDto);

    if (!user) {
      throw new HttpException('Invalid or expired otp', HttpStatus.BAD_REQUEST);
    }

    if (!user.isActive) {
      throw new HttpException('Your account is inactive!', HttpStatus.BAD_REQUEST);
    }

    await this.sessionHistoryService.closeActiveSessions(user._id);

    await this.sessionHistoryService.createUserSession({
      userId: user._id.toString(),
      userAgent: req.headers['user-agent'] ?? 'Unknown',
      ipAddress: (req.headers['x-forwarded-for'] as string) || req.ip || req.socket.remoteAddress,
      loginAt: new Date(),
    });

    return this.generateTokens(user);
  }

  async userLogin(req: Request, loginDto: UserLoginDto): Promise<AuthResponse> {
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

    await this.sessionHistoryService.closeActiveSessions(user._id);

    await this.sessionHistoryService.createUserSession({
      userId: user._id.toString(),
      userAgent: req.headers['user-agent'] ?? 'Unknown',
      ipAddress: (req.headers['x-forwarded-for'] as string) || req.ip || req.socket.remoteAddress,
      loginAt: new Date(),
    });

    return this.generateTokens(user);
  }

  async refreshUserWithToken(refreshToken: string): Promise<AuthResponse> {
    const user = await this.userService.getUserByRefreshToken(refreshToken);

    if (!user) {
      throw new HttpException('Invalid refresh token', HttpStatus.UNAUTHORIZED);
    }

    try {
      await this.verifyRefreshToken(user.refreshToken!);

      return this.generateTokens(user);
    } catch (error) {
      this.logger.error(`Failed to validate token: ${(<Error>error).message}`, (<Error>error).stack);

      throw new HttpException('Invalid or expired refresh token', HttpStatus.UNAUTHORIZED);
    }
  }

  async signUser(user: UserDocument): Promise<AuthResponse> {
    const accessSecret = this.configService.get<string>('JWT_SECRET');
    const refreshSecret = this.configService.get<string>('REFRESH_SECRET');

    if (!accessSecret || !refreshSecret) {
      throw new HttpException('JWT secret keys not configured', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    const auth = pick(user.toObject(), ['_id', 'firstName', 'lastName', 'email', 'phoneNumber', 'role']);

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(auth, {
        secret: accessSecret,
        expiresIn: '1h',
      }),

      this.jwtService.signAsync(pick(auth, ['_id']), {
        secret: refreshSecret,
        expiresIn: '7d',
      }),
    ]);

    return { accessToken, refreshToken, user: auth };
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
