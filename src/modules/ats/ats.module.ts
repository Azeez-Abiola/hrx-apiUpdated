import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { JobOpening, JobOpeningSchema } from './schema/job-opening.schema';
import { JobApplicant, JobApplicantSchema } from './schema/job-applicant.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: JobOpening.name, schema: JobOpeningSchema },
      { name: JobApplicant.name, schema: JobApplicantSchema },
    ]),
  ],
  providers: [],
  controllers: [],
  exports: [],
})
export class LeaveModule {}
