import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios';

import { LeaveRequest, LeaveRequestSchema } from './schemas/leave-request.schema';
import { LeaveType, LeaveTypeSchema } from './schemas/leave-type.schema';

import { LeaveService } from './leave.service';
import { LeaveController } from './leave.controller';
import { UsersModule } from '../user/user.module';
import { LeavePolicy, LeavePolicySchema } from './schemas/leave-policy.schema';

@Module({
  imports: [
    HttpModule,
    UsersModule,
    MongooseModule.forFeature([
      { name: LeaveRequest.name, schema: LeaveRequestSchema },
      { name: LeaveType.name, schema: LeaveTypeSchema },
      { name: LeavePolicy.name, schema: LeavePolicySchema },
    ]),
  ],
  providers: [LeaveService],
  controllers: [LeaveController],
  exports: [LeaveService],
})
export class LeaveModule {}
