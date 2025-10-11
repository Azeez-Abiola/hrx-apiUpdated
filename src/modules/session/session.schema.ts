import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class SessionHistory {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  user: string;

  @Prop()
  ipAddress: string;

  @Prop()
  location: string;

  @Prop()
  deviceName: string;

  @Prop()
  userAgent: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: Date.now })
  loginAt: Date;

  @Prop()
  logoutAt?: Date;
}

export type SessionHistoryDocument = HydratedDocument<SessionHistory>;
export const SessionHistorySchema = SchemaFactory.createForClass(SessionHistory);
