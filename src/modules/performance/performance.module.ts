import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { PerformanceController } from './performance.controller';
import { PerformanceService } from './performance.service';

import { UsersModule } from '../user/user.module';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';

import { Objective, ObjectiveSchema } from './schemas/objective.schema';
import { OKR, OKRSchema } from './schemas/okr.schema';

@Module({
  imports: [
    UsersModule,
    CloudinaryModule,
    MongooseModule.forFeature([{ name: Objective.name, schema: ObjectiveSchema }]),
    MongooseModule.forFeature([{ name: OKR.name, schema: OKRSchema }]),
  ],
  controllers: [PerformanceController],
  providers: [PerformanceService],
  exports: [PerformanceService],
})
export class PerformanceModule {}
