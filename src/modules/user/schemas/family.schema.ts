import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument, Types } from 'mongoose';

import { MaritalStatus } from '../../../core/enums/marital-status.enum';
import { Address, AddressSchema } from './address.schema';
import { NextOfKin, NextOfKinSchema } from './next-of-kin.schema';

@Schema()
export class FamilyDetails extends Document {
  @Prop()
  title: string;

  @Prop({ type: String, required: true, enum: [MaritalStatus.Single, MaritalStatus.Married, MaritalStatus.Divorced, MaritalStatus.Widowed] })
  maritalStatus: MaritalStatus;

  @Prop()
  motherMaidenName: string;

  @Prop()
  spouseName?: string;

  @Prop()
  spousePhoneNumber?: string;

  @Prop()
  numberOfChildren: number;

  @Prop(AddressSchema)
  nextOfKinAddress: Address;

  @Prop([NextOfKinSchema])
  nextOfKin: NextOfKin[];
}

export type FamilyDetailsDocumentOverride = {
  address: Types.Subdocument<Types.ObjectId> & Address;
  nextOfKin: Types.DocumentArray<NextOfKin>;
};

export type FamilyDetailsDocument = HydratedDocument<FamilyDetails, FamilyDetailsDocumentOverride>;

export const FamilyDetailsSchema = SchemaFactory.createForClass(FamilyDetails);
