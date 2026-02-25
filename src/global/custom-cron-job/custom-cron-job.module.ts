import { Module } from '@nestjs/common';
import { CustomCronJobService } from './custom-cron-job.service';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [ScheduleModule.forRoot()],
  exports: [ScheduleModule, CustomCronJobService],
  providers: [CustomCronJobService],
})
export class CronJobModule {}
