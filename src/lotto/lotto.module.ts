import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { BetController } from './controllers/bet/bet.controller';
import { ResultController } from './controllers/result/result.controller';
import { SessionController } from './controllers/session/session.controller';
import {
  LottoBetService,
  LottoResultService,
  LottoSessionService,
  LottoUserService,
} from './services';
import { CustomTypeOrmModule } from 'src/global/custom-type-orm/custom-type-orm.module';
import { RmqModule } from 'src/global/rmq/rmq.module';
import { RedisModule } from 'src/global/redis/redis.module';
import { CqrsModule } from '@nestjs/cqrs';
import { NewBetsCHandler } from './controllers/bet/cqrs/commands/handlers';
import { SendMsgForNewTransactionCreditCHandler } from './controllers/bet/cqrs/commands/handlers/send-msg-for-new-transaction-credit.chandler';
import { UpdateBetCHandler } from './controllers/bet/cqrs/commands/handlers/update-bet.chandler';
import { BetRmqEventHandler } from './controllers/bet/rmq/event-handlers';
import { UpdateResultsCHandler } from './controllers/result/cqrs/commands/handlers';
import {
  CloseSessionCHandler,
  NewSessionCHandler,
} from './controllers/session/cqrs/commands/handlers';
import { RetrieveUserFromRequestMiddleware } from 'src/common/middlewares';
import { CronJobModule } from 'src/global/custom-cron-job/custom-cron-job.module';
import { FindLatestSessionQHandler } from './controllers/session/cqrs/querys/handlers';
import { ExchangeRateService } from './services/exchange-rate/exchange-rate.service';
import { HealthModule } from 'src/global/health-check/health-check.module';

const controllers = [BetController, ResultController, SessionController];
const services = [
  LottoBetService,
  LottoResultService,
  LottoSessionService,
  LottoUserService,
  ExchangeRateService,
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

@Module({
  imports: [
    CustomTypeOrmModule,
    RmqModule,
    RedisModule,
    CqrsModule,
    CronJobModule,
    HealthModule,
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
})
export class LottoModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RetrieveUserFromRequestMiddleware).forRoutes({
      path: '/bet/new-north-bet',
      method: RequestMethod.POST,
    });
    consumer.apply(RetrieveUserFromRequestMiddleware).forRoutes({
      path: '/bet/new-middle-bet',
      method: RequestMethod.POST,
    });
    consumer.apply(RetrieveUserFromRequestMiddleware).forRoutes({
      path: '/bet/new-south-bet',
      method: RequestMethod.POST,
    });
    consumer.apply(RetrieveUserFromRequestMiddleware).forRoutes({
      path: '/bet/bets-by-area',
      method: RequestMethod.GET,
    });
    consumer.apply(RetrieveUserFromRequestMiddleware).forRoutes({
      path: '/session',
      method: RequestMethod.GET,
    });
    consumer.apply(RetrieveUserFromRequestMiddleware).forRoutes({
      path: '/session/latest',
      method: RequestMethod.GET,
    });
  }
}
