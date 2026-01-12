import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import mongoose, { HydratedDocument, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { Gender } from '../enums/gender.enum';
import { Religion } from '../enums/religion.enum';
import { UserRole } from '../enums/user-role.enum';
import { UserStatus } from '../enums/user-status.enum';

import { Address, AddressSchema } from './address.schema';
import { BankDetails, BankDetailsSchema } from './bank.schema';
import { DataConsent, DataConsentSchema } from './data-consent.schema';
import { Department } from '../../department/department.schema';
import { Declaration, DeclarationSchema } from './declaration.schema';
import { EmergencyContact, EmergencyContactSchema } from './emergency-contact.schema';
import { FamilyDetails, FamilyDetailsSchema } from './family.schema';
import { Identity, IdentitySchema } from './identity.schema';
import { JobApplicant, JobApplicantSchema } from '../../../modules/ats/schema/job-applicant.schema';
import { MedicalDetails, MedicalDetailsSchema } from './medical-details.schema';
import { MedicalConsent, MedicalConsentSchema } from './medical-consent.schema';
import { NotificationDetails, NotificationDetailsSchema } from './notification.schema';
import { InsuranceData, InsuranceDataSchema } from './insurance-data.schema';

@Schema({ timestamps: true })
export class User {
  @Prop({ type: String, trim: true })
  employeeId: string;

  @Prop({ type: String, required: true })
  profilePhotoUrl: string;

  @Prop({ type: String, required: false })
  signatureUrl?: string;

  @Prop({ type: String, required: true })
  firstName: string;

  @Prop()
  middleName?: string;

  @Prop({ type: String, required: true })
  lastName: string;

  @Prop({ type: String, required: true, default: UserRole.User, enum: Object.values(UserRole) })
  role: UserRole;

  @Prop({ type: String, required: true, default: UserStatus.Active, enum: Object.values(UserStatus) })
  userStatus: UserStatus;

  @Prop({ type: String, required: true, enum: Object.values(Gender) })
  gender: Gender;

  @Prop({ type: String, required: false, enum: Object.values(Religion) })
  religion?: Religion;

  @Prop({ type: Date, required: true })
  dateOfBirth: Date;

  @Prop()
  designation?: string;

  @Prop({ type: String, required: true, unique: true })
  email: string;

  @Prop({ type: String, required: true, unique: true })
  phone: string;

  @Prop({ type: String, required: false })
  password?: string;

  @Prop({ type: String })
  otp?: string;

  @Prop({ type: Date })
  otpExpiryDate?: Date;

  @Prop({ default: false })
  isTwoFactorEnabled: boolean;

  @Prop()
  refreshToken?: string;

  @Prop({ type: Date, required: false })
  refreshTokenExpiryDate?: Date;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: [String], default: [] })
  socialLinks: string[];

  @Prop({ type: JobApplicantSchema })
  applicant?: JobApplicant;

  @Prop(AddressSchema)
  address: Address;

  @Prop(IdentitySchema)
  identity: Identity;

  @Prop({ type: MedicalDetailsSchema })
  medicalDetails?: MedicalDetails;

  @Prop({ type: FamilyDetailsSchema })
  familyDetails?: FamilyDetails;

  @Prop(BankDetailsSchema)
  bankDetails?: BankDetails;

  @Prop({ type: NotificationDetailsSchema })
  notificationDetails?: NotificationDetails;

  @Prop(EmergencyContactSchema)
  emergencyContact?: EmergencyContact;

  @Prop(DataConsentSchema)
  dataConsent?: DataConsent;

  @Prop(MedicalConsentSchema)
  medicalConsent?: MedicalConsent;

  @Prop({ type: DeclarationSchema })
  declaration?: Declaration;

  @Prop({ type: InsuranceDataSchema })
  insuranceData?: InsuranceData;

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
  address: Types.Subdocument & Address;
  bankDetails: Types.Subdocument & BankDetails;
  dataConsent: Types.Subdocument & DataConsent;
  declaration: Types.Subdocument & Declaration;
  emergencyContact: Types.Subdocument & EmergencyContact;
  familyDetails: Types.Subdocument & FamilyDetails;
  identity: Types.Subdocument & Identity;
  insuranceData: Types.Subdocument & InsuranceData;
  medicalConsent: Types.Subdocument & MedicalConsent;
  medicalDetails: Types.Subdocument & MedicalDetails;
  notificationDetails: Types.Subdocument & NotificationDetails;
};

export type WithId<T> = T & { _id: Types.ObjectId };

export type UserDocument = HydratedDocument<WithId<User>, UserDocumentOverride>;

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.methods.validatePassword = async function (this: UserDocument, password: string): Promise<boolean> {
  return bcrypt.compare(password, this.password!);
};

UserSchema.methods.validateRefreshToken = async function (this: UserDocument, refreshToken: string): Promise<boolean> {
  return bcrypt.compare(refreshToken, this.refreshToken!);
};
