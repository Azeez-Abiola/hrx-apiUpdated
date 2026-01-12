import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, Length, MinLength } from 'class-validator';

export class CreateBankDetailsDto {
  @ApiProperty({
    description: 'Name of the bank',
    example: 'First Bank of Nigeria',
  })
  @IsString()
  @IsNotEmpty()
  bankName: string;

  @ApiProperty({
    description: 'Bank account number (10 digits)',
    example: '1234567890',
    maxLength: 10,
  })
  @IsString()
  @Length(10, 10, { message: 'Account number must be exactly 10 digits' })
  accountNumber: string;

  @ApiProperty({
    description: 'Sort code of the bank (optional, min 7 characters)',
    example: '1234567',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(7)
  sortCode: string;

  @ApiProperty({
    description: 'Pension fund account name',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  pensionFundAccountName: string;

  @ApiProperty({
    description: 'Pension fund account number',
    example: 'PF123456789',
  })
  @IsString()
  @IsNotEmpty()
  pensionFundAccountNumber: string;

  @ApiProperty({
    description: 'National Housing Fund account name',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  nhfAccountName: string;

  @ApiProperty({
    description: 'National Housing Fund account number',
    example: 'NHF987654321',
  })
  @IsString()
  @IsNotEmpty()
  nhfAccountNumber: string;

  @ApiProperty({
    description: 'Payee name',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  payeeName: string;

  @ApiProperty({
    description: 'Payee tax number',
    example: 'TIN123456789',
  })
  @IsString()
  @IsNotEmpty()
  payeeTaxNumber: string;

  @ApiProperty({
    description: 'Payee tax state',
    example: 'Lagos',
  })
  @IsString()
  @IsNotEmpty()
  payeeTaxState: string;
}
