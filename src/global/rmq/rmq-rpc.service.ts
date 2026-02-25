// only handle message communicate not handle cqrs sagas task
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Connection, Channel, ConsumeMessage } from 'amqplib';
import * as client from 'amqplib';
import {
  THandleRmqMsgRespRpc,
  THandleRmqMsgRpc,
  TRmqRpcResponse,
  TRPCDestination,
} from './types';
import { generateUuid } from './utils';
import { dataToBuffer, getErrorMessage } from 'src/common/utils';
@Injectable()
export class RmqRpcService implements OnModuleInit {
  private connection: Connection;
  private channel: Channel;
  private rmqUrl: string;
  private queueMap: Map<TRPCDestination, THandleRmqMsgRpc<any>> = new Map();

  constructor(@Inject(ConfigService) private configService: ConfigService) {
    const rmqUserName = this.configService.get<string>('rmq.user');
    const rmqPassword = this.configService.get<string>('rmq.password');
    const rmqHost = this.configService.get<string>('rmq.host');
    const rmqPort = this.configService.get<number>('rmq.port').toString();
    this.rmqUrl = `amqp://${rmqUserName}:${rmqPassword}@${rmqHost}:${rmqPort}`;
  }

  async isRmqAvailable(): Promise<boolean> {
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

  async isConnectionAlive(): Promise<boolean> {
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
        console.log(`RmqRpcService The connection to RabbitMQ is closed`);
      });
      this.connection.on('error', async (err) => {
        console.error(
          `RmqRpcService Error on RabbitMQ connection: ${getErrorMessage(err)}`,
        );
      });

      this.channel = await this.connection.createChannel();

      this.channel.on('close', () => {
        console.log(`RmqRpcService The channel to RabbitMQ is closed`);
      });

      this.channel.on('error', async (err) => {
        console.error('RmqRpcService Error on RabbitMQ channel: ', err.message);
      });
    } catch (error) {
      console.error(
        `RmqRpcService.connect attemp connect cause Error: ${getErrorMessage(error)}`,
      );
    }
  }

  private async reConnect() {
    if (!(await this.isRmqAvailable()))
      return console.error(
        `RmqRpcService.reConnect failed rmq server not available | date: ${new Date()}`,
      );

    await this.connect();

    console.log(`RmqRpcService.reConnect success | date: ${new Date()}`);
    if (this.queueMap.size > 0)
      for (const [queue, handleMsg] of this.queueMap) {
        await this.subScribeMessage(queue, handleMsg);
        console.log(`RmqRpcService.reConnect resubscribe ${queue}`);
      }
  }

  async sendMessage<TDataToResponse>(
    msgToSend: unknown,
    toQueue: TRPCDestination,
    handleMsgResp: THandleRmqMsgRespRpc<TDataToResponse>,
    timeOutSecs?: number,
  ): Promise<TDataToResponse> {
    try {
      const queueToSend = await this.channel.assertQueue(toQueue, {
        durable: false,
      });
      const replyQueue = await this.channel.assertQueue('', {
        exclusive: true,
        durable: false,
      });
      const correlationId = generateUuid();
      return new Promise((resolve, reject) => {
        try {
          const timeout = setTimeout(
            () => {
              reject(
                `sendMessage to ${toQueue} no response, message expiration`,
              );
            },
            timeOutSecs
              ? timeOutSecs * 1000
              : this.configService.get<number>('rmq.expiration') * 1000 * 1.05,
          );
          this.channel.consume(
            replyQueue.queue,
            async (msg: ConsumeMessage) => {
              if (msg.properties.correlationId == correlationId) {
                clearTimeout(timeout); // Clear timeout if response is received
                try {
                  const result: TDataToResponse = await handleMsgResp(msg);
                  this.channel.ack(msg);
                  if (result) return resolve(result);
                  else return resolve(null);
                } catch (error) {
                  this.channel.ack(msg);
                  return reject(
                    `RmqRpcService.sendmessage cause error: ${getErrorMessage(error)}`,
                  );
                }
              }
            },
            {
              noAck: false,
            },
          );

          this.channel.sendToQueue(queueToSend.queue, dataToBuffer(msgToSend), {
            correlationId: correlationId,
            replyTo: replyQueue.queue,
            expiration: this.configService.get<number>('rmq.expiration') * 1000,
          });
        } catch (error) {
          return reject(
            `RmqRpcService.sendMessage cause error: ${getErrorMessage(error)}`,
          );
        }
      });
    } catch (error) {
      return Promise.reject(
        `RmqRpcService.sendMessage cause error: ${getErrorMessage(error)}`,
      );
    }
  }

  async subScribeMessage<TDataToResponse>(
    fromQueue: TRPCDestination,
    handleMsg: THandleRmqMsgRpc<TDataToResponse>,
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
          if (!msg.properties.replyTo || !msg.properties.correlationId)
            return this.channel.ack;
          const resolveResponse = (message: TDataToResponse | string) => {
            this.channel.sendToQueue(
              msg.properties.replyTo,
              dataToBuffer(message),
              {
                correlationId: msg.properties.correlationId,
                expiration:
                  this.configService.get<number>('rmq.expiration') * 1000,
              },
            );
            this.channel.ack(msg);
          };
          try {
            const result: TRmqRpcResponse<TDataToResponse> =
              await handleMsg(msg);
            if (result.status) {
              resolveResponse(result.data);
            } else {
              resolveResponse(result.message);
            }
          } catch (error) {
            resolveResponse(error);
          }
        },
        {
          noAck: false,
        },
      );
    } catch (error) {
      console.error(
        `RmqRpcService.subScribeMessage on ${fromQueue} cause error: ${getErrorMessage(error)}`,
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
