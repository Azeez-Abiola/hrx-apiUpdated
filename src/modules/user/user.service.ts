import mongoose, { Model, RootFilterQuery } from 'mongoose';
import moment from 'moment';
import _ from 'lodash';

import * as bcrypt from 'bcrypt';

import { BadRequestException, HttpException, HttpStatus, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { User, UserDocument } from './schemas/user.schema';
import { ApiResponse } from '../../core/interfaces/api-response.interface';
import { UtilService } from '../../core/services/util.service';

import { UserBioDataDto } from './dtos/user-biodata.dto';
import { UpdateSecurityDto } from './dtos/update-security.dto';
import { PaginatedDto } from '../../core/dtos/paginated-response.dto';
import { GuestLoginDto } from '../auth/dtos/guest-login.dto';
import { UserFilterQueryDto } from './dtos/user-filter.dto';

import OnboardingEmail from '../../emails/onboarding.email';

import { UserRole } from './enums/user-role.enum';
import { UserStatus } from './enums/user-status.enum';
import { Gender } from './enums/gender.enum';
import { MailService } from '../mail/mail.service';

import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { DepartmentService } from '../department/department.service';
import { JobApplicant } from '../ats/schema/job-applicant.schema';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly mailService: MailService,
    private readonly departmentService: DepartmentService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  private async getGenderRatio() {
    const [maleCount, femaleCount] = await Promise.all([
      this.userModel.countDocuments({ gender: Gender.Male }),
      this.userModel.countDocuments({ gender: Gender.Female }),
    ]);

    return {
      ratio: femaleCount === 0 ? `${maleCount}:0` : (maleCount / femaleCount).toFixed(2) + ':1',
      model: 'Male:Female',
    };
  }

  private async getUserStatusBreakdown() {
    const results = await this.userModel.aggregate<{ _id: UserStatus; count: number }>([
      {
        $group: {
          _id: '$userStatus',
          count: { $sum: 1 },
        },
      },
    ]);

    const userStatus = Object.values(UserStatus).reduce(
      (acc, status) => {
        acc[status] = results.find((s) => s._id === status)?.count ?? 0;
        return acc;
      },
      {} as Record<UserStatus, number>,
    );

    return userStatus;
  }

  private async generateHashedPassword(password: string) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  private getUserFilterQuery(userFilterQueryDto: UserFilterQueryDto) {
    const filters = _.omit(userFilterQueryDto, ['page', 'limit']);
    const userFilter: RootFilterQuery<User> = {};

    for (const [key, value] of Object.entries(filters)) {
      if (!value) continue;

      if (['firstName', 'lastName', 'email', 'phone', 'designation'].includes(key)) {
        userFilter[key] = { $regex: value, $options: 'i' };
      } else {
        userFilter[key] = value;
      }
    }

    return userFilter;
  }

  async assignUserToDepartment(userId: mongoose.Types.ObjectId, departmentId: mongoose.Types.ObjectId): Promise<ApiResponse<null>> {
    const response = await this.departmentService.getOneDepartment(departmentId);
    const user = await this.userModel.findByIdAndUpdate(userId, { $set: { department: response.data._id } }, { new: true });

    if (!user) {
      throw new NotFoundException('The user with the given id does not exist!');
    }

    return {
      success: true,
      message: 'The user has been assigned to the department successfully!',
      data: null,
    };
  }

  async registerUser(file: Express.Multer.File, userBiodata: UserBioDataDto): Promise<UserDocument> {
    const user = await this.userModel.findOne({
      $or: [{ email: userBiodata.email }, { phone: userBiodata.phoneNumber }],
    });

    if (user) {
      throw new HttpException('A user with the given email/phone number already exists', HttpStatus.BAD_REQUEST);
    }

    const response = await this.cloudinaryService.uploadFile(file);

    if (!response) {
      throw new HttpException('Could not upload the photo!', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    const [firstName, middleName = ''] = userBiodata.otherNames.split(' ');

    const payload: Partial<User> = {
      firstName,
      middleName,
      profilePhotoUrl: response.secure_url as string,
      lastName: userBiodata.surname,
      gender: userBiodata.sex,
      email: userBiodata.email,
      phone: userBiodata.phoneNumber,
      dateOfBirth: userBiodata.dateOfBirth,
      role: UserRole.User,
      userStatus: UserStatus.Pending,
      address: {
        street: userBiodata.homeAddress,
        city: '',
        state: '',
      },
      identity: {
        country: userBiodata.nationality,
        lga: '',
        state: userBiodata.stateOfOrigin,
        placeOfBirth: '',
      },
      socialLinks: userBiodata.socialLinks,
    };

    return this.userModel.create(payload);
  }

  async updateUserBiodata(user: UserDocument, userBiodata: UserBioDataDto): Promise<ApiResponse<UserDocument>> {
    const response = await this.cloudinaryService.uploadFile(file);

    if (!response) {
      throw new HttpException('Could not upload the photo!', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    const [firstName, middleName = ''] = userBiodata.otherNames.split(' ');

    const updatedUser = await this.userModel.findByIdAndUpdate(
      user._id,
      {
        $set: {
          firstName,
          middleName,
          profilePhotoUrl: response.secure_url as string,
          lastName: userBiodata.surname,
          dateOfBirth: userBiodata.dateOfBirth,
          role: UserRole.User,
          address: {
            address: userBiodata.homeAddress,
            city: '',
            state: '',
          },
          identity: {
            country: userBiodata.nationality,
            lga: '',
            state: userBiodata.stateOfOrigin,
            placeOfBirth: '',
          },
          socialLinks: userBiodata.socialLinks,
        },
      },
      { new: true },
    );

    return {
      success: true,
      message: 'Employee biodata updated successfully!',
      data: updatedUser,
    };
  }

  async migrateApplicantFromATS(applicant: JobApplicant) {
    const payload: Partial<User> = {
      firstName: applicant.firstName,
      middleName: applicant.middleName,
      profilePhotoUrl: applicant.profilePhotoUrl,
      lastName: applicant.lastName,
      gender: applicant.gender,
      email: applicant.email,
      phone: applicant.phone,
      dateOfBirth: applicant.dateOfBirth,
      role: UserRole.Guest,
      userStatus: UserStatus.Pending,
    };

    return this.userModel.create(payload);
  }

  async disableUser(userId: mongoose.Types.ObjectId): Promise<ApiResponse<Partial<UserDocument>>> {
    const user = await this.userModel.findByIdAndUpdate(userId, { $set: { isActive: false } }, { new: true }).exec();

    if (!user) {
      throw new NotFoundException('The given employee does not exist');
    }

    return {
      success: true,
      message: 'Employee deactivated successfully!',
      data: { _id: user._id },
    };
  }

  async getAllUsers(userFilterQueryDto: UserFilterQueryDto): Promise<PaginatedDto<UserDocument>> {
    const { page = 1, limit = 10 } = userFilterQueryDto;

    const offset = (page - 1) * limit;
    const filters = this.getUserFilterQuery(userFilterQueryDto);

    const [users, total] = await Promise.all([
      this.userModel
        .find(filters)
        .skip(offset)
        .limit(limit)
        .select('employeeId firstName lastName userStatus designation email phone role isActive department profilePhotoUrl department createdAt')
        .populate({ path: 'department', select: ' name description _id' })
        .sort({ createdAt: 1 })
        .exec(),
      this.userModel.countDocuments(filters),
    ]);

    return {
      total,
      limit,
      offset,
      pageCount: Math.ceil(total / limit),
      results: users,
    };
  }

  async getUserDashboard() {
    const dashboardPromise = [
      this.userModel.countDocuments(),
      this.getGenderRatio(),
      this.userModel.countDocuments({ userStatus: { $in: [UserStatus.Pending, UserStatus.Onboarding, UserStatus.Reviewing] } }),
      this.getUserStatusBreakdown(),
    ];

    const [userCount, genderRatio, incomingEmployees, userStatus] = await Promise.all(dashboardPromise);

    return { userCount, genderRatio, incomingEmployees, userStatus };
  }

  async getOneUserById(userId: mongoose.Types.ObjectId): Promise<UserDocument> {
    const user = await this.userModel.findById(userId).select('-password -refreshToken -refreshTokenExpiryDate').exec();

    if (!user) {
      throw new NotFoundException('The given employee does not exist');
    }

    return user;
  }

  async getOneUserByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async getUserToMatchApplicantRecord(applicant: JobApplicant) {
    return this.userModel.findOne({
      $or: [{ email: applicant.email }, { phone: applicant.phone }, { applicant: applicant._id }],
    });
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
    let user = await this.getOneUserById(userId);

    if (user.userStatus === UserStatus.Onboarding) {
      throw new BadRequestException('The email has already been sent to the user');
    }

    user.otp = 'UACN-' + UtilService.generateRandomCode(6);
    user.otpExpiryDate = moment().add(5, 'days').toDate();

    const isSentSuccessfully = await this.mailService.sendMail({
      to: user.email,
      text: 'Complete Your UACN Onboarding Documents',
      subject: 'Complete Your UACN Onboarding Documents',
      react: OnboardingEmail({ firstName: user.firstName, otp: user.otp, link: '' }),
    });

    if (!isSentSuccessfully) {
      throw new InternalServerErrorException('An error occurred while sending the onboarding mail!');
    }

    user = await user.save();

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
      throw new NotFoundException('The given employee does not exist');
    }

    return {
      success: true,
      message: 'Security details updated successfully!',
      data: { _id: user._id },
    };
  }
}
