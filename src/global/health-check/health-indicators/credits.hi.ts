import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HealthIndicator, HealthIndicatorResult } from '@nestjs/terminus';
import { CustomHttpService } from 'src/global/custom-http/custom-http.service';

type Urls = {
  hostname: string;
  path: string;
  port: number;
};

@Injectable()
export class CreditsHealthIndicator extends HealthIndicator {
  private url: Urls;
  constructor(
    private readonly configService: ConfigService,
    private readonly customHttpService: CustomHttpService,
  ) {
    super();
    this.url = {
      hostname: this.configService.get<string>('dependencies.credits.hostname'),
      path: this.configService.get<string>('dependencies.credits.path'),
      port: this.configService.get<number>('dependencies.credits.port'),
    };
  }

  async pingCheck(
    database: boolean,
    rmq: boolean,
    redis: boolean,
  ): Promise<HealthIndicatorResult> {
    const url =
      this.url.hostname === 'localhost'
        ? `http://${this.url.hostname}:${this.url.port}/health/is-healthy`
        : `https://${this.url.hostname}/${this.url.path}/health/is-healthy`;
    try {
      const response =
        await this.customHttpService.retreiveDataFromApi<boolean>('GET', url, {
          database: database ? 1 : 0,
          rmq: rmq ? 1 : 0,
          redis: redis ? 1 : 0,
        });
      return this.getStatus('credits', response);
    } catch (error) {
      console.error(error);
      return this.getStatus('credits', false, { message: error.message });
    }
  }
}
