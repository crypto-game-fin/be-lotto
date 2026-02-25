// only handle message communicate not handle cqrs sagas task
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Connection, Channel, ConsumeMessage } from 'amqplib';
import * as client from 'amqplib';
import { THandleRmqWorkQueueMsg, TWorkQDestination } from './types';
import { dataToBuffer, getErrorMessage } from 'src/common/utils';
@Injectable()
export class RmqWorkQService implements OnModuleInit {
  private connection: Connection;
  private channel: Channel;
  private rmqUrl: string;
  private queueMap: Map<TWorkQDestination, THandleRmqWorkQueueMsg> = new Map();

  constructor(@Inject(ConfigService) private configService: ConfigService) {
    const rmqUserName = this.configService.get<string>('rmq.user');
    const rmqPassword = this.configService.get<string>('rmq.password');
    const rmqHost = this.configService.get<string>('rmq.host');
    const rmqPort = this.configService.get<number>('rmq.port').toString();
    this.rmqUrl = `amqp://${rmqUserName}:${rmqPassword}@${rmqHost}:${rmqPort}`;
  }
  private async isRmqAvailable(): Promise<boolean> {
    try {
      const testConnection = await client.connect(this.rmqUrl);
      const testChannel = await testConnection.createChannel();
      await testChannel.close();
      await testConnection.close();
      return true;
    } catch (error) {
      return false;
    }
  } //check rmq url is available by create connection and channel then close it

  private async isConnectionAlive(): Promise<boolean> {
    if (!this.connection || !this.channel) return false;
    let tempChannel: any;
    try {
      tempChannel = await this.connection.createChannel();
      await tempChannel.close();
      return true;
    } catch (error) {
      if (tempChannel) await tempChannel.close();
      return false;
    }
  } //check if current connection and channel is alive by create new channel and close it

  private async connect() {
    try {
      this.connection = await client.connect(this.rmqUrl);
      this.connection.on('close', () => {
        console.log(`RmqWorkQService The connection to RabbitMQ is closed`);
      });
      this.connection.on('error', async (err) => {
        console.error(
          `RmqWorkQService Error on RabbitMQ connection: ${getErrorMessage(err)}`,
        );
      });

      this.channel = await this.connection.createChannel();

      this.channel.on('close', () => {
        console.log(`RmqWorkQService The channel to RabbitMQ is closed`);
      });

      this.channel.on('error', async (err) => {
        console.error(
          'RmqWorkQService Error on RabbitMQ channel: ',
          err.message,
        );
      });
    } catch (error) {
      console.error(
        `RmqWorkQService.connect attemp connect cause Error: ${getErrorMessage(error)}`,
      );
    }
  }

  private async reConnect() {
    if (!(await this.isRmqAvailable()))
      return console.error(
        `RmqWorkQService.reConnect failed rmq server not available | date: ${new Date()}`,
      );

    await this.connect();

    console.log(`RmqWorkQService.reConnect success | date: ${new Date()}`);
    if (this.queueMap.size > 0)
      for (const [queue, handleMsg] of this.queueMap) {
        await this.subScribeMessage(queue, handleMsg);
        console.log(`RmqWorkQService.reConnect resubscribe ${queue}`);
      }
  }

  async sendMessage(
    msgToSend: unknown,
    toQueue: TWorkQDestination,
  ): Promise<boolean> {
    try {
      const queueToSend = await this.channel.assertQueue(toQueue, {
        durable: false,
      });

      return this.channel.sendToQueue(
        queueToSend.queue,
        dataToBuffer(msgToSend),
        {
          persistent: true,
          expiration: this.configService.get<number>('rmq.expiration') * 1000,
        },
      );
    } catch (error) {
      console.error(
        `RmqWorkQService.sendMessage on ${toQueue} cause error: ${getErrorMessage(error)}`,
      );
      return false;
    }
  }

  async subScribeMessage(
    fromQueue: TWorkQDestination,
    handleMsg: THandleRmqWorkQueueMsg,
  ) {
    this.queueMap.set(fromQueue, handleMsg);
    try {
      const q = await this.channel.assertQueue(fromQueue, {
        durable: false,
      });
      await this.channel.prefetch(1);

      await this.channel.consume(
        q.queue,
        async (msg: ConsumeMessage) => {
          try {
            await handleMsg(msg);
          } catch (error) {
            console.error(
              `RmqWorkQService.subScribeMessage.consume cause error: ${getErrorMessage(error)}`,
            );
          } finally {
            this.channel.ack(msg);
          }
        },
        {
          noAck: false,
        },
      );
    } catch (error) {
      console.error(
        `RmqWorkQService.subScribeMessage on ${fromQueue} cause error: ${getErrorMessage(error)}`,
      );
    }
  }

  async onModuleInit() {
    await this.connect();

    setInterval(
      async () => {
        if (await this.isConnectionAlive()) return;
        else await this.reConnect();
      },
      1000 * 60 * this.configService.get<number>('rmq.maintainPeriodInMin'),
    );
  }
}
