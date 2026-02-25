import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateBetCommand } from '../impl/update-bet.command';
import { Inject } from '@nestjs/common';
import { LottoBetService } from 'src/lotto/services';
import {
  MiddleVnBet,
  NorthVnBet,
  SouthVnBet,
} from 'src/global/custom-type-orm/entities';

export type TUpdateBetResponse = NorthVnBet | MiddleVnBet | SouthVnBet;
@CommandHandler(UpdateBetCommand)
export class UpdateBetCHandler implements ICommandHandler {
  constructor(@Inject(LottoBetService) private betService: LottoBetService) {}
  async execute(command: UpdateBetCommand): Promise<TUpdateBetResponse> {
    const { lottoArea, betId, payOutAmount, payoutReceiptId } = command;
    return await this.betService.updateBet(
      lottoArea,
      betId,
      payOutAmount,
      payoutReceiptId,
    );
  }
}
