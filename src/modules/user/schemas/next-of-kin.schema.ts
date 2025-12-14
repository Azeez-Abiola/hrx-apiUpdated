import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument, Types } from 'mongoose';
import { Address, AddressSchema } from './address.schema';

@Schema()
export class NextOfKin extends Document {
  @Prop()
  name: string;

  @Prop()
  relationship: string;

  @Prop()
  phoneNumber: string;

  @Prop(AddressSchema)
  address: Address;

  @Prop()
  dateOfBirth: Date;
}

export type NextOfKinDocumentOverride = {
  address: Types.Subdocument<Types.ObjectId> & Address;
};

export type NextOfKinDocument = HydratedDocument<NextOfKin, NextOfKinDocumentOverride>;

export const NextOfKinSchema = SchemaFactory.createForClass(NextOfKin);
