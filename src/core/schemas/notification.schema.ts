import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

import { NotificationDetailsType } from '../enums/notification-details.enum';

@Schema()
export class NotificationDetails {
  @Prop({
    type: String,
    required: true,
    default: NotificationDetailsType.Email,
    enum: [NotificationDetailsType.Email, NotificationDetailsType.InApp, NotificationDetailsType.None],
  })
  general: number;

  @Prop({
    type: String,
    required: true,
    default: NotificationDetailsType.Email,
    enum: [NotificationDetailsType.Email, NotificationDetailsType.InApp, NotificationDetailsType.None],
  })
  comments: number;

  @Prop({
    type: String,
    required: true,
    default: NotificationDetailsType.Email,
    enum: [NotificationDetailsType.Email, NotificationDetailsType.InApp, NotificationDetailsType.None],
  })
  tags: number;

  @Prop({
    type: String,
    required: true,
    default: NotificationDetailsType.Email,
    enum: [NotificationDetailsType.Email, NotificationDetailsType.InApp, NotificationDetailsType.None],
  })
  reminders: number;

  @Prop({
    type: String,
    required: true,
    default: NotificationDetailsType.Email,
    enum: [NotificationDetailsType.Email, NotificationDetailsType.InApp, NotificationDetailsType.None],
  })
  others: number;
}

export type NotificationDetailsDocument = HydratedDocument<NotificationDetails>;

export const NotificationDetailsSchema = SchemaFactory.createForClass(NotificationDetails);
