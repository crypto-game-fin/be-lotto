import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { RedisBase } from './redis-base';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RedisService extends RedisBase implements OnModuleInit {
  constructor(@Inject(ConfigService) protected configService: ConfigService) {
    super(configService);
  }
  async onModuleInit(): Promise<void> {
    await this.init();
  }
}
