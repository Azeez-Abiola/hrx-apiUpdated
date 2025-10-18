import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Objective, ObjectiveSchema } from './schemas/objective.schema';
import { UsersModule } from '../user/user.module';
import { PerformanceController } from './performance.controller';
import { PerformanceService } from './performance.service';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';

@Module({
  imports: [UsersModule, CloudinaryModule, MongooseModule.forFeature([{ name: Objective.name, schema: ObjectiveSchema }])],
  controllers: [PerformanceController],
  providers: [PerformanceService],
  exports: [PerformanceService],
})
export class PerformanceModule {}
