import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CloseSessionCommand } from '../impl/close-session.command';
import { Inject } from '@nestjs/common';
import { LottoSessionService } from 'src/lotto/services';
import { LottoSession } from 'src/global/custom-type-orm/entities';

export type TCloseSessionResponse = LottoSession;

@CommandHandler(CloseSessionCommand)
export class CloseSessionCHandler
  implements ICommandHandler<CloseSessionCommand>
{
  constructor(
    @Inject(LottoSessionService) private sessionService: LottoSessionService,
  ) {}
  async execute(command: CloseSessionCommand): Promise<TCloseSessionResponse> {
    const { sessionId, lottoArea } = command;
    return await this.sessionService.closeSessionByLottoArea(
      sessionId,
      lottoArea,
    );
  }
}
