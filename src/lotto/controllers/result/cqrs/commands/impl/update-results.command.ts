import { ICommand } from '@nestjs/cqrs';
import {
  TLottoResult,
  TLottoSessionId,
  TMiddleAreaDescription,
  TNorthLottoPrizes,
  TSouthAreaDescription,
} from 'src/common/types';

export class UpdateResultsCommand implements ICommand {
  constructor(
    public readonly sessionId: TLottoSessionId,
    public readonly northLottoResults?: TLottoResult<TNorthLottoPrizes>,
    public readonly middleLottoResults?: TLottoResult<TMiddleAreaDescription>,
    public readonly southLottoResults?: TLottoResult<TSouthAreaDescription>,
  ) {}
}
