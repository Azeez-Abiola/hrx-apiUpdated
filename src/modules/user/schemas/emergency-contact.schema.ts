import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class EmergencyContact {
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

  @Prop()
  signatureUrl: string;
}

export type EmergencyContactDocument = HydratedDocument<EmergencyContact>;

export const EmergencyContactSchema = SchemaFactory.createForClass(EmergencyContact);
