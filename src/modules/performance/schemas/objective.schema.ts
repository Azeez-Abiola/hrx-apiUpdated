import mongoose, { Document, HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { sumBy } from 'lodash';

import { OKR, OKRSchema } from './okr.schema';
import { Doc, DocSchema } from './doc.schema';
import { User } from '../../../modules/user/schemas/user.schema';

import { PerformanceWeightType } from '../../performance/enums/performance-weight-type.enum';
import { ObjectiveStatus } from '../../performance/enums/objective-status.enum';
import { OKRStatus } from '../../performance/enums/okr-status.enum';

@Schema({ toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class Objective extends Document {
  @Prop({ type: String, trim: true })
  name: string;

  @Prop({ type: String, required: true })
  description: string;

  @Prop({ type: Number, min: 1, required: true })
  weightValue: number;

  @Prop({
    type: String,
    required: true,
    default: PerformanceWeightType.Percentage,
    enum: Object.values(PerformanceWeightType),
  })
  weightType: PerformanceWeightType;

  @Prop({ type: Date, required: true })
  startDate: Date;

  @Prop({ type: Date, required: true })
  endDate: Date;

  @Prop({
    type: String,
    required: true,
    default: ObjectiveStatus.Opened,
    enum: Object.values(ObjectiveStatus),
  })
  status: ObjectiveStatus;

  @Prop({ type: mongoose.Schema.ObjectId, ref: 'User' })
  user: User;

  @Prop([OKRSchema])
  okrs: OKR[];

  @Prop([DocSchema])
  documents: Doc[];

  completionValue?: number;
  completionPercentage?: number;
}

export type ObjectiveDocumentOverride = {
  okrs: Types.DocumentArray<OKR>;
  documents: Types.DocumentArray<Doc>;
  user: Types.Subdocument<Types.ObjectId> & User;
};

export type ObjectiveDocument = HydratedDocument<Objective, ObjectiveDocumentOverride>;

export const ObjectiveSchema = SchemaFactory.createForClass(Objective);

ObjectiveSchema.virtual('completionValue').get(function (this: Objective) {
  if (!this.okrs || this.okrs.length === 0) {
    return 0;
  }

  const completedOKRS = this.okrs.filter((okr: OKR) => okr.status === OKRStatus.Completed);
  return sumBy(completedOKRS, 'weight');
});

ObjectiveSchema.virtual('completionPercentage').get(function (this: Objective) {
  if (!this.weightValue) {
    return 0;
  }

  const completionValue = this.completionValue || 0;
  const percentage = (completionValue / this.weightValue) * 100;

  return Math.round(percentage * 100) / 100;
});
