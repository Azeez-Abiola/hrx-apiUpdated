import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

export type MedicalDetailsDocument = HydratedDocument<MedicalDetails>;

@Schema()
export class MedicalDetails extends Document {
  @Prop()
  bloodGroup: string;

  @Prop()
  allergies: string;

  @Prop()
  hasDisabilityRequiringAccommodation: boolean;

  @Prop()
  disabilityDetails?: string;

  @Prop()
  hasSpecialNeedsConsiderations: boolean;

  @Prop()
  specialNeedsConsiderationDetails?: string;
}

export const MedicalDetailsSchema = SchemaFactory.createForClass(MedicalDetails);
