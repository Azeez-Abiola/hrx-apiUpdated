import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

@Schema()
export class EmergencyContact extends Document {
  @Prop()
  name: string;

  @Prop()
  relationship: string;

  @Prop()
  primaryPhoneNumber: string;

  @Prop()
  secondaryPhoneNumber?: string;

  @Prop()
  email: string;
}

export type EmergencyContactDocument = HydratedDocument<EmergencyContact>;

export const EmergencyContactSchema = SchemaFactory.createForClass(EmergencyContact);
