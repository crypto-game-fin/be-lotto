import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { FindLatestSessionQuery } from '../impl';
import { Inject } from '@nestjs/common';
import { LottoSessionService } from 'src/lotto/services';
import { LottoSession } from 'src/global/custom-type-orm/entities';

export type TFindLatestSessionResponse = LottoSession;
@QueryHandler(FindLatestSessionQuery)
export class FindLatestSessionQHandler
  implements IQueryHandler<FindLatestSessionQuery, TFindLatestSessionResponse>
{
  constructor(
    @Inject(LottoSessionService) private sessionService: LottoSessionService,
  ) {}
  async execute(): Promise<LottoSession> {
    return await this.sessionService.findLatestSession();
  }
}
