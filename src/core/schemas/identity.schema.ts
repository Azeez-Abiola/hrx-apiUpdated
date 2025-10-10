import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type IdentityDocument = HydratedDocument<Identity>;

@Schema()
export class Identity {
  @Prop()
  country: string;

  @Prop()
  state: string;

  @Prop()
  lga: string;

  @Prop()
  placeOfBirth: string;
}

export const IdentitySchema = SchemaFactory.createForClass(Identity);
