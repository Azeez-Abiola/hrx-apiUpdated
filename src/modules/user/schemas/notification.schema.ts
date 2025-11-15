import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { NotificationChannel, NotificationChannelSchema } from './notification-channel.schema';

@Schema()
export class NotificationDetails {
  @Prop({ type: NotificationChannelSchema })
  general: NotificationChannel;

  @Prop({ type: NotificationChannelSchema })
  comments: NotificationChannel;

  @Prop({ type: NotificationChannelSchema })
  tags: NotificationChannel;

  @Prop({ type: NotificationChannelSchema })
  reminders: NotificationChannel;

  @Prop({ type: NotificationChannelSchema })
  auth: NotificationChannel;

  @Prop({ type: NotificationChannelSchema })
  others: NotificationChannel;
}

export type NotificationDocumentOverride = {
  general: Types.Subdocument<Types.ObjectId> & NotificationChannel;
  comments: Types.Subdocument<Types.ObjectId> & NotificationChannel;
  tags: Types.Subdocument<Types.ObjectId> & NotificationChannel;
  reminders: Types.Subdocument<Types.ObjectId> & NotificationChannel;
  auth: Types.Subdocument<Types.ObjectId> & NotificationChannel;
  others: Types.Subdocument<Types.ObjectId> & NotificationChannel;
};

export type NotificationDetailsDocument = HydratedDocument<NotificationDetails, NotificationDocumentOverride>;

export const NotificationDetailsSchema = SchemaFactory.createForClass(NotificationDetails);
