import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument, Types } from 'mongoose';
import { Referee, RefereeSchema } from './referee.schema';

@Schema()
export class Declaration extends Document {
  @Prop()
  disability?: string;

  @Prop()
  heightInMetres: number;

  @Prop()
  weightInKilograms: number;

  @Prop()
  isConflicted: boolean;

  @Prop()
  conflictDetails?: string;

  @Prop()
  relationshipWithConflictedEntity?: string;

  @Prop()
  convictionDetails?: string;

  @Prop([{ type: RefereeSchema, min: 2 }])
  referees: Referee[];
}

export type DeclarationDocumentOverride = {
  referees: Types.DocumentArray<Referee>;
};

export type DeclarationDocument = HydratedDocument<Declaration, DeclarationDocumentOverride>;

export const DeclarationSchema = SchemaFactory.createForClass(Declaration);
