import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios';

import { SessionHistory, SessionHistorySchema } from './session.schema';
import { SessionHistoryService } from './session.service';

@Module({
  imports: [HttpModule, MongooseModule.forFeature([{ name: SessionHistory.name, schema: SessionHistorySchema }])],
  controllers: [],
  providers: [SessionHistoryService],
  exports: [SessionHistoryService],
})
export class SessionHistoryModule {}
