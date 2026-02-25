import { Test, TestingModule } from '@nestjs/testing';
import { CqrsModule } from '@nestjs/cqrs';
import { RmqModule } from 'src/global/rmq/rmq.module';
import { ConfigModule } from '@nestjs/config';
import configuration from 'src/common/config/configuration';
import { CustomHttpModule } from 'src/global/custom-http/custom-http.module';
import { CustomTypeOrmModule } from 'src/global/custom-type-orm/custom-type-orm.module';
import { RedisModule } from 'src/global/redis/redis.module';
import { BetController } from './controllers/bet/bet.controller';
import { ResultController } from './controllers/result/result.controller';
import { SessionController } from './controllers/session/session.controller';
import {
  LottoBetService,
  LottoResultService,
  LottoSessionService,
  LottoUserService,
} from './services';
import { NewBetsCHandler } from './controllers/bet/cqrs/commands/handlers';
import { SendMsgForNewTransactionCreditCHandler } from './controllers/bet/cqrs/commands/handlers/send-msg-for-new-transaction-credit.chandler';
import { UpdateBetCHandler } from './controllers/bet/cqrs/commands/handlers/update-bet.chandler';
import { BetRmqEventHandler } from './controllers/bet/rmq/event-handlers';
import { UpdateResultsCHandler } from './controllers/result/cqrs/commands/handlers';
import {
  CloseSessionCHandler,
  NewSessionCHandler,
} from './controllers/session/cqrs/commands/handlers';
import { FindLatestSessionQHandler } from './controllers/session/cqrs/querys/handlers';
import { CronJobModule } from 'src/global/custom-cron-job/custom-cron-job.module';
import {
  ELottoArea,
  middleRewardPerPoint,
  northRewardPerPoint,
  southRewardPerPoint,
  TLottoSessionId,
} from 'src/common/types';

import {
  CalculateMiddleVnBetWin,
  CalculateNorthVnBetWin,
  CalculateSouthVnBetWin,
} from 'src/common/utils/calculate-winner';
import {
  LottoSession,
  MiddleVnBet,
  NorthVnBet,
  SouthVnBet,
} from 'src/global/custom-type-orm/entities';
import { bnMultipliedBy } from 'src/common/utils';

const controllers = [BetController, ResultController, SessionController];
const services = [
  LottoBetService,
  LottoResultService,
  LottoSessionService,
  LottoUserService,
];

const betCommandHandlers = [
  NewBetsCHandler,
  SendMsgForNewTransactionCreditCHandler,
  UpdateBetCHandler,
];
const betQuerYHandlers = [];
const betRmqEventHandlers = [BetRmqEventHandler];
const betRmqMessageHandlers = [];

const resultCommandHandlers = [UpdateResultsCHandler];
const resultQueryHandlers = [];

const sessionCommandHandlers = [CloseSessionCHandler, NewSessionCHandler];
const sessionQueryHandlers = [FindLatestSessionQHandler];

describe('PaymentModule', () => {
  let sessionService: LottoSessionService;
  let lottoUserService: LottoUserService;
  let betService: LottoBetService;
  // let httpService: CustomHttpService;
  // let getMiddleVnResultsUrl: string;
  // let getSouthVnResultsUrl: string;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ load: [configuration], isGlobal: true }),
        CustomHttpModule,
        CustomTypeOrmModule,
        RmqModule,
        RedisModule,
        CqrsModule,
        CronJobModule,
      ],
      controllers: [...controllers],
      providers: [
        ...services,
        ...betCommandHandlers,
        ...betQuerYHandlers,
        ...betRmqEventHandlers,
        ...betRmqMessageHandlers,
        ...resultCommandHandlers,
        ...resultQueryHandlers,
        ...sessionCommandHandlers,
        ...sessionQueryHandlers,
      ],
    }).compile();
    await module.init();
    sessionService = module.get<LottoSessionService>(LottoSessionService);
    lottoUserService = module.get<LottoUserService>(LottoUserService);
    betService = module.get<LottoBetService>(LottoBetService);
  });

  it('should be defined', () => {
    expect(sessionService).toBeDefined();
    expect(lottoUserService).toBeDefined();
    expect(betService).toBeDefined();
  });
  it('remove session by Id ', async () => {
    // const sessionId = 'e889f46d-78f8-486a-a5f2-4c69511e1826';
    // const removedSession = await sessionService.removeSession(sessionId);
    // console.log(removedSession);
  });

  it('is bet valid', async () => {
    // const getBetsInSession = async (
    //   sessionId: TLottoSessionId,
    //   lottoArea: ELottoArea,
    // ) => {
    //   const betsMainnet = await betService.findBetsBySessionId(
    //     true,
    //     sessionId,
    //     lottoArea,
    //   );
    //   const betsTestnet = await betService.findBetsBySessionId(
    //     false,
    //     sessionId,
    //     lottoArea,
    //   );
    //   return [...betsMainnet, ...betsTestnet];
    // };
    // const calculateBetWin = (
    //   session: LottoSession,
    //   bet: NorthVnBet | MiddleVnBet | SouthVnBet,
    //   lottoArea: ELottoArea,
    // ) => {
    //   let isBetWon: boolean;
    //   if (
    //     lottoArea === ELottoArea.north_vn &&
    //     session.north_vn_results[0].broadcaster == bet.broadcaster
    //   ) {
    //     isBetWon = CalculateNorthVnBetWin(bet, session.north_vn_results[0]);
    //   } else if (lottoArea == ELottoArea.middle_vn) {
    //     for (let i = 0; i < session.middle_vn_results.length; i++) {
    //       if (session.middle_vn_results[i].broadcaster == bet.broadcaster) {
    //         isBetWon = CalculateMiddleVnBetWin(bet, session.middle_vn_results[i]);
    //       }
    //     }
    //   } else if (lottoArea == ELottoArea.south_vn) {
    //     for (let i = 0; i < session.south_vn_results.length; i++) {
    //       if (session.south_vn_results[i].broadcaster == bet.broadcaster) {
    //         isBetWon = CalculateSouthVnBetWin(bet, session.south_vn_results[i]);
    //       }
    //     }
    //   }
    //   return isBetWon;
    // };
    // const calculatePayoutAmount = (
    //   lottoArea: ELottoArea,
    //   bet: NorthVnBet | MiddleVnBet | SouthVnBet,
    // ) => {
    //   if (lottoArea === ELottoArea.north_vn) {
    //     const payoutAmountVnd = bnMultipliedBy(
    //       bet.bet_points,
    //       northRewardPerPoint[bet.bet_option],
    //     );
    //     return convertCurrency(payoutAmountVnd, 'vnd', bet.fiat_type);
    //   } else if (lottoArea === ELottoArea.middle_vn) {
    //     const payoutAmountVnd = bnMultipliedBy(
    //       bet.bet_points,
    //       middleRewardPerPoint[bet.bet_option],
    //     );
    //     return convertCurrency(payoutAmountVnd, 'vnd', bet.fiat_type);
    //   } else if (lottoArea === ELottoArea.south_vn) {
    //     const payoutAmountVnd = bnMultipliedBy(
    //       bet.bet_points,
    //       southRewardPerPoint[bet.bet_option],
    //     );
    //     return convertCurrency(payoutAmountVnd, 'vnd', bet.fiat_type);
    //   } else return null;
    // };
    // const session = await sessionService.findLatestSession();
    // const lottoArea = ELottoArea.middle_vn;
    // const betsInSession = await getBetsInSession(session.id, lottoArea);
    // for (let i = 0; i < betsInSession.length; i++) {
    //   const isBetWon = calculateBetWin(session, betsInSession[i], lottoArea);
    //   let payoutAmount: string;
    //   if (isBetWon)
    //     payoutAmount = calculatePayoutAmount(lottoArea, betsInSession[i]);
    //   console.log(
    //     `${betsInSession[i].broadcaster}-${betsInSession[i].bet_option}, ${isBetWon ? 'won' : 'lose'}, payoutAmount: ${payoutAmount}`,
    //   );
    // }
  });
  it('yo baby', async () => {
    // const lottoArea = ELottoArea.north_vn;
    // const betId = '01f95dce-c416-4991-a441-c4c53e31cb1d';
    // const payOutAmount = '70';
    // const payoutReceiptId = '01f95dce-c416-4991-a441-c4c53e31cb1d';
    // await betService.updateBet(lottoArea, betId, payOutAmount, payoutReceiptId);
  });
});
