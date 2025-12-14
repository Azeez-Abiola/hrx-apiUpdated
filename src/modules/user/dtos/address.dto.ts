import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class AddressDto {
  @ApiProperty({
    example: '123 Main St',
    description: 'Street name and house number of the address',
  })
  @IsString()
  street: string;

  @ApiProperty({
    example: 'Ikeja',
    description: 'City of the address',
  })
  @IsString()
  city: string;

  @ApiProperty({
    example: 'Lagos',
    description: 'State or region of the address',
  })
  @IsString()
  state: string;
}
