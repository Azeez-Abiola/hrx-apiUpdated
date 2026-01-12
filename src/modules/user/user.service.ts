import mongoose, { Model, RootFilterQuery } from 'mongoose';
import moment from 'moment';
import _ from 'lodash';

import * as bcrypt from 'bcrypt';

import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { User, UserDocument } from './schemas/user.schema';
import { ApiResponse } from '../../core/interfaces/api-response.interface';

import { UpdateSecurityDto } from './dtos/update-security.dto';
import { PaginatedDto } from '../../core/dtos/paginated-response.dto';
import { GuestLoginDto } from '../auth/dtos/guest-login.dto';
import { UserFilterQueryDto } from './dtos/user-filter.dto';

import OnboardingEmail from '../../emails/onboarding.email';

import { UserRole } from './enums/user-role.enum';
import { UserStatus } from './enums/user-status.enum';
import { Gender } from './enums/gender.enum';

import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { DepartmentService } from '../department/department.service';
import { MailService } from '../mail/mail.service';
import { UtilService } from '../../core/services/util.service';

import { JobApplicant, JobApplicantDocument } from '../ats/schema/job-applicant.schema';
import { ProfileBanking, ProfileCreation, ProfileEmergencyContact, ProfileInsurance, ProfileUpdate } from './interfaces/profile.interface';
import { USER_ONBOARDING_URL } from '../../core/utils/constants';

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

  async registerUser(profileCreation: ProfileCreation): Promise<ApiResponse<UserDocument>> {
    let user = await this.userModel.findOne({
      $or: [{ email: profileCreation.userBiodata.email }, { phone: profileCreation.userBiodata.phoneNumber }],
    });

    if (user) {
      throw new BadRequestException('A user with the given email/phone number already exists');
    }

    const [profilePicture, signature] = await Promise.all([
      this.cloudinaryService.uploadFile(profileCreation.images.profilePicture[0]),
      this.cloudinaryService.uploadFile(profileCreation.images.signature[0]),
    ]);

    if (!profilePicture || !signature) {
      throw new InternalServerErrorException('An unexpected error occured while processing the images!');
    }

    const [firstName, middleName = ''] = profileCreation.userBiodata.otherNames.split(' ');

    user = await this.userModel.create({
      profilePhotoUrl: <string>profilePicture.secure_url,
      signatureUrl: <string>signature.secure_url,

      lastName: profileCreation.userBiodata.surname,
      firstName,
      middleName,

      address: {
        street: profileCreation.userBiodata.homeAddress,
        city: '',
        state: '',
      },

      phone: profileCreation.userBiodata.phoneNumber,
      email: profileCreation.userBiodata.email,
      gender: profileCreation.userBiodata.sex,

      dateOfBirth: profileCreation.userBiodata.dateOfBirth,
      role: UserRole.User,

      identity: {
        country: profileCreation.userBiodata.nationality,
        state: profileCreation.userBiodata.stateOfOrigin,
        lga: '',
        placeOfBirth: '',
      },

      familyDetails: {
        maritalStatus: profileCreation.userBiodata.maritalStatus,
        spouseName: profileCreation.userBiodata.spouseName,
        dateOfMarriage: profileCreation.userBiodata.dateOfMarriage,
        nextOfKin: profileCreation.userBiodata.nextOfKin,
        numberOfChildren: profileCreation.userBiodata.numberOfChildren,
      },

      declaration: {
        disability: profileCreation.userBiodata.disability,
        heightInMetres: profileCreation.userBiodata.heightInMetres,
        weightInKilograms: profileCreation.userBiodata.weightInKilograms,

        isConflicted: profileCreation.userBiodata.isConflicted,
        conflictDetails: profileCreation.userBiodata.conflictDetails,
        relationshipWithConflictedEntity: profileCreation.userBiodata.relationshipWithConflictedEntity,

        convictionDetails: profileCreation.userBiodata.convictionDetails,
        referees: profileCreation.userBiodata.referees,
      },

      socialLinks: [],
    });

    return {
      success: true,
      message: 'Employee created successfully!',
      data: user,
    };
  }

  async updateUserBiodata(profileUpdate: ProfileUpdate): Promise<ApiResponse<UserDocument>> {
    const [profilePicture, signature] = await Promise.all([
      this.cloudinaryService.uploadFile(profileUpdate.images.profilePicture[0]),
      this.cloudinaryService.uploadFile(profileUpdate.images.signature[0]),
    ]);

    if (!profilePicture || !signature) {
      throw new InternalServerErrorException('An unexpected error occured while processing the images!');
    }

    const [firstName, middleName = ''] = profileUpdate.userBiodata.otherNames.split(' ');

    const updatedUser = await this.userModel.findByIdAndUpdate(
      profileUpdate.currentUser._id,
      {
        $set: {
          profilePhotoUrl: <string>profilePicture.secure_url,
          signatureUrl: <string>signature.secure_url,

          firstName,
          middleName,
          lastName: profileUpdate.userBiodata.surname,
          phone: profileUpdate.userBiodata.phoneNumber,
          dateOfBirth: profileUpdate.userBiodata.dateOfBirth,
          role: UserRole.User,
          address: {
            street: profileUpdate.userBiodata.homeAddress,
            city: '',
            state: '',
          },
          identity: {
            country: profileUpdate.userBiodata.nationality,
            lga: '',
            state: profileUpdate.userBiodata.stateOfOrigin,
            placeOfBirth: '',
          },
          familyDetails: {
            maritalStatus: profileUpdate.userBiodata.maritalStatus,
            spouseName: profileUpdate.userBiodata.spouseName,
            dateOfMarriage: profileUpdate.userBiodata.dateOfMarriage,
            nextOfKin: profileUpdate.userBiodata.nextOfKin,
            numberOfChildren: profileUpdate.userBiodata.numberOfChildren,
          },
          declaration: {
            disability: profileUpdate.userBiodata.disability,
            heightInMetres: profileUpdate.userBiodata.heightInMetres,
            weightInKilograms: profileUpdate.userBiodata.weightInKilograms,

            isConflicted: profileUpdate.userBiodata.isConflicted,
            conflictDetails: profileUpdate.userBiodata.conflictDetails,
            relationshipWithConflictedEntity: profileUpdate.userBiodata.relationshipWithConflictedEntity,

            convictionDetails: profileUpdate.userBiodata.convictionDetails,
            referees: profileUpdate.userBiodata.referees,
          },
          socialLinks: [],
        },
      },
      { new: true },
    );

    return {
      success: true,
      message: 'Employee biodata updated successfully!',
      data: updatedUser!,
    };
  }

  async updateUserDataConsent(user: UserDocument, signature: Express.Multer.File): Promise<ApiResponse<UserDocument>> {
    const response = await this.cloudinaryService.uploadFile(signature);

    if (!response) {
      throw new InternalServerErrorException('An unexpected error occured while processing the signature!');
    }

    const updatedUser = await this.userModel.findByIdAndUpdate(
      user._id,
      {
        $set: {
          dataConsent: {
            signatureUrl: <string>response.secure_url,
            consentDate: moment().toDate(),
          },
        },
      },
      { new: true },
    );

    return {
      success: true,
      message: 'Employee data consent updated successfully!',
      data: updatedUser!,
    };
  }

  async updateUserBankingInformation(profileBanking: ProfileBanking) {
    const response = await this.cloudinaryService.uploadFile(profileBanking.signature);

    if (!response) {
      throw new InternalServerErrorException('An unexpected error occured while processing the signature!');
    }

    const updatedUser = await this.userModel.findByIdAndUpdate(
      profileBanking.currentUser._id,
      {
        $set: {
          bankName: profileBanking.bankingInformation.bankName,
          accountNumber: profileBanking.bankingInformation.accountNumber,
          sortCode: profileBanking.bankingInformation.sortCode,
          pensionFundAccountName: profileBanking.bankingInformation.pensionFundAccountName,
          pensionFundAccountNumber: profileBanking.bankingInformation.pensionFundAccountNumber,
          nhfAccountName: profileBanking.bankingInformation.nhfAccountName,
          nhfAccountNumber: profileBanking.bankingInformation.nhfAccountNumber,
          payeeName: profileBanking.bankingInformation.payeeName,
          payeeTaxNumber: profileBanking.bankingInformation.payeeTaxNumber,
          payeeTaxState: profileBanking.bankingInformation.payeeTaxState,
          signatureUrl: <string>response.secure_url,
        },
      },
      { $new: true },
    );

    return {
      success: true,
      message: 'Employee banking information updated successfully!',
      data: updatedUser!,
    };
  }

  async updateUserEmergencyContact(profileEmergencyContact: ProfileEmergencyContact) {
    const response = await this.cloudinaryService.uploadFile(profileEmergencyContact.signature);

    if (!response) {
      throw new InternalServerErrorException('An unexpected error occured while processing the signature!');
    }

    const updatedUser = await this.userModel.findByIdAndUpdate(
      profileEmergencyContact.currentUser._id,
      {
        $set: {
          medicalDetails: {
            bloodGroup: profileEmergencyContact.emergencyContact.bloodGroup,
            allergies: profileEmergencyContact.emergencyContact.allergies,
            hasDisabilityRequiringAccommodation: profileEmergencyContact.emergencyContact.hasDisabilityRequiringAccommodation,
            disabilityDetails: profileEmergencyContact.emergencyContact.disabilityDetails,
            hasSpecialNeedsConsiderations: profileEmergencyContact.emergencyContact.hasSpecialNeedsConsiderations,
            specialNeedsConsiderationDetails: profileEmergencyContact.emergencyContact.specialNeedsConsiderationDetails,
          },
          emergencyContact: {
            name: profileEmergencyContact.emergencyContact.name,
            relationship: profileEmergencyContact.emergencyContact.relationship,
            primaryPhoneNumber: profileEmergencyContact.emergencyContact.primaryPhoneNumber,
            secondaryPhoneNumber: profileEmergencyContact.emergencyContact.secondaryPhoneNumber,
            email: profileEmergencyContact.emergencyContact.email,
            signatureUrl: <string>response.secure_url,
          },
        },
      },
      { $new: true },
    );

    return {
      success: true,
      message: 'Employee banking information updated successfully!',
      data: updatedUser!,
    };
  }

  async updateUserMedicalConsent(user: UserDocument, signature: Express.Multer.File): Promise<ApiResponse<UserDocument>> {
    const response = await this.cloudinaryService.uploadFile(signature);

    if (!response) {
      throw new InternalServerErrorException('An unexpected error occured while processing the signature!');
    }

    const updatedUser = await this.userModel.findByIdAndUpdate(
      user._id,
      {
        $set: {
          medicalConsent: {
            signatureUrl: <string>response.secure_url,
            consentDate: moment().toDate(),
          },
        },
      },
      { new: true },
    );

    return {
      success: true,
      message: 'Employee medical consent updated successfully!',
      data: updatedUser!,
    };
  }

  async updateUserInsuranceData(profileInsurance: ProfileInsurance): Promise<ApiResponse<UserDocument>> {
    const response = await this.cloudinaryService.uploadFile(profileInsurance.signature);

    if (!response) {
      throw new InternalServerErrorException('An unexpected error occured while processing the signature!');
    }

    const updatedUser = await this.userModel.findByIdAndUpdate(
      profileInsurance.currentUser._id,
      {
        $set: {
          insuranceData: {
            insuranceNominees: profileInsurance.insuranceData.insuranceNominees,
            signatureUrl: <string>response.secure_url,
          },
        },
      },
      { new: true },
    );

    return {
      success: true,
      message: 'Employee insurance data updated successfully!',
      data: updatedUser!,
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

  async getUserToMatchApplicantRecord(applicant: JobApplicantDocument) {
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
      react: OnboardingEmail({ firstName: user.firstName, otp: user.otp, link: USER_ONBOARDING_URL }),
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
