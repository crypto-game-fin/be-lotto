import { Inject, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { Request, Response } from 'express';
import { UserEntityDTO } from 'src/common/dtos/user-entity.dto';
import { TUserId, TUserRequest } from 'src/common/types';
import { RmqRpcService } from '../../global/rmq/rmq-rpc.service';
import { lottoGetUserById } from '../../global/rmq/destination/rpc/to-send';
import { ConsumeMessage } from 'amqplib';
import { bufferToData } from 'src/common/utils';

export class RetrieveUserFromRequestMiddleware implements NestMiddleware {
  constructor(
    @Inject(QueryBus) private queryBus: QueryBus,
    @Inject(RmqRpcService) private rmqRpcService: RmqRpcService,
  ) {}

  private async getUserFromUserService(
    userId: TUserId,
  ): Promise<UserEntityDTO> {
    return await this.rmqRpcService.sendMessage(
      { userId },
      lottoGetUserById,
      async (msg: ConsumeMessage) => {
        return bufferToData(msg.content) as UserEntityDTO;
      },
    );
  }
  async use(req: Request, res: Response, next: () => void) {
    try {
      const userRequest = {
        userId: req.headers['x-user-id'],
        paymentId: req.headers['x-payment-id'],
        creditId: req.headers['x-credit-id'],
      } as TUserRequest;
      const { userId } = userRequest;
      const user: UserEntityDTO = await this.getUserFromUserService(userId);
      if (!user) throw Error(`cannot retrieve user from user service`);
      req.user = user;
      return next();
    } catch {
      throw new UnauthorizedException();
    }
  }
}
