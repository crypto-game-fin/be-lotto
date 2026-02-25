import { Inject, Injectable } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';
import { getErrorMessage } from 'src/common/utils';

@Injectable()
export class CustomCronJobService {
  constructor(
    @Inject(SchedulerRegistry) private schedulerRegistry: SchedulerRegistry,
  ) {}

  public addCronJob(
    cronName: string,
    handleCron: () => Promise<void>,
    seconds: string = '*',
    minutes: string = '*',
    hours: string = '*',
    dayOfMonth: string = '*',
    months: string = '*',
    dayOfWeek: string = '*',
  ) {
    const cronFormula = `${seconds} ${minutes} ${hours} ${dayOfMonth} ${months} ${dayOfWeek}`;
    const tryCatchHandleCron = async () => {
      try {
        await handleCron();
      } catch (error) {
        console.error(`CronJob ${cronName} error: ${getErrorMessage(error)}`);
      }
    };
    const job = new CronJob(
      cronFormula,
      tryCatchHandleCron,
      null,
      false,
      'Asia/Ho_Chi_Minh',
    );
    this.schedulerRegistry.addCronJob(cronName, job);
    job.start();
  }
  public getCronJob(cronName: string) {
    return this.schedulerRegistry.getCronJob(cronName);
  }
  public deleteCronJob(cronName: string) {
    const cronJob = this.getCronJob(cronName);
    if (cronJob) cronJob.stop();
    this.schedulerRegistry.deleteCronJob(cronName);
  }

  public addInterval(
    name: string,
    milliseconds: number,
    handleInterval: () => Promise<void> | void,
  ) {
    const intervalId = setInterval(handleInterval, milliseconds);
    this.schedulerRegistry.addInterval(name, intervalId);
  }
  public getInterval(name: string): NodeJS.Timeout {
    return this.schedulerRegistry.getInterval(name);
  }
  public removeInterval(name: string) {
    const interval = this.getInterval(name);
    if (interval) clearInterval(interval);
    this.schedulerRegistry.deleteInterval(name);
  }

  public addTimeout(
    name: string,
    milliseconds: number,
    handleTimeout: () => Promise<void>,
  ) {
    const timeoutId = setTimeout(handleTimeout, milliseconds);
    this.schedulerRegistry.addTimeout(name, timeoutId);
  }
  public getTimeout(name: string): NodeJS.Timeout {
    return this.schedulerRegistry.getTimeout(name);
  }
  public removeTimeout(name: string) {
    const timeout = this.getTimeout(name);
    if (timeout) clearTimeout(timeout);
    this.schedulerRegistry.deleteTimeout(name);
  }
}
