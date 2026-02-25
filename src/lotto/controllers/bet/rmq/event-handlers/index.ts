import { Inject, Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { THandleRmqMsgPubSub } from 'src/global/rmq/types';
import { ConsumeMessage } from 'amqplib';
import {
  bufferToData,
  calculateBetWin,
  calculatePayoutAmount,
  getErrorMessage,
} from 'src/common/utils';
import { TSendMsgForNewTransactionCreditResponse } from '../../cqrs/commands/handlers/send-msg-for-new-transaction-credit.chandler';
import { transactionType } from 'src/common/constants';
import { RmqPubSubService } from 'src/global/rmq/rmq-pubsub.service';
import { revertTransactionCreditDestination } from '../destination-pub-sub';
import { ResultsUpdatedDTO } from '../../dtos/to-consume/results-updated.dto';
import { LottoBetService, LottoSessionService } from 'src/lotto/services';
import {
  ELottoArea,
  ELottoSessionStatus,
  TLottoSessionId,
  TTransactionCreditId,
} from 'src/common/types';
import { RevertTransactionCreditDTO } from '../../dtos/to-send/revert-transaction-credit.dto';
import { SendMsgForNewTransactionCreditCommand } from '../../cqrs/commands/impl/send-msg-for-new-transaction-credit.command';
import { UpdateBetCommand } from '../../cqrs/commands/impl/update-bet.command';
import { TUpdateBetResponse } from '../../cqrs/commands/handlers/update-bet.chandler';
import { ExchangeRateService } from 'src/lotto/services/exchange-rate/exchange-rate.service';
import { HealthService } from 'src/global/health-check/health-check.service';

@Injectable()
export class BetRmqEventHandler {
  constructor(
    @Inject(CommandBus) private commandBus: CommandBus,
    @Inject(LottoSessionService) private sessionService: LottoSessionService,
    @Inject(LottoBetService) private betService: LottoBetService,
    @Inject(RmqPubSubService) private rmqPubSubService: RmqPubSubService,
    @Inject(ExchangeRateService)
    private exchangeRateService: ExchangeRateService,
    @Inject(HealthService) private healthService: HealthService,
  ) {}

  getBetsInSession = async (
    sessionId: TLottoSessionId,
    lottoArea: ELottoArea,
  ) => {
    const betsMainnet = await this.betService.findBetsBySessionId(
      true,
      sessionId,
      lottoArea,
    );
    const betsTestnet = await this.betService.findBetsBySessionId(
      false,
      sessionId,
      lottoArea,
    );
    return [...betsMainnet, ...betsTestnet];
  };

  handleResultsUpdated: THandleRmqMsgPubSub = async (msg: ConsumeMessage) => {
    const messageContent: ResultsUpdatedDTO = bufferToData(msg.content);
    const { sessionId, lottoArea } = messageContent;
    const session = await this.sessionService.findSessionById(sessionId);

    if (
      (lottoArea == ELottoArea.north_vn &&
        session.north_vn_status === ELottoSessionStatus.open) ||
      (lottoArea == ELottoArea.middle_vn &&
        session.middle_vn_status === ELottoSessionStatus.open) ||
      (lottoArea == ELottoArea.north_vn &&
        session.south_vn_status === ELottoSessionStatus.open)
    ) {
      return console.log(
        `attemp settle an opening ${lottoArea} results failed`,
      );
    }

    const betsInSession = await this.getBetsInSession(sessionId, lottoArea);
    for (let i = 0; i < betsInSession.length; i++) {
      let payoutReceiptId: TTransactionCreditId;
      let payOutAmount: string;
      const bet = betsInSession[i];
      try {
        const isHealthy = await this.healthService.isHealthy({
          credits: {
            database: true,
            rabbitmq: true,
          },
        });
        if (!isHealthy) throw Error('credits service is not healthy');
        if (bet.is_settle) throw Error(`bet ${bet.id} is already settled`);
        const calculateBet = calculateBetWin(session, bet, lottoArea);
        console.log(
          `${bet.bet_option} ${calculateBet.isBetWon ? 'won' : 'lose'} | payoutAmount: ${calculateBet.isBetWon ? await calculatePayoutAmount(lottoArea, bet, calculateBet.multiplier, this.exchangeRateService) : '0'}`,
        );
        if (calculateBet.isBetWon && calculateBet.multiplier > 0) {
          payOutAmount = await calculatePayoutAmount(
            lottoArea,
            bet,
            calculateBet.multiplier,
            this.exchangeRateService,
          );
          payoutReceiptId = await this.commandBus.execute<
            SendMsgForNewTransactionCreditCommand,
            TSendMsgForNewTransactionCreditResponse
          >(
            new SendMsgForNewTransactionCreditCommand(
              bet.lotto_user.credit_id,
              bet.fiat_type,
              transactionType.cash_in,
              payOutAmount,
              bet.is_mainnet,
              false,
            ),
          );
        } // update fiat-pocket from credit service

        const updatedBet = await this.commandBus.execute<
          UpdateBetCommand,
          TUpdateBetResponse
        >(
          new UpdateBetCommand(
            lottoArea,
            bet.id,
            payOutAmount,
            payoutReceiptId,
          ),
        );

        if (!updatedBet && !!payoutReceiptId && !!payOutAmount)
          throw Error(`update bet failed`);
      } catch (error) {
        console.log(`error ne: ${getErrorMessage(error)}`);
        if (payoutReceiptId) {
          const sendMsgToRevertTransactionCredit =
            await this.rmqPubSubService.publish<RevertTransactionCreditDTO>(
              revertTransactionCreditDestination,
              { transactionId: payoutReceiptId },
            );
          if (!sendMsgToRevertTransactionCredit) {
            console.log(
              `revert payout transaction credit failed for bet:${bet.id}`,
            );
          } else console.log(`revert transaction credit: ${payoutReceiptId}`);
        }
      }
    }
  };
}
