import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

export type NextOfKinDocument = HydratedDocument<NextOfKin>;

@Schema()
export class NextOfKin extends Document {
  @Prop()
  name: string;

  @Prop()
  relationship: string;

  @Prop()
  phoneNumber: string;
}

export const NextOfKinSchema = SchemaFactory.createForClass(NextOfKin);
