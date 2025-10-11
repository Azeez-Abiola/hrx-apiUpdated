import mongoose, { Model } from 'mongoose';

import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { UAParser } from 'ua-parser-js';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';

import { SessionHistory } from './session.schema';
import { CreateSessionDto } from './dtos/create-session.dto';

import { PaginationQueryDto } from '../../core/dtos/pagination-query.dto';
import { PaginatedDto } from '../../core/dtos/paginated-response.dto';
import { IpLocation } from './interfaces/ip-location.interface';

@Injectable()
export class SessionHistoryService {
  private readonly logger = new Logger(SessionHistoryService.name);

  constructor(
    @InjectModel(SessionHistory.name) private sessionHistoryModel: Model<SessionHistory>,
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {}

  async closeActiveSessions(userId: mongoose.Types.ObjectId) {
    return this.sessionHistoryModel.updateMany({ user: userId }, { $set: { isActive: false, logoutAt: new Date() } }).exec();
  }

  async createUserSession(createSessionDto: CreateSessionDto): Promise<SessionHistory> {
    const { device, os, browser } = UAParser(createSessionDto.userAgent);

    return this.sessionHistoryModel.create({
      user: createSessionDto.userId,
      deviceName: device.model ? `${device.vendor} ${device.model}` : `${os.name} ${browser.name}`,
      userAgent: createSessionDto.userAgent,
      ipAddress: createSessionDto.ipAddress,
      location: await this.getLocationByIpAddress(createSessionDto.ipAddress!),
      isActive: true,
    });
  }

  async endUserSession(sessionId: string): Promise<SessionHistory | null> {
    return this.sessionHistoryModel.findByIdAndUpdate(sessionId, { isActive: false, logoutAt: new Date() }).exec();
  }

  async getLocationByIpAddress(ipAddress: string): Promise<string> {
    if (ipAddress) {
      try {
        const endpoint = this.configService.get<string>('IP_API_URL') + ipAddress;
        const response = await this.httpService.axiosRef.get<IpLocation>(endpoint);

        this.logger.log(`Fetched location from IP: ${ipAddress}, location: ${JSON.stringify(response.data)}`);

        if (response.data.success) {
          return `${response.data.city}, ${response.data.region}, ${response.data.country}`;
        }
      } catch (error) {
        this.logger.error(`Failed to get location from IP`, error);
      }
    }

    return 'Unknown';
  }

  async getSessionsByUser(userId: mongoose.Types.ObjectId, { page = 1, limit = 10 }: PaginationQueryDto): Promise<PaginatedDto<SessionHistory>> {
    const offset = (page - 1) * limit;

    const [userSessionHistory, total] = await Promise.all([
      this.sessionHistoryModel
        .find({ user: userId })
        .sort({ loginAt: -1 })
        .skip(offset)
        .limit(limit)
        .populate({ path: 'user', select: 'firstName lastName email' })
        .lean(),
      this.sessionHistoryModel.countDocuments({ user: userId }),
    ]);

    return {
      total,
      limit,
      offset,
      pageCount: Math.ceil(total / limit),
      results: userSessionHistory,
    };
  }
}
