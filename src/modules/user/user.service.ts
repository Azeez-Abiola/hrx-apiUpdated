import mongoose, { FilterQuery, Model } from 'mongoose';
import moment from 'moment';
import * as bcrypt from 'bcrypt';

import { BadRequestException, HttpException, HttpStatus, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { User, UserDocument } from './schemas/user.schema';
import { ApiResponse } from '../../core/interfaces/api-response.interface';
import { UtilService } from '../../core/services/util.service';

import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateSecurityDto } from './dtos/update-security.dto';
import { PaginatedDto } from '../../core/dtos/paginated-response.dto';
import { PaginationQueryDto } from '../../core/dtos/pagination-query.dto';
import { GuestLoginDto } from '../auth/dtos/guest-login.dto';

import MagicLinkEmail from '../../emails/magic-link.email';

import { UserRole } from './enums/user-role.enum';
import { UserStatus } from './enums/user-status.enum';
import { Gender } from './enums/gender.enum';
import { MailService } from '../mail/mail.service';
import { OnboardingStatus } from './enums/onboarding-status.enum';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly mailService: MailService,
  ) {}

  private async generateHashedPassword(password: string) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  async createUser(createUserDto: CreateUserDto): Promise<UserDocument> {
    const user = await this.userModel.findOne({
      $or: [
        { email: createUserDto.email },
        { altEmail: createUserDto.email },
        { phone: createUserDto.phoneNumber },
        { altPhone: createUserDto.phoneNumber },
      ],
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
      userStatus: UserStatus.Active,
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

  async disableUser(userId: mongoose.Types.ObjectId): Promise<ApiResponse<Partial<UserDocument>>> {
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

  async getAllUsers({ page = 1, limit = 10 }: PaginationQueryDto): Promise<PaginatedDto<UserDocument>> {
    const offset = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.userModel
        .find()
        .skip(offset)
        .limit(limit)
        .select('employeeId firstName lastName userStatus designation email phone role isActive department createdAt onboardingStatus')
        .populate('department')
        .sort({ createdAt: 1 })
        .exec(),
      this.userModel.countDocuments(),
    ]);

    return {
      total,
      limit,
      offset,
      pageCount: Math.ceil(total / limit),
      results: users,
    };
  }

  async getGenderRatio() {
    const [maleCount, femaleCount] = await Promise.all([
      this.userModel.countDocuments({ gender: Gender.Male }),
      this.userModel.countDocuments({ gender: Gender.Female }),
    ]);

    return {
      ratio: femaleCount === 0 ? 'N/A' : (maleCount / femaleCount).toFixed(2) + ':1',
      model: 'Male:Female',
    };
  }

  async getUserDashboard() {
    const [userCount, genderRatio] = await Promise.all([this.userModel.countDocuments(), this.getGenderRatio()]);

    return { userCount, genderRatio, employeeOfTheMonth: 0 };
  }

  async getOneUserById(userId: mongoose.Types.ObjectId): Promise<UserDocument> {
    const user = await this.userModel.findById(userId).select('-password -refreshToken -refreshTokenExpiryDate').exec();

    if (!user) {
      throw new NotFoundException('The given user does not exist');
    }

    return user;
  }

  async getOneUserByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async getOneGuestByLogin(guestLoginDto: GuestLoginDto): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: guestLoginDto.email, otp: guestLoginDto.otp, otpExpiryDate: { $gt: new Date() } }).exec();
  }

  async getUserByRefreshToken(refreshToken: string): Promise<UserDocument | null> {
    const filters = {
      refreshToken,
      refreshTokenExpiryDate: { $gt: new Date() },
    };

    return this.userModel.findOne(filters).exec();
  }

  async sendOnboardingEmail(userId: mongoose.Types.ObjectId): Promise<ApiResponse<null>> {
    const otp = UtilService.generateRandomCode(6);
    const filterQuery: FilterQuery<UserDocument> = { _id: userId, onboardingStatus: { $ne: OnboardingStatus.Completed } };

    const user = await this.userModel
      .findOneAndUpdate(filterQuery, {
        $set: {
          onboardingStatus: OnboardingStatus.Ongoing,
          otp,
          otpExpiryDate: moment().add(5, 'days').toDate(),
        },
      })
      .exec();

    if (!user) {
      throw new BadRequestException('The user has already been onboarded!');
    }

    const isSentSuccessfully = await this.mailService.sendMail({
      to: user.email,
      text: 'Complete Your UACN Onboarding Documents',
      subject: 'Complete Your UACN Onboarding Documents',
      react: MagicLinkEmail({ otp, link: '' }),
    });

    if (!isSentSuccessfully) {
      throw new InternalServerErrorException('An error occurred while sending the onboarding mail!');
    }

    return {
      success: true,
      message: 'Onboarding email sent successfully!',
      data: null,
    };
  }

  async updateSecurityDetails(userId: mongoose.Types.ObjectId, updateSecurityDto: UpdateSecurityDto): Promise<ApiResponse<Partial<UserDocument>>> {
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
