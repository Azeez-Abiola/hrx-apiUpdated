import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument, Types } from 'mongoose';

import { MaritalStatus } from '../enums/marital-status.enum';
import { NextOfKin, NextOfKinSchema } from './next-of-kin.schema';

@Schema()
export class FamilyDetails extends Document {
  @Prop({ type: String, required: true, enum: [MaritalStatus.Single, MaritalStatus.Married, MaritalStatus.Divorced, MaritalStatus.Widowed] })
  maritalStatus: MaritalStatus;

  @Prop()
  dateOfMarriage?: Date;

  @Prop()
  spouseName?: string;

  @Prop()
  numberOfChildren: number;

  @Prop([NextOfKinSchema])
  nextOfKin: NextOfKin[];
}

export type FamilyDetailsDocumentOverride = {
  nextOfKin: Types.DocumentArray<NextOfKin>;
};

export type FamilyDetailsDocument = HydratedDocument<FamilyDetails, FamilyDetailsDocumentOverride>;

export const FamilyDetailsSchema = SchemaFactory.createForClass(FamilyDetails);
