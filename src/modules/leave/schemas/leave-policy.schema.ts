import mongoose, { HydratedDocument } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { LeaveType } from './leave-type.schema';
import { LeaveGender } from '../enums/leave-gender.enum';
import { LeaveCategory } from '../enums/leave-category.enum';
import { LeavePaymentMethod } from '../enums/leave-payment-method.enum';
import { LeavePayGrade } from '../enums/leave-paygrade.enum';

export type LeavePolicyDocument = HydratedDocument<LeavePolicy>;

@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class LeavePolicy {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: mongoose.Schema.ObjectId, ref: 'LeaveType' })
  leaveType: LeaveType;

  @Prop({ type: String, required: true, enum: Object.values(LeaveGender) })
  gender: LeaveGender;

  @Prop({ type: String, required: true, enum: Object.values(LeaveCategory) })
  category: LeaveCategory;

  @Prop({ type: String, required: true, enum: Object.values(LeavePaymentMethod) })
  paymentMethod: LeavePaymentMethod;

  @Prop({ type: String, required: true, enum: Object.values(LeavePayGrade) })
  payGrade: LeavePayGrade;

  @Prop({ type: Number, required: false, default: 0 })
  serviceEligibilityLength: number;

  @Prop({ type: Boolean, required: true })
  isAccrual: boolean;

  @Prop({ type: Boolean, required: true })
  isAccessRestricted: boolean;

  @Prop({ type: Boolean, required: true })
  isBackdated: boolean;

  @Prop({ type: Boolean, required: true })
  isLeaveReasonRequired: boolean;

  @Prop({ type: Boolean, required: true })
  isReliefOfficerDisabled: boolean;

  @Prop({ type: Boolean, required: true })
  isWeekendIncluded: boolean;

  @Prop({ type: Boolean, required: true })
  isPublicHolidayIncluded: boolean;

  @Prop({ type: Boolean, required: false, default: false })
  isSplittable: boolean;

  @Prop({ type: Boolean, required: true })
  isVisibleToEmployees: boolean;

  @Prop({ type: Boolean, required: true })
  hasAllowance: boolean;
}

export const LeavePolicySchema = SchemaFactory.createForClass(LeavePolicy);
