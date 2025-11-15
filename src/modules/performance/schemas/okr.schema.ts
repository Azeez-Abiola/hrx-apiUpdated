import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

import { OKRStatus } from '../../performance/enums/okr-status.enum';

export type OKRDocument = HydratedDocument<OKR>;

@Schema()
export class OKR {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  weight: number;

  @Prop({ type: String, required: true, default: OKRStatus.Pending, enum: [OKRStatus.Pending, OKRStatus.Ongoing, OKRStatus.Completed] })
  status: OKRStatus;

  @Prop()
  comments?: string;
}

export const OKRSchema = SchemaFactory.createForClass(OKR);
