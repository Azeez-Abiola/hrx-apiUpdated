import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import mongoose, { Document, HydratedDocument, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { Address, AddressSchema } from './address.schema';
import { Department } from './department.schema';

import { Gender } from '../../../core/enums/gender.enum';
import { Religion } from '../../../core/enums/religion.enum';
import { Identity, IdentitySchema } from './identity.schema';
import { MedicalDetails, MedicalDetailsSchema } from './medical-details.schema';
import { FamilyDetails, FamilyDetailsSchema } from './family.schema';
import { BankDetails, BankDetailsSchema } from './bank.schema';
import { NotificationDetails } from './notification.schema';
import { UserRole } from '../../../core/enums/user-role.enum';
import { UserStatus } from '../../../core/enums/user-status.enum';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ type: String, trim: true })
  employeeId: string;

  @Prop({ type: String, required: true })
  firstName: string;

  @Prop()
  middleName?: string;

  @Prop({ type: String, required: true })
  lastName: string;

  @Prop({ type: String, required: true, default: UserRole.User, enum: [UserRole.Admin, UserRole.User] })
  role: UserRole;

  @Prop({ type: String, required: true, default: UserStatus.Active, enum: [UserStatus.Active, UserStatus.Exited, UserStatus.OnLeave] })
  userStatus: UserStatus;

  @Prop({ type: String, required: true, enum: [Gender.Male, Gender.Female] })
  gender: Gender;

  @Prop({ type: String, required: false, enum: [Religion.Christian, Religion.Muslim] })
  religion?: Religion;

  @Prop({ type: Date, required: true })
  dateOfBirth: Date;

  @Prop()
  designation?: string;

  @Prop({ type: String, required: true, unique: true })
  email: string;

  @Prop({ type: String, required: false })
  altEmail?: string;

  @Prop({ type: String, required: true, unique: true })
  phone: string;

  @Prop({ type: String, required: false })
  altPhone?: string;

  @Prop({ type: String, required: false })
  password?: string;

  @Prop({ default: false })
  isTwoFactorEnabled: boolean;

  @Prop()
  refreshToken?: string;

  @Prop({ type: Date, required: false })
  refreshTokenExpiryDate?: Date;

  @Prop({ default: true })
  isActive?: boolean;

  @Prop({ type: [String], default: [] })
  socialLinks: string[];

  @Prop(AddressSchema)
  address: Address;

  @Prop(IdentitySchema)
  identity: Identity;

  @Prop(MedicalDetailsSchema)
  medicalDetails?: MedicalDetails;

  @Prop({ type: FamilyDetailsSchema })
  familyDetails?: FamilyDetails;

  @Prop(BankDetailsSchema)
  bankDetails?: BankDetails;

  @Prop(NotificationDetails)
  notificationDetails?: NotificationDetails;

  @Prop({ type: mongoose.Schema.ObjectId, ref: 'Department' })
  department?: Department;

  @Prop({ type: mongoose.Schema.ObjectId, ref: 'User' })
  lineManager?: User;

  validatePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password!);
  }

  validateRefreshToken(refreshToken: string): Promise<boolean> {
    return bcrypt.compare(refreshToken, this.refreshToken!);
  }
}

export type UserDocumentOverride = {
  address: Types.Subdocument<Types.ObjectId> & Address;
  identity: Types.Subdocument<Types.ObjectId> & Identity;
  medicalDetails: Types.Subdocument<Types.ObjectId> & MedicalDetails;
  familyDetails: Types.Subdocument<Types.ObjectId> & FamilyDetails;
  bankDetails: Types.Subdocument<Types.ObjectId> & BankDetails;
  notificationDetails: Types.Subdocument<Types.ObjectId> & NotificationDetails;
};

export type UserDocument = HydratedDocument<User, UserDocumentOverride>;

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.methods.validatePassword = async function (this: UserDocument, password: string): Promise<boolean> {
  return bcrypt.compare(password, this.password!);
};

UserSchema.methods.validateRefreshToken = async function (this: UserDocument, refreshToken: string): Promise<boolean> {
  return bcrypt.compare(refreshToken, this.refreshToken!);
};
