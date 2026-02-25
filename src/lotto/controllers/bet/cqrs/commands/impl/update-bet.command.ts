import { ICommand } from '@nestjs/cqrs';
import {
  ELottoArea,
  TMiddleVnBetId,
  TNorthVnBetId,
  TSouthVnBetId,
  TTransactionCreditId,
} from 'src/common/types';

export class UpdateBetCommand implements ICommand {
  constructor(
    public readonly lottoArea: ELottoArea,
    public readonly betId: TNorthVnBetId | TMiddleVnBetId | TSouthVnBetId,
    public readonly payOutAmount?: string,
    public readonly payoutReceiptId?: TTransactionCreditId,
  ) {}
}
