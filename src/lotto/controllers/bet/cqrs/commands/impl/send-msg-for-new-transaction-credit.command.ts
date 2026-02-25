import { ICommand } from '@nestjs/cqrs';
import { TTransactionType } from 'src/common/constants';
import { TCreditId, TSupportFiatCurrencies } from 'src/common/types';

export class SendMsgForNewTransactionCreditCommand implements ICommand {
  constructor(
    public readonly creditId: TCreditId,
    public readonly fiatType: TSupportFiatCurrencies,
    public readonly transactionType: TTransactionType,
    public readonly amountFiat: string,
    public readonly isMainnet: boolean,
    public readonly isBonus: boolean,
  ) {}
}
