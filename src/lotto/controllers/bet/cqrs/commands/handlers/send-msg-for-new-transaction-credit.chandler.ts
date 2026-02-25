import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { TTransactionCreditId } from 'src/common/types';
import { v4 as uuidv4 } from 'uuid';
import { RmqRpcService } from 'src/global/rmq/rmq-rpc.service';
import { getTransactionToCreditDestination } from '../../../rmq/destination-rpc/to-send';
import { ConsumeMessage } from 'amqplib';
import { bufferToData } from 'src/common/utils';
import { SendMsgForNewTransactionCreditCommand } from '../impl/send-msg-for-new-transaction-credit.command';
import { InsertTransactionCreditDTO } from '../../../dtos/to-send';
import { InsertCreditReceiptBetSuccessDTO } from '../../../dtos/to-consume';

export type TSendMsgForNewTransactionCreditResponse = TTransactionCreditId;

@CommandHandler(SendMsgForNewTransactionCreditCommand)
export class SendMsgForNewTransactionCreditCHandler
  implements ICommandHandler<SendMsgForNewTransactionCreditCommand>
{
  constructor(@Inject(RmqRpcService) private rmqRpcService: RmqRpcService) {}

  async execute(
    command: SendMsgForNewTransactionCreditCommand,
  ): Promise<TSendMsgForNewTransactionCreditResponse> {
    const {
      creditId,
      fiatType,
      transactionType,
      amountFiat,
      isMainnet,
      isBonus,
    }: SendMsgForNewTransactionCreditCommand = command;
    const newCreditTransactionReceiptId = uuidv4();
    const destination = getTransactionToCreditDestination(
      transactionType,
      fiatType,
      isMainnet,
    );
    const message: InsertTransactionCreditDTO = {
      creditId,
      transactionId: newCreditTransactionReceiptId,
      amount: amountFiat.toString(),
      isBonus,
    };

    const responseIdFromCreditService: TTransactionCreditId =
      await this.rmqRpcService.sendMessage<TTransactionCreditId>(
        message,
        destination,
        async (msg: ConsumeMessage): Promise<TTransactionCreditId> => {
          const messageContent: InsertCreditReceiptBetSuccessDTO = bufferToData(
            msg.content,
          );
          return messageContent.creditReceiptId;
        },
      );

    if (!responseIdFromCreditService)
      throw Error(`insert transaction on credit service failed`);
    if (newCreditTransactionReceiptId != responseIdFromCreditService)
      throw Error(
        `response transaction id incorrect ${newCreditTransactionReceiptId} != ${responseIdFromCreditService}`,
      );
    return responseIdFromCreditService;
  }
}
