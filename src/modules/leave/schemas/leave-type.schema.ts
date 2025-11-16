import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type LeaveTypeDocument = HydratedDocument<LeaveType>;

@Schema({ timestamps: true })
export class LeaveType {
  @Prop({ type: String, required: true })
  name: string;
}

export const LeaveTypeSchema = SchemaFactory.createForClass(LeaveType);
