import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthController } from './health-check.controller';
import { HealthService } from './health-check.service';
import { RedisHealthIndicator } from './health-indicators/redis.hi';
import { RedisModule } from '../redis/redis.module';
import { RmqModule } from '../rmq/rmq.module';
import { RmqHealthIndicator } from './health-indicators/rmq.hi';
import { ConfigModule } from '@nestjs/config';
import { CustomHttpModule } from '../custom-http/custom-http.module';
import { CreditsHealthIndicator } from './health-indicators/credits.hi';

const indicators = [
  RedisHealthIndicator,
  RmqHealthIndicator,
  CreditsHealthIndicator,
];

@Module({
  imports: [
    TerminusModule,
    RedisModule,
    RmqModule,
    ConfigModule,
    CustomHttpModule,
  ],
  exports: [HealthService],
  controllers: [HealthController],
  providers: [HealthService, ...indicators],
})
export class HealthModule {}
