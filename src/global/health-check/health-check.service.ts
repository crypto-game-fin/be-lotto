import { Inject, Injectable } from '@nestjs/common';
import {
  HealthCheckService,
  HealthCheck,
  TypeOrmHealthIndicator,
  HealthIndicatorFunction,
} from '@nestjs/terminus';
import { RedisHealthIndicator } from './health-indicators/redis.hi';
import { RmqHealthIndicator } from './health-indicators/rmq.hi';
import { CreditsHealthIndicator } from './health-indicators/credits.hi';

export type HealthCheckOptions = {
  database?: boolean;
  redis?: boolean;
  rabbitmq?: boolean;
  credits?: { database?: boolean; redis?: boolean; rabbitmq?: boolean };
};

@Injectable()
export class HealthService {
  constructor(
    @Inject(HealthCheckService) private healthCheckService: HealthCheckService,
    @Inject(TypeOrmHealthIndicator)
    private typeOrmHealthIndicator: TypeOrmHealthIndicator,
    @Inject(RedisHealthIndicator)
    private redisHealthIndicator: RedisHealthIndicator,
    @Inject(RmqHealthIndicator) private rmqHealthIndicator: RmqHealthIndicator,
    @Inject(CreditsHealthIndicator)
    private creditsHealthIndicator: CreditsHealthIndicator,
  ) {}

  @HealthCheck()
  async check(options: HealthCheckOptions) {
    const { database, redis, rabbitmq, credits } = options;
    const healthIndicators: HealthIndicatorFunction[] = [];
    if (database) {
      healthIndicators.push(async () =>
        this.typeOrmHealthIndicator.pingCheck('database'),
      );
    }
    if (redis) {
      healthIndicators.push(async () => this.redisHealthIndicator.pingCheck());
    }
    if (rabbitmq) {
      healthIndicators.push(async () => this.rmqHealthIndicator.pingCheck());
    }

    if (credits) {
      const { database, redis, rabbitmq } = credits;
      healthIndicators.push(async () =>
        this.creditsHealthIndicator.pingCheck(database, redis, rabbitmq),
      );
    }

    const results = await this.healthCheckService.check(healthIndicators);
    const allServicesUp = Object.values(results.details).every(
      (service: any) => service.status === 'up',
    );

    return {
      ...results,
      status: allServicesUp ? 'ok' : 'error',
    };
  }

  async isHealthy(options: HealthCheckOptions) {
    const results = await this.check(options);

    return results.status === 'ok';
  }
}
