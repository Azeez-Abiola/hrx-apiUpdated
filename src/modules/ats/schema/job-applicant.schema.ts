import mongoose, { HydratedDocument } from 'mongoose';
import moment from 'moment';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { JobOpening } from './job-opening.schema';

import { JobApplicantStatus } from '../enums/applicant-status.enum';
import { Gender } from '../../../modules/user/enums/gender.enum';

@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class JobApplicant {
  @Prop({ type: String, trim: true })
  applicationId: string;

  @Prop({ type: String, required: true })
  firstName: string;

  @Prop()
  middleName?: string;

  @Prop({ type: String, required: true })
  lastName: string;

  @Prop({ type: String, required: true })
  profilePhotoUrl: string;

  @Prop({ type: String, required: true })
  resumeUrl: string;

  @Prop({ type: String, required: true, unique: true })
  email: string;

  @Prop({ type: String, required: true, unique: true })
  phone: string;

  @Prop({ type: String, required: true, enum: Object.values(Gender) })
  gender: Gender;

  @Prop({ type: Date, required: true })
  dateOfBirth: Date;

  @Prop({ type: String, required: true })
  qualification: string;

  @Prop({ type: String, required: true, default: JobApplicantStatus.Pending, enum: Object.values(JobApplicantStatus) })
  applicantStatus: JobApplicantStatus;

  @Prop({ type: mongoose.Schema.ObjectId, ref: 'JobOpening' })
  jobOpening: JobOpening;

  @Prop({ type: Number, min: 1 })
  yearsOfExperience: number;

  @Prop({ default: true })
  isActive?: boolean;

  @Prop({ type: [String], default: [] })
  socialLinks: string[];

  @Prop({ type: mongoose.Schema.ObjectId, ref: 'User' })
  lineManager?: JobApplicant;
}

export type JobApplicantDocument = HydratedDocument<JobApplicant>;

export const JobApplicantSchema = SchemaFactory.createForClass(JobApplicant);

JobApplicantSchema.virtual('age').get(function (this: JobApplicant) {
  return moment().diff(moment(this.dateOfBirth), 'years');
});
