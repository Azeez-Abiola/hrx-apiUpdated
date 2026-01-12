import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { InsuranceNominee, InsuranceNomineeSchema } from './insurance-nominee.schema';

@Schema({ timestamps: true })
export class InsuranceData {
  @Prop([InsuranceNomineeSchema])
  insuranceNominees: InsuranceNominee[];

  @Prop()
  signatureUrl: string;
}

export type InsuranceDataDocumentOverride = {
  insuranceNominees: Types.DocumentArray<InsuranceNominee>;
};

export type InsuranceDataDocument = HydratedDocument<InsuranceData, InsuranceDataDocumentOverride>;

export const InsuranceDataSchema = SchemaFactory.createForClass(InsuranceData);
