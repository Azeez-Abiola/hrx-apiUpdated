import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class DataConsent extends Document {
  @Prop()
  signatureUrl: string;

  @Prop({ default: Date.now })
  consentDate: Date;
}

export type DataConsentDocument = HydratedDocument<DataConsent>;

export const DataConsentSchema = SchemaFactory.createForClass(DataConsent);
