import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsNotEmpty, IsPhoneNumber, IsString, ValidateIf } from 'class-validator';

export class EmergencyContactDto {
  @ApiProperty({
    description: 'Full name of the emergency contact',
    example: 'Jane Doe',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Relationship to the applicant',
    example: 'Mother',
  })
  @IsString()
  @IsNotEmpty()
  relationship: string;

  @ApiProperty({
    description: 'Primary phone number of the emergency contact',
    example: '+2348012345678',
  })
  @IsPhoneNumber('NG', { message: 'Invalid Nigerian phone number' })
  primaryPhoneNumber: string;

  @ApiProperty({
    example: '2348012345678',
    description: 'Secondary phone number of the emergency contact',
  })
  @IsPhoneNumber('NG', { message: 'Invalid Nigerian phone number' })
  secondaryPhoneNumber?: string;

  @ApiProperty({
    description: 'Email address of the emergency contact',
    example: 'jane.doe@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'Blood group of the applicant',
    example: 'O+',
  })
  @IsString()
  @IsNotEmpty()
  bloodGroup: string;

  @ApiProperty({
    description: 'Any known allergies (comma-separated or description)',
    example: 'Peanuts, Dust',
  })
  @IsString()
  @IsNotEmpty()
  allergies: string;

  @ApiProperty({
    description: 'Indicates if the applicant has a disability requiring accommodation',
    example: true,
  })
  @IsBoolean()
  hasDisabilityRequiringAccommodation: boolean;

  @ApiProperty({
    description: 'Details of the disability if applicable',
    example: 'Requires wheelchair access',
    required: false,
  })
  @ValidateIf((o: EmergencyContactDto) => o.hasDisabilityRequiringAccommodation)
  @IsString()
  @IsNotEmpty()
  disabilityDetails?: string;

  @ApiProperty({
    description: 'Indicates if the applicant has special needs considerations',
    example: false,
  })
  @IsBoolean()
  hasSpecialNeedsConsiderations: boolean;

  @ApiProperty({
    description: 'Details of special needs considerations if applicable',
    example: 'Dietary restrictions: vegetarian',
    required: false,
  })
  @ValidateIf((o: EmergencyContactDto) => o.hasSpecialNeedsConsiderations)
  @IsString()
  @IsNotEmpty()
  specialNeedsConsiderationDetails?: string;
}
