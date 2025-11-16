import mongoose, { Model, RootFilterQuery } from 'mongoose';

import _ from 'lodash';
import moment from 'moment';

import { BadRequestException, Injectable, Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Request } from 'express';
import { eachDayOfInterval, isWeekend, isEqual, startOfDay } from 'date-fns';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';

import { CreateLeaveRequestDto } from './dtos/create-leave-request.dto';
import { PaginatedDto } from '../../core/dtos/paginated-response.dto';
import { CreateLeavePolicyDto } from './dtos/create-leave-policy.dto';
import { LeavePolicyQueryDto } from './dtos/leave-policy-filter.dto';
import { LeaveFilterQueryDto } from './dtos/leave-request-filter.dto';

import { ApiResponse } from '../../core/interfaces/api-response.interface';
import { UserService } from '../user/user.service';

import { LeaveRequest, LeaveRequestDocument } from './schemas/leave-request.schema';
import { LeaveType, LeaveTypeDocument } from './schemas/leave-type.schema';
import { User } from '../user/schemas/user.schema';
import { LeavePolicy, LeavePolicyDocument } from './schemas/leave-policy.schema';

import { LeaveStatus } from './enums/leave-status.enum';
import { UserRole } from '../user/enums/user-role.enum';
import { LeaveGender } from './enums/leave-gender.enum';
import { Gender } from '../user/enums/gender.enum';

@Injectable()
export class LeaveService {
  private readonly logger = new Logger(LeaveService.name);

  constructor(
    @InjectModel(LeaveRequest.name)
    private readonly leaveRequestModel: Model<LeaveRequestDocument>,
    @InjectModel(LeaveType.name)
    private readonly leaveTypeModel: Model<LeaveTypeDocument>,
    @InjectModel(LeavePolicy.name)
    private readonly leavePolicyModel: Model<LeavePolicyDocument>,
    private readonly userService: UserService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  private getLeaveFilterQuery(leaveFilterQueryDto: LeaveFilterQueryDto) {
    const filters = _.omit(leaveFilterQueryDto, ['page', 'limit']);
    const leaveFilter: RootFilterQuery<LeaveRequest> = {};

    for (const [key, value] of Object.entries(filters)) {
      if (!value) continue;

      if (_.isBoolean(value)) {
        leaveFilter[key] = value;
      } else if (mongoose.Types.ObjectId.isValid(value)) {
        leaveFilter[key] = new mongoose.Types.ObjectId(value);
      } else {
        leaveFilter[key] = { $regex: value, $options: 'i' };
      }
    }

    return leaveFilter;
  }

  private getLeavePolicyQuery(req: Request, { leaveType }: LeavePolicyQueryDto) {
    const leavePolicyFilter: RootFilterQuery<LeavePolicy> = {
      isVisibleToEmployees: req.user.role === UserRole.Admin,
    };

    if (leaveType && mongoose.Types.ObjectId.isValid(leaveType)) {
      leavePolicyFilter.leaveType = new mongoose.Types.ObjectId(leaveType);
    }

    return leavePolicyFilter;
  }

  private async calculateLeaveDurationInDays(createLeaveRequestDto: CreateLeaveRequestDto, leavePolicy: LeavePolicyDocument) {
    const { isWeekendIncluded, isPublicHolidayIncluded } = leavePolicy;
    const { startDate, endDate } = createLeaveRequestDto;

    if (moment(endDate).isSameOrBefore(moment(startDate))) {
      throw new BadRequestException('Start date cannot be after end date.');
    }

    const days = eachDayOfInterval({ start: startOfDay(startDate), end: startOfDay(endDate) });
    const publicHolidays = await this.getPublicHolidaysInNigeria();

    return days.filter((day) => {
      if (!isWeekendIncluded && isWeekend(day)) {
        return false;
      }

      const isHoliday = publicHolidays.some((holiday) => isEqual(holiday, day));

      if (!isPublicHolidayIncluded && isHoliday) {
        return false;
      }

      return true;
    }).length;
  }

  private async getReliefOfficerForLeaveRequest(reliefOfficerId: mongoose.Types.ObjectId, requireReliefOfficer: boolean) {
    let leaveReliefOfficerId: mongoose.Types.ObjectId | undefined = undefined;

    try {
      const officer = await this.userService.getOneUserById(reliefOfficerId);
      leaveReliefOfficerId = officer._id;
    } catch (error) {
      if (requireReliefOfficer) throw error;
    }

    return leaveReliefOfficerId;
  }

  private async getPublicHolidaysInNigeria() {
    try {
      const apiUrl = this.configService.get<string>('PUBLIC_HOLIDAY_API');

      if (!apiUrl) {
        throw new Error('An error occured while fetching the public holidays');
      }

      const response = await this.httpService.axiosRef.get<{ date: string }[]>(apiUrl.replace(':year', new Date().getFullYear().toString()));

      return response.data.map((datum) => datum.date);
    } catch (error) {
      this.logger.log('Failed to fetch public holidays', error);

      return [];
    }
  }

  async getAllLeavePolicies(req: Request, leavePolicyQueryDto: LeavePolicyQueryDto): Promise<PaginatedDto<LeavePolicyDocument>> {
    const { page = 1, limit = 10 } = leavePolicyQueryDto;

    const filters = this.getLeavePolicyQuery(req, leavePolicyQueryDto);
    const offset = (page - 1) * limit;

    const [leavePolicies, total] = await Promise.all([
      this.leavePolicyModel
        .find(filters)
        .skip(offset)
        .limit(limit)
        .populate([{ path: 'leaveType', select: '_id name' }])
        .sort({ createdAt: 1 })
        .exec(),

      this.leavePolicyModel.countDocuments(filters),
    ]);

    return {
      total,
      limit,
      offset,
      pageCount: Math.ceil(total / limit),
      results: leavePolicies,
    };
  }

  async getAllLeaveRequests(leaveFilterQueryDto: LeaveFilterQueryDto): Promise<PaginatedDto<LeaveRequestDocument>> {
    const { page = 1, limit = 10 } = leaveFilterQueryDto;

    const filters = this.getLeaveFilterQuery(leaveFilterQueryDto);
    const offset = (page - 1) * limit;

    const [leaveRequests, total] = await Promise.all([
      this.leaveRequestModel
        .find(filters)
        .skip(offset)
        .limit(limit)
        .populate([
          { path: 'user', select: 'profilePhotoUrl firstName lastName employeeId' },
          { path: 'relief', select: 'profilePhotoUrl firstName lastName employeeId' },
          { path: 'leaveType', select: '_id name' },
        ])
        .sort({ startDate: 1 })
        .exec(),

      this.leaveRequestModel.countDocuments(filters),
    ]);

    return {
      total,
      limit,
      offset,
      pageCount: Math.ceil(total / limit),
      results: leaveRequests,
    };
  }

  async getOneLeaveRequest(leaveRequestId: mongoose.Types.ObjectId): Promise<ApiResponse<LeaveRequestDocument>> {
    const leaveRequest = await this.leaveRequestModel.findById(leaveRequestId);

    if (!leaveRequest) {
      throw new NotFoundException('The leave request with the given id does not exist!');
    }

    return {
      success: true,
      message: 'Retrieved the leave request',
      data: leaveRequest,
    };
  }

  async getOneLeavePolicy(user: User, leavePolicyId: mongoose.Types.ObjectId): Promise<ApiResponse<LeavePolicyDocument>> {
    const leavePolicy = await this.leavePolicyModel.findById(leavePolicyId);

    if (!leavePolicy) {
      throw new NotFoundException('The leave request with the given id does not exist!');
    }

    if (!leavePolicy.isVisibleToEmployees && user.role !== UserRole.Admin) {
      throw new UnauthorizedException('The given leave policy is not visible to employees!');
    }

    return {
      success: true,
      message: 'Retrieved the leave policy',
      data: leavePolicy,
    };
  }

  async createLeaveRequest(createLeaveRequestDto: CreateLeaveRequestDto): Promise<ApiResponse<Partial<LeaveRequestDocument>>> {
    const leaveType = await this.leaveTypeModel.findById(createLeaveRequestDto.leaveTypeId);

    if (!leaveType) {
      throw new NotFoundException('The leave type with the given id does not exist!');
    }

    const leavePolicy = await this.leavePolicyModel.findOne({ leaveType: leaveType._id });

    if (!leavePolicy) {
      throw new BadRequestException('No leave policy configured for the selected leave type.');
    }

    const user = await this.userService.getOneUserById(createLeaveRequestDto.userId);

    if (leavePolicy.gender !== LeaveGender.Both && user.gender !== (leavePolicy.gender as unknown as Gender)) {
      throw new BadRequestException(`Leave policy is only applicable to ${leavePolicy.gender}`);
    }

    const existingLeaveRequest = await this.leaveRequestModel.findOne({ user: user._id, isActive: true });

    if (existingLeaveRequest) {
      throw new BadRequestException('The employee already has an active leave request!');
    }

    const durationInDays = await this.calculateLeaveDurationInDays(createLeaveRequestDto, leavePolicy);
    const reliefOfficerId = await this.getReliefOfficerForLeaveRequest(createLeaveRequestDto.reliefOfficerId, !leavePolicy.isReliefOfficerDisabled);

    const leaveRequest = await this.leaveRequestModel.create({
      leaveType: leaveType._id,
      user: user._id,
      relief: reliefOfficerId,
      durationInDays,
      isActive: false,
      leaveStatus: LeaveStatus.InReview,
      startDate: createLeaveRequestDto.startDate,
      endDate: createLeaveRequestDto.endDate,
    });

    this.logger.log('Leave request submitted successfully:' + JSON.stringify(leaveRequest));

    return {
      success: true,
      message: 'Leave request submitted successfully!',
      data: leaveRequest,
    };
  }

  async createLeavePolicy(createLeavePolicyDto: CreateLeavePolicyDto): Promise<ApiResponse<Partial<LeavePolicyDocument>>> {
    const leaveType = await this.leaveTypeModel.findById(createLeavePolicyDto.leaveType);

    if (!leaveType) {
      throw new NotFoundException('The leave type with the given id does not exist!');
    }

    let leavePolicy = await this.leavePolicyModel.findOne({ leaveType: leaveType._id });

    if (leavePolicy) {
      throw new NotFoundException('There is already an existing leave policy for the provided leave type!');
    }

    leavePolicy = await this.leavePolicyModel.create({
      name: createLeavePolicyDto.name,
      description: createLeavePolicyDto.description,
      leaveType: leaveType._id,
      gender: createLeavePolicyDto.gender,
      category: createLeavePolicyDto.category,
      paymentMethod: createLeavePolicyDto.paymentMethod,
      payGrade: createLeavePolicyDto.payGrade,
      serviceEligibilityLength: createLeavePolicyDto.serviceEligibilityLength ?? 0,
      isAccrual: createLeavePolicyDto.isAccrual,
      isAccessRestricted: createLeavePolicyDto.isAccessRestricted,
      isBackdated: createLeavePolicyDto.isBackdated,
      isLeaveReasonRequired: createLeavePolicyDto.isLeaveReasonRequired,
      isReliefOfficerDisabled: createLeavePolicyDto.isReliefOfficerDisabled,
      isWeekendIncluded: createLeavePolicyDto.isWeekendIncluded,
      isPublicHolidayIncluded: createLeavePolicyDto.isPublicHolidayIncluded,
      isSplittable: createLeavePolicyDto.isSplittable ?? false,
      isVisibleToEmployees: createLeavePolicyDto.isVisibleToEmployees,
      hasAllowance: createLeavePolicyDto.hasAllowance,
    });

    this.logger.log('Leave policy created successfully:' + JSON.stringify(leavePolicy));

    return {
      success: true,
      message: 'Leave policy created successfully!',
      data: leavePolicy,
    };
  }

  async getLeaveDashboard() {
    const [personsOnLeave, totalLeaveRequests, totalLeavePolicies] = await Promise.all([
      this.leaveRequestModel.countDocuments({ isActive: true }),
      this.leaveRequestModel.countDocuments(),
      this.leavePolicyModel.countDocuments(),
    ]);

    return {
      personsOnLeave,
      totalLeaveRequests,
      totalLeavePolicies,
    };
  }

  async getLeaveTypes() {
    return this.leaveTypeModel.find().select('_id name');
  }

  async seedLeaveTypes() {
    await this.leaveTypeModel.deleteMany({});

    const leaveTypes = ['Paternity Leave', 'Maternity Leave', 'Annual Leave', 'Compassionate Leave', 'Examination Leave', 'Sick Leave', 'Sabbatical'];

    return this.leaveTypeModel.bulkWrite(leaveTypes.map((name) => ({ insertOne: { document: { name } } })));
  }
}
