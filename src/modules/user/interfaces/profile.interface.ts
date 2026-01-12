import { CreateBankDetailsDto } from '../dtos/bank-details.dto';
import { CreateInsuranceDataDto } from '../dtos/insurance.dto';
import { EmergencyContactDto } from '../dtos/emergency-contact.dto';
import { UserBioDataDto } from '../dtos/user-biodata.dto';
import { UserDocument } from '../schemas/user.schema';

export interface ProfileBanking {
  currentUser: UserDocument;
  signature: Express.Multer.File;
  bankingInformation: CreateBankDetailsDto;
}

export interface ProfileCreation {
  images: ProfileImage;
  userBiodata: UserBioDataDto;
}

export interface ProfileEmergencyContact {
  currentUser: UserDocument;
  signature: Express.Multer.File;
  emergencyContact: EmergencyContactDto;
}

export interface ProfileImage {
  profilePicture: Express.Multer.File[];
  signature: Express.Multer.File[];
}

export interface ProfileInsurance {
  currentUser: UserDocument;
  signature: Express.Multer.File;
  insuranceData: CreateInsuranceDataDto;
}

export interface ProfileUpdate {
  images: ProfileImage;
  currentUser: UserDocument;
  userBiodata: UserBioDataDto;
}
