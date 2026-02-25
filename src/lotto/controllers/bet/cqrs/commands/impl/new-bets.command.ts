import { ICommand } from '@nestjs/cqrs';
import {
  EMiddleVnBroadcaster,
  ENorthVnBroadcaster,
  ESouthVnBroadcaster,
  TMiddleVnChosenBet,
  TNorthVnChosenBet,
  TSouthVnChosenBet,
  TSupportFiatCurrencies,
} from 'src/common/types';
import { LottoUser } from 'src/global/custom-type-orm/entities';

export class NewBetsCommand implements ICommand {
  constructor(
    public readonly user: LottoUser,
    public readonly isMainnet: boolean,
    public readonly isBonus: boolean,
    public readonly fiatType: TSupportFiatCurrencies,
    public readonly broadcasters:
      | ENorthVnBroadcaster[]
      | EMiddleVnBroadcaster[]
      | ESouthVnBroadcaster[],
    public readonly chosenBets:
      | TNorthVnChosenBet[]
      | TMiddleVnChosenBet[]
      | TSouthVnChosenBet[],
  ) { }
}
