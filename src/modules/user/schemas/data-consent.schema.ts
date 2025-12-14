import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class DataConsent extends Document {
  @Prop()
  name: string;

  @Prop()
  signatureUrl: string;

  @Prop()
  email: string;

  @Prop()
  phoneNumber: string;
}

export type DataConsentDocument = HydratedDocument<DataConsent>;

export const DataConsentSchema = SchemaFactory.createForClass(DataConsent);
