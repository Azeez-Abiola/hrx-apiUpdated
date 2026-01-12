import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

@Schema()
export class BankDetails extends Document {
  @Prop()
  bankName: string;

  @Prop({ length: 10 })
  accountNumber: string;

  @Prop({ required: false, minLength: 7 })
  sortCode?: string;

  @Prop()
  pensionFundAccountName: string;

  @Prop()
  pensionFundAccountNumber: string;

  @Prop()
  nhfAccountName: string;

  @Prop()
  nhfAccountNumber: string;

  @Prop()
  payeeName: string;

  @Prop()
  payeeTaxNumber: string;

  @Prop()
  payeeTaxState: string;

  @Prop()
  signatureUrl: string;
}

export type BankDetailsDocument = HydratedDocument<BankDetails>;

export const BankDetailsSchema = SchemaFactory.createForClass(BankDetails);
