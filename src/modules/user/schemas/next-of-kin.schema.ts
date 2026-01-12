import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Address, AddressSchema } from './address.schema';

@Schema()
export class NextOfKin {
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
