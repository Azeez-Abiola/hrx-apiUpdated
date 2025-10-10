import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class NotificationChannelDto {
  @IsBoolean()
  @ApiProperty({ type: Boolean, description: 'Allow email notifications' })
  email: boolean;

  @IsBoolean()
  @ApiProperty({ type: Boolean, description: 'Allow in-app notifications' })
  inApp: boolean;
}
