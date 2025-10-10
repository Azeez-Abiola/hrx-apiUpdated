import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type NotificationChannelDocument = HydratedDocument<NotificationChannel>;

@Schema()
export class NotificationChannel {
  @Prop()
  email: boolean;

  @Prop()
  inApp: boolean;
}

export const NotificationChannelSchema = SchemaFactory.createForClass(NotificationChannel);
