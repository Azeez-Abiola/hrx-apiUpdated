import mongoose, { Model } from 'mongoose';

import { InjectModel } from '@nestjs/mongoose';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

import { JobOpening, JobOpeningDocument } from './schema/job-opening.schema';
import { CreateJobOpeningDto } from './dtos/create-job-opening.dto';
import { JobStatus } from './enums/job-status.enum';

import { DepartmentService } from '../department/department.service';
import { UserService } from '../user/user.service';
import { JobApplicant, JobApplicantDocument } from './schema/job-applicant.schema';
import { JobApplicantStatus } from './enums/applicant-status.enum';

@Injectable()
export class ATSService {
  constructor(
    @InjectModel(JobOpening.name)
    private readonly jobOpeningModel: Model<JobOpeningDocument>,
    @InjectModel(JobApplicant.name)
    private readonly jobApplicantModel: Model<JobApplicantDocument>,
    private readonly departmentService: DepartmentService,
    private readonly userService: UserService,
  ) {}

  async createJobOpening(createJobOpeningDto: CreateJobOpeningDto) {
    const departmentId = new mongoose.Types.ObjectId(createJobOpeningDto.department);
    const department = await this.departmentService.getOneDepartment(departmentId);

    const lineManagerId = new mongoose.Types.ObjectId(createJobOpeningDto.department);
    const lineManager = await this.userService.getOneUserById(lineManagerId);

    return this.jobOpeningModel.create({
      title: createJobOpeningDto.title,
      department: department.data._id,
      lineManager: lineManager._id,
      overview: createJobOpeningDto.overview,
      location: createJobOpeningDto.location,
      gender: createJobOpeningDto.gender,
      status: JobStatus.Open,
      experienceLevel: createJobOpeningDto.experienceLevel,
      qualifications: createJobOpeningDto.qualifications,
      numberOfVacancies: createJobOpeningDto.numberOfVacancies,
      budget: createJobOpeningDto.budget,
      startDate: createJobOpeningDto.startDate,
      comment: createJobOpeningDto.comment ?? '',
    });
  }

  async closeApplicationAndHireApplicant(applicantId: mongoose.Types.ObjectId) {
    let applicant = await this.jobApplicantModel.findById(applicantId);

    if (!applicant) {
      throw new NotFoundException('The applicant with the given ID does not exist!');
    }

    if (applicant.applicantStatus === JobApplicantStatus.Hired) {
      throw new BadRequestException('The applicant has already been selected!');
    }

    let user = await this.userService.getUserToMatchApplicantRecord(applicant);

    if (user) {
      throw new BadRequestException('A user with the matching details has already been created!');
    }

    user = await this.userService.migrateApplicantFromATS(applicant);

    applicant.applicantStatus = JobApplicantStatus.Hired;
    applicant = await applicant.save();

    return this.userService.sendOnboardingEmail(user._id);
  }
}
