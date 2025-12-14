import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument, Types } from 'mongoose';
import { Address, AddressSchema } from './address.schema';

@Schema()
export class Referee extends Document {
  @Prop()
  name: string;

  @Prop(AddressSchema)
  address: Address;

  @Prop()
  phoneNumber: string;

  @Prop()
  email: string;
}

export type RefereeDocumentOverride = {
  address: Types.Subdocument<Types.ObjectId> & Address;
};

export type RefereeDocument = HydratedDocument<Referee, RefereeDocumentOverride>;

export const RefereeSchema = SchemaFactory.createForClass(Referee);
