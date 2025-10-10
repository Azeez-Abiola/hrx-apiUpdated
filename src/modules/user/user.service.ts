import mongoose, { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { UserRole } from '../../core/enums/user-role.enum';
import { User } from '../../core/schemas/user.schema';
import { ApiResponse } from '../../core/interfaces/api-response.interface';

import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateSecurityDto } from './dtos/update-security.dto';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  private async generateHashedPassword(password: string) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const user = await this.userModel.findOne({
      $or: [{ email: createUserDto.email }, { phone: createUserDto.phoneNumber }],
    });

    if (user) {
      throw new HttpException('A user with the given email/phone number already exists', HttpStatus.BAD_REQUEST);
    }

    const [firstName, middleName = ''] = createUserDto.otherNames.split(' ');

    const payload: Partial<User> = {
      firstName,
      middleName,
      lastName: createUserDto.surname,
      gender: createUserDto.sex,
      email: createUserDto.email,
      phone: createUserDto.phoneNumber,
      dateOfBirth: createUserDto.dateOfBirth,
      role: UserRole.User,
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
      socialLinks: createUserDto.socialLinks,
    };

    return this.userModel.create(payload);
  }

  async disableUser(userId: mongoose.Types.ObjectId): Promise<ApiResponse<Partial<User>>> {
    const user = await this.userModel.findByIdAndUpdate(userId, { $set: { isActive: false } }, { new: true }).exec();

    if (!user) {
      throw new NotFoundException('The given user does not exist');
    }

    return {
      success: true,
      message: 'Employee deactivated successfully!',
      data: { _id: user._id },
    };
  }

  async getAllUsers(): Promise<User[]> {
    return this.userModel.find().exec();
  }

  async getOneUserById(userId: mongoose.Types.ObjectId): Promise<User> {
    const user = await this.userModel.findById(userId).select('-password -refreshToken -refreshTokenExpiryDate').exec();

    if (!user) {
      throw new NotFoundException('The given user does not exist');
    }

    return user;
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

  async updateSecurityDetails(userId: mongoose.Types.ObjectId, updateSecurityDto: UpdateSecurityDto): Promise<ApiResponse<Partial<User>>> {
    const payload: Partial<User> = {
      isTwoFactorEnabled: updateSecurityDto.isTwoFactorAuthEnabled,
      password: await this.generateHashedPassword(updateSecurityDto.password),
      role: updateSecurityDto.accountRole,
      notificationDetails: {
        general: { email: true, inApp: true },
        others: { email: true, inApp: true },
        comments: { email: true, inApp: true },
        tags: { email: true, inApp: true },
        reminders: { email: true, inApp: true },
        auth: { email: true, inApp: true },
      },
    };

    const user = await this.userModel.findByIdAndUpdate(userId, { $set: payload }, { new: true }).exec();

    if (!user) {
      throw new NotFoundException('The given user does not exist');
    }

    return {
      success: true,
      message: 'Security details updated successfully!',
      data: { _id: user._id },
    };
  }
}
