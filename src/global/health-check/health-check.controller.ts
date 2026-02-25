import { Controller, Get, ParseIntPipe, Query } from '@nestjs/common';
import { HealthService } from './health-check.service';

function parseNumbToBool(numb: number) {
  return numb > 0 ? true : false;
}

@Controller('health')
export class HealthController {
  constructor(private health: HealthService) {}

  @Get()
  async check(
    @Query('database', new ParseIntPipe({ optional: true })) database?: number,
    @Query('redis', new ParseIntPipe({ optional: true })) reids?: number,
    @Query('rmq', new ParseIntPipe({ optional: true })) rmq?: number,
    @Query('credits', new ParseIntPipe({ optional: true })) credits?: number,
  ) {
    const options = {
      database: parseNumbToBool(database),
      redis: parseNumbToBool(reids),
      rabbitmq: parseNumbToBool(rmq),
      credits: parseNumbToBool(credits)
        ? {
            database: false,
            redis: false,
            rabbitmq: false,
          }
        : null,
    };
    const results = await this.health.check(options);
    return results;
  }

  @Get('is-healthy')
  async isHealthy(
    @Query('database', new ParseIntPipe({ optional: true })) database?: number,
    @Query('redis', new ParseIntPipe({ optional: true })) reids?: number,
    @Query('rmq', new ParseIntPipe({ optional: true })) rmq?: number,
    @Query('credits', new ParseIntPipe({ optional: true })) credits?: number,
  ) {
    const options = {
      database: parseNumbToBool(database),
      redis: parseNumbToBool(reids),
      rabbitmq: parseNumbToBool(rmq),
      credits: parseNumbToBool(credits)
        ? {
            database: false,
            redis: false,
            rabbitmq: false,
          }
        : null,
    };
    return await this.health.isHealthy(options);
  }
}
