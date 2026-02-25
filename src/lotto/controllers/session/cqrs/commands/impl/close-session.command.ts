import { ICommand } from '@nestjs/cqrs';
import { ELottoArea, TLottoSessionId } from 'src/common/types';

export class CloseSessionCommand implements ICommand {
  constructor(
    public readonly sessionId: TLottoSessionId,
    public readonly lottoArea: ELottoArea,
  ) {}
}
