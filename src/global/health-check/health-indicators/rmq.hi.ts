import { Inject, Injectable } from '@nestjs/common';
import { HealthIndicator, HealthIndicatorResult } from '@nestjs/terminus';
import { RmqRpcService } from 'src/global/rmq/rmq-rpc.service';

@Injectable()
export class RmqHealthIndicator extends HealthIndicator {
  constructor(@Inject(RmqRpcService) private rmqService: RmqRpcService) {
    super();
  }

  async pingCheck(): Promise<HealthIndicatorResult> {
    try {
      const isRmqAvailable = await this.rmqService.isRmqAvailable();
      const isConnectionAlive = await this.rmqService.isConnectionAlive();
      return this.getStatus('rmq', isRmqAvailable && isConnectionAlive);
    } catch (error) {
      return this.getStatus('rmq', false, { message: error.message });
    }
  }
}
