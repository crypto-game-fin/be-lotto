import { Module } from '@nestjs/common';
import { RmqPubSubService } from './rmq-pubsub.service';
import { RmqRpcService } from './rmq-rpc.service';
import { RmqWorkQService } from './rmq-work-queue.service';

@Module({
  exports: [RmqPubSubService, RmqRpcService, RmqWorkQService],
  providers: [RmqPubSubService, RmqRpcService, RmqWorkQService],
})
export class RmqModule {}
