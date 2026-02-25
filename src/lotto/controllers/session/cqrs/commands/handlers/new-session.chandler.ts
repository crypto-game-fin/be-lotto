import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { NewSessionCommand } from '../impl/new-session.command';
import { LottoSession } from 'src/global/custom-type-orm/entities';
import { Inject } from '@nestjs/common';
import { LottoSessionService } from 'src/lotto/services';

export type TNewSessionResponse = LottoSession;
@CommandHandler(NewSessionCommand)
export class NewSessionCHandler implements ICommandHandler<NewSessionCommand> {
  constructor(
    @Inject(LottoSessionService) private sessionService: LottoSessionService,
  ) {}
  async execute(command: NewSessionCommand): Promise<TNewSessionResponse> {
    const { dateRelease } = command;
    return await this.sessionService.newSession(dateRelease);
  }
}
