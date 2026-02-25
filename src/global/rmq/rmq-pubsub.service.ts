import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as client from 'amqplib';
import { ConsumeMessage } from 'amqplib';
import { Connection, Channel } from 'amqplib';
import { THandleRmqMsgPubSub, TPubSubDestination } from './types';
import { dataToBuffer, getErrorMessage } from 'src/common/utils';

@Injectable()
export class RmqPubSubService implements OnModuleInit {
  private connection: Connection;
  private channel: Channel;
  private rmqUrl: string;
  private destinationMap: Map<TPubSubDestination, THandleRmqMsgPubSub> =
    new Map();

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
      if (testChannel) await testChannel.close();
      if (testConnection) await testConnection.close();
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
        console.log(`RmqPubSubService The connection to RabbitMQ is closed`);
      });
      this.connection.on('error', async (err) => {
        console.error(
          `RmqPubSubService Error on RabbitMQ connection: ${getErrorMessage(err)}`,
        );
      });

      this.channel = await this.connection.createChannel();

      this.channel.on('close', () => {
        console.log(`RmqPubSubService The channel to RabbitMQ is closed`);
      });

      this.channel.on('error', async (err) => {
        console.error(
          'RmqPubSubService Error on RabbitMQ channel: ',
          err.message,
        );
      });
    } catch (error) {
      console.error(
        `RmqPubSubService.connect attemp connect cause Error: ${getErrorMessage(error)}`,
      );
    }
  }

  private async reConnect() {
    if (!(await this.isRmqAvailable()))
      return console.error(
        `RmqPubSubService.reConnect failed rmq server not available | date: ${new Date()}`,
      );

    await this.connect();

    console.log(`RmqPubSubService.reConnect success | date: ${new Date()}`);
    if (this.destinationMap.size > 0)
      for (const [des, handleMsg] of this.destinationMap) {
        await this.consume(des, handleMsg);
        console.log(
          `RmqPubSubService.reConnect reConsume ${des.exchange}-${des.routerKey}`,
        );
      }
  }

  async publish<TMsgToSend>(
    destination: TPubSubDestination,
    msg: TMsgToSend,
  ): Promise<boolean> {
    try {
      const publishOptions = {
        mandatory: true,
        persistent: true,
      };

      await this.channel.assertExchange(destination.exchange, 'topic', {
        durable: true,
      });

      return this.channel.publish(
        destination.exchange,
        destination.routerKey,
        dataToBuffer(msg),
        publishOptions,
      );
    } catch (error) {
      console.error(
        `RmqPubSubService.publish on ${destination.exchange}.${destination.routerKey} cause error: ${getErrorMessage(error)}`,
      );
      return false;
    }
  }

  async consume(
    destination: TPubSubDestination,
    handleEvent: THandleRmqMsgPubSub,
  ) {
    this.destinationMap.set(destination, handleEvent);
    try {
      await this.channel.assertExchange(destination.exchange, 'topic', {
        durable: true,
      });

      const randomQueeu = await this.channel.assertQueue('', {
        exclusive: true,
      });
      await this.channel.bindQueue(
        randomQueeu.queue,
        destination.exchange,
        destination.routerKey,
      );
      await this.channel.prefetch(1);
      await this.channel.consume(
        randomQueeu.queue,
        async (msg: ConsumeMessage) => {
          try {
            await handleEvent(msg);
            this.channel.ack(msg);
          } catch (error) {
            console.error(
              `RmqPubSubService.consume.consume cause error: ${getErrorMessage(error)}`,
            );
            this.channel.ack(msg);
          }
        },
        {
          noAck: false,
        },
      );
    } catch (error) {
      console.error(
        `RmqPubSubService.consume on ${destination.exchange}.${destination.routerKey} cause error: ${getErrorMessage(error)}`,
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
