import {
  CommandBus,
  CommandHandler,
  ICommandHandler,
  QueryBus,
} from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { LottoBetService } from 'src/lotto/services';
import { NewBetsCommand } from '../impl';
import {
  bnMultipliedBy,
  bnPlusBy,
  getErrorMessage,
  isEnumValue,
} from 'src/common/utils';
import {
  EMiddleVnBetOption,
  EMiddleVnBroadcaster,
  ENorthVnBetOption,
  ENorthVnBroadcaster,
  ESouthVnBetOption,
  ESouthVnBroadcaster,
  middlePointPrices,
  northPointPrices,
  southPointPrices,
  TMiddleVnChosenBet,
  TNorthVnChosenBet,
  TSouthVnChosenBet,
  TTransactionCreditId,
} from 'src/common/types';
import {
  MiddleVnBet,
  NorthVnBet,
  SouthVnBet,
} from 'src/global/custom-type-orm/entities';
import { FindLatestSessionQuery } from 'src/lotto/controllers/session/cqrs/querys/impl';
import { TFindLatestSessionResponse } from 'src/lotto/controllers/session/cqrs/querys/handlers/find-latest-session.qhandler';
import { SendMsgForNewTransactionCreditCommand } from '../impl/send-msg-for-new-transaction-credit.command';
import { TSendMsgForNewTransactionCreditResponse } from './send-msg-for-new-transaction-credit.chandler';
import { RmqPubSubService } from 'src/global/rmq/rmq-pubsub.service';
import { revertTransactionCreditDestination } from '../../../rmq/destination-pub-sub';
import { RevertTransactionCreditDTO } from '../../../dtos/to-send/revert-transaction-credit.dto';
import { ExchangeRateService } from 'src/lotto/services/exchange-rate/exchange-rate.service';
import { HealthService } from 'src/global/health-check/health-check.service';

export type TNewBetResponse = NorthVnBet[] | MiddleVnBet[] | SouthVnBet[];
@CommandHandler(NewBetsCommand)
export class NewBetsCHandler implements ICommandHandler<NewBetsCommand> {
  constructor(
    @Inject(CommandBus) private commandBus: CommandBus,
    @Inject(QueryBus) private queryBus: QueryBus,
    @Inject(LottoBetService) private betService: LottoBetService,
    @Inject(RmqPubSubService) private rmqPubSubService: RmqPubSubService,
    @Inject(ExchangeRateService)
    private exchangeRateService: ExchangeRateService,
    @Inject(HealthService) private healthService: HealthService,
  ) {}

  async execute(command: NewBetsCommand): Promise<TNewBetResponse> {
    const { user, isMainnet, isBonus, fiatType, broadcasters, chosenBets } =
      command;
    const calTotalBetAmount = async () => {
      let totalAmount = '0';
      for (let i = 0; i < broadcasters.length; i++) {
        for (let j = 0; j < chosenBets.length; j++) {
          const chosenBet = chosenBets[j];
          const pointPrice = isEnumValue(ENorthVnBetOption, chosenBet.betOption)
            ? northPointPrices[chosenBet.betOption]
            : isEnumValue(EMiddleVnBetOption, chosenBet.betOption)
              ? middlePointPrices[chosenBet.betOption]
              : isEnumValue(ESouthVnBetOption, chosenBet.betOption)
                ? southPointPrices[chosenBet.betOption]
                : '0'; // point price by vnd
          const betAmountInVnd = bnMultipliedBy(chosenBet.betPoint, pointPrice);
          const betAmount = await this.exchangeRateService.convertCurrency(
            betAmountInVnd,
            'vnd',
            fiatType,
          );
          totalAmount = bnPlusBy(totalAmount, betAmount);
        }
      }
      return totalAmount;
    };

    const getBetReiptId = async (): Promise<TTransactionCreditId> => {
      return await this.commandBus.execute<
        SendMsgForNewTransactionCreditCommand,
        TSendMsgForNewTransactionCreditResponse
      >(
        new SendMsgForNewTransactionCreditCommand(
          user.credit_id,
          fiatType,
          'cash_out',
          await calTotalBetAmount(),
          isMainnet,
          isBonus,
        ),
      );
    };
    let betReceiptId: TTransactionCreditId;
    try {
      const isHealthy = await this.healthService.isHealthy({
        credits: { database: true, rabbitmq: true },
      });
      if (!isHealthy) throw Error('credits service is not healthy');

      const latestSession = await this.queryBus.execute<
        FindLatestSessionQuery,
        TFindLatestSessionResponse
      >(new FindLatestSessionQuery());

      if (
        chosenBets.every((chosenBet) =>
          isEnumValue(ENorthVnBetOption, chosenBet.betOption),
        ) &&
        broadcasters.every((broadcaster) =>
          isEnumValue(ENorthVnBroadcaster, broadcaster),
        )
      ) {
        betReceiptId = await getBetReiptId();
        return await this.betService.newNorthVnBet(
          user,
          latestSession,
          isMainnet,
          fiatType,
          betReceiptId,
          broadcasters as ENorthVnBroadcaster[],
          chosenBets as TNorthVnChosenBet[],
        );
      } else if (
        chosenBets.every((chosenBet) =>
          isEnumValue(EMiddleVnBetOption, chosenBet.betOption),
        ) &&
        broadcasters.every((broadcaster) =>
          isEnumValue(EMiddleVnBroadcaster, broadcaster),
        )
      ) {
        betReceiptId = await getBetReiptId();
        return await this.betService.newMiddleVnBet(
          user,
          latestSession,
          isMainnet,
          fiatType,
          betReceiptId,
          broadcasters as EMiddleVnBroadcaster[],
          chosenBets as TMiddleVnChosenBet[],
        );
      } else if (
        chosenBets.every((chosenBet) =>
          isEnumValue(ESouthVnBetOption, chosenBet.betOption),
        ) &&
        broadcasters.every((broadcaster) =>
          isEnumValue(ESouthVnBroadcaster, broadcaster),
        )
      ) {
        betReceiptId = await getBetReiptId();
        return await this.betService.newSouthVnBet(
          user,
          latestSession,
          isMainnet,
          fiatType,
          betReceiptId,
          broadcasters as ESouthVnBroadcaster[],
          chosenBets as TSouthVnChosenBet[],
        );
      } else {
        throw Error('invalid broadcaster or bet option');
      }
    } catch (error) {
      if (betReceiptId) {
        await this.rmqPubSubService.publish<RevertTransactionCreditDTO>(
          revertTransactionCreditDestination,
          { transactionId: betReceiptId },
        );
      }
      throw Error(
        `new-bet command handler cause error:${getErrorMessage(error)}`,
      );
    }
  }
}
