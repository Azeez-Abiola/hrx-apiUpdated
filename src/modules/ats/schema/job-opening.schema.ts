import mongoose, { HydratedDocument } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { JobStatus } from '../enums/job-status.enum';
import { JobExperience } from '../enums/job-experience.enum';

import { Department } from '../../../modules/department/department.schema';
import { LeaveGender } from '../../../modules/leave/enums/leave-gender.enum';
import { User } from '../../../modules/user/schemas/user.schema';

export type JobOpeningDocument = HydratedDocument<JobOpening>;

@Schema({ timestamps: true })
export class JobOpening {
  @Prop({ required: true })
  title: string;

  @Prop({ type: mongoose.Schema.ObjectId, ref: 'Department' })
  department: Department;

  @Prop({ type: mongoose.Schema.ObjectId, ref: 'User' })
  lineManager: User;

  @Prop({ required: true })
  overview: string;

  @Prop({ type: String, required: true })
  location: string;

  @Prop({ type: String, required: true, enum: Object.values(LeaveGender) })
  gender: LeaveGender;

  @Prop({ type: String, required: true, default: JobStatus.Open, enum: Object.values(JobStatus) })
  status: JobStatus;

  @Prop({ type: String, required: true, enum: Object.values(JobExperience) })
  experienceLevel: JobExperience;

  @Prop({ type: [String], required: true })
  qualifications: string[];

  @Prop({ type: Number, min: 1, required: true })
  numberOfVacancies: number;

  @Prop({ type: Number, min: 1, required: true })
  budget: number;

  @Prop({ type: Date, required: true })
  startDate: Date;

  @Prop({ type: String, required: false })
  comment: string;
}

export const JobOpeningSchema = SchemaFactory.createForClass(JobOpening);
