import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { EHealthCheckOption } from '../constants/health-check-option';
import { HEALTH_OPTION_KEY } from '../constants/health-check-option-decorator';
import { HealthService } from 'src/global/health-check/health-check.service';

@Injectable()
export class HealthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private health: HealthService,
  ) {}

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const healthOptions =
      this.reflector.getAllAndMerge<EHealthCheckOption[]>(HEALTH_OPTION_KEY, [
        context.getClass(),
        context.getHandler(),
      ]) || [];

    if (!healthOptions || healthOptions?.length === 0) return true;

    const options = {
      database: false,
      redis: false,
      rabbitmq: false,
      credits: null,
      users: null,
    };

    for (const option of healthOptions) {
      switch (option) {
        case EHealthCheckOption.DATABASE:
          options.database = true;
          break;
        case EHealthCheckOption.REDIS:
          options.redis = true;
          break;
        case EHealthCheckOption.RABBITMQ:
          options.rabbitmq = true;
          break;
      }
      if (
        option === EHealthCheckOption.CREDITS ||
        option === EHealthCheckOption.CREDITS_DATABASE ||
        option === EHealthCheckOption.CREDITS_REDIS ||
        option === EHealthCheckOption.CREDITS_RABBITMQ
      ) {
        options.credits = options.credits || {
          database: false,
          redis: false,
          rabbitmq: false,
        };

        if (option === EHealthCheckOption.CREDITS_DATABASE) {
          options.credits.database = true;
        } else if (option === EHealthCheckOption.CREDITS_REDIS) {
          options.credits.redis = true;
        } else if (option === EHealthCheckOption.CREDITS_RABBITMQ) {
          options.credits.rabbitmq = true;
        }
      }
    }

    const canActive = await this.health.isHealthy(options);
    return canActive;
  }
}
