import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class MedicalConsent extends Document {
  @Prop()
  signatureUrl: string;

  @Prop({ default: Date.now })
  consentDate: Date;
}

export type MedicalConsentDocument = HydratedDocument<MedicalConsent>;

export const MedicalConsentSchema = SchemaFactory.createForClass(MedicalConsent);
