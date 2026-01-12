import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class InsuranceNominee {
  @Prop()
  fullName: string;

  @Prop()
  relationship: string;

  @Prop({ max: 100 })
  percentage: number;
}

export type InsuranceNomineeDocument = HydratedDocument<InsuranceNominee>;

export const InsuranceNomineeSchema = SchemaFactory.createForClass(InsuranceNominee);
