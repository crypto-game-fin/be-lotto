import { SetMetadata } from '@nestjs/common';
import { EHealthCheckOption } from './health-check-option';

export const HEALTH_OPTION_KEY = 'health_option';
export const HealthOption = (...option: EHealthCheckOption[]) =>
  SetMetadata(HEALTH_OPTION_KEY, option);
