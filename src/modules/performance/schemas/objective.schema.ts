import mongoose, { Document, HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { sumBy } from 'lodash';

import { OKR, OKRSchema } from './okr.schema';
import { Doc, DocSchema } from './doc.schema';
import { PerformanceWeightType } from '../../../core/enums/performance-weight-type.enum';
import { ObjectiveStatus } from '../../../core/enums/objective-status.enum';
import { User } from '../../../modules/user/schemas/user.schema';
import { OKRStatus } from '../../../core/enums/okr-status.enum';

@Schema()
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
    enum: [PerformanceWeightType.Percentage, PerformanceWeightType.Boolean, PerformanceWeightType.Scale],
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
    enum: [ObjectiveStatus.Opened, ObjectiveStatus.Closed, ObjectiveStatus.Breach],
  })
  status: ObjectiveStatus;

  @Prop({ type: mongoose.Schema.ObjectId, ref: 'User' })
  user: User;

  @Prop([OKRSchema])
  okrs: OKR[];

  @Prop([DocSchema])
  documents: Doc[];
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

ObjectiveSchema.set('toJSON', { virtuals: true });
ObjectiveSchema.set('toObject', { virtuals: true });
