import { Injectable } from '@nestjs/common';
import { HealthIndicator, HealthIndicatorResult } from '@nestjs/terminus';
import { RedisService } from 'src/global/redis/redis.service';

@Injectable()
export class RedisHealthIndicator extends HealthIndicator {
  constructor(private readonly redisService: RedisService) {
    super();
  }

  async pingCheck(): Promise<HealthIndicatorResult> {
    try {
      return this.getStatus('redis', this.redisService?.isAvailable);
    } catch (error) {
      return this.getStatus('redis', false, { message: error.message });
    }
  }
}
