import mongoose, { HydratedDocument, Types } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { User } from '../user/schemas/user.schema';

@Schema({ timestamps: true })
export class SessionHistory {
  @Prop({ type: mongoose.Schema.ObjectId, ref: 'User' })
  user: User;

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

export type SessionHistoryDocumentOverride = {
  user: Types.Subdocument<Types.ObjectId> & User;
};

export type SessionHistoryDocument = HydratedDocument<SessionHistory, SessionHistoryDocumentOverride>;
export const SessionHistorySchema = SchemaFactory.createForClass(SessionHistory);
