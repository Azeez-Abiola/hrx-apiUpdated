import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

@Schema()
export class BankDetails extends Document {
  @Prop()
  bankName: string;

  @Prop({ length: 10 })
  accountNumber: string;

  @Prop()
  accountName: string;

  @Prop({ length: 11 })
  bvn: string;

  @Prop({ required: false, minLength: 7 })
  swiftCode?: string;

  @Prop({ required: false, minLength: 7 })
  sortCode?: string;

  @Prop()
  pfs: string;

  @Prop()
  rsa: string;
}

export type BankDetailsDocument = HydratedDocument<BankDetails>;

export const BankDetailsSchema = SchemaFactory.createForClass(BankDetails);
