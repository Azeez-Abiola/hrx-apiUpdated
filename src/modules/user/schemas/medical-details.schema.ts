import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

export type MedicalDetailsDocument = HydratedDocument<MedicalDetails>;

@Schema()
export class MedicalDetails extends Document {
  @Prop()
  bloodGroup: string;

  @Prop()
  genotype: string;

  @Prop()
  allergies: string;

  @Prop()
  medicalHistory: string;
}

export const MedicalDetailsSchema = SchemaFactory.createForClass(MedicalDetails);
