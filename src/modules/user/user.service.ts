import mongoose, { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { UserRole } from 'src/core/enums/user-role.enum';
import { CreateUserDto } from 'src/modules/user/dtos/create-user.dto';

import { User } from 'src/core/schemas/user.schema';
import { UpdateSecurityDto } from './dtos/update-security.dto';
import { NotificationDetailsType } from 'src/core/enums/notification-details.enum';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  private async generateHashedPassword(password: string) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const [firstName, middleName] = createUserDto.otherNames.split(' ');

    const payload: Partial<User> = {
      firstName,
      middleName,
      lastName: createUserDto.surname,
      gender: createUserDto.sex,
      email: createUserDto.email,
      phone: createUserDto.phoneNumber,
      dateOfBirth: createUserDto.dateOfBirth,
      role: UserRole.Admin,
      address: {
        address: createUserDto.homeAddress,
        city: '',
        state: '',
      },
      identity: {
        country: createUserDto.nationality,
        lga: '',
        state: createUserDto.stateOfOrigin,
        placeOfBirth: '',
      },
    };

    return this.userModel.create(payload);
  }

  async updateSecurityDetails(userId: mongoose.Types.ObjectId, updateSecurityDto: UpdateSecurityDto): Promise<User | null> {
    const payload: Partial<User> = {
      isTwoFactorEnabled: updateSecurityDto.isTwoFactorAuthEnabled,
      password: await this.generateHashedPassword(updateSecurityDto.password),
      role: updateSecurityDto.accountRole,
      notificationDetails: {
        general: NotificationDetailsType.Email,
        others: NotificationDetailsType.Email,
        comments: NotificationDetailsType.Email,
        tags: NotificationDetailsType.Email,
        reminders: NotificationDetailsType.Email,
      },
    };

    const user = await this.userModel.findByIdAndUpdate(userId, { $set: payload }, { new: true }).exec();

    if (!user) {
      throw new NotFoundException('The given user does not exist');
    }

    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return this.userModel.find().exec();
  }

  async getOneUserByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async getUserByRefreshToken(refreshToken: string): Promise<User | null> {
    const filters = {
      refreshToken,
      refreshTokenExpiryDate: { $gt: new Date() },
    };

    return this.userModel.findOne(filters).exec();
  }
}
