import mongoose, { HydratedDocument } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { User } from '../../../modules/user/schemas/user.schema';
import { LeaveType } from './leave-type.schema';
import { LeaveStatus } from '../enums/leave-status.enum';

export type LeaveRequestDocument = HydratedDocument<LeaveRequest>;

@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class LeaveRequest {
  @Prop({ type: mongoose.Schema.ObjectId, ref: 'User' })
  user?: User;

  @Prop({ type: mongoose.Schema.ObjectId, ref: 'User' })
  relief?: User;

  @Prop({ type: mongoose.Schema.ObjectId, ref: 'LeaveType' })
  leaveType: LeaveType;

  @Prop({ type: String, required: false, default: LeaveStatus.InReview, enum: Object.values(LeaveStatus) })
  leaveStatus: LeaveStatus;

  @Prop({ type: Number, required: true, min: 1 })
  durationInDays: number;

  @Prop({ type: Date, required: true })
  startDate: Date;

  @Prop({ type: Date, required: true })
  endDate: Date;

  @Prop({ type: Boolean, required: true, default: true })
  isActive: boolean;
}

export const LeaveRequestSchema = SchemaFactory.createForClass(LeaveRequest);
