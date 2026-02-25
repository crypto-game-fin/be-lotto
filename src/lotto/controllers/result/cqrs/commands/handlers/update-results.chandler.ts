import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateResultsCommand } from '../impl/update-results.command';
import {
  MiddleVnResults,
  NorthVnResults,
  SouthVnResults,
} from 'src/global/custom-type-orm/entities';
import { Inject } from '@nestjs/common';
import { LottoResultService } from 'src/lotto/services';

export type TUpdateResultsResponse = {
  updatedNorthResults: NorthVnResults[];
  updatedMiddleResults: MiddleVnResults[];
  updatedSouthResults: SouthVnResults[];
};

@CommandHandler(UpdateResultsCommand)
export class UpdateResultsCHandler implements ICommandHandler {
  constructor(
    @Inject(LottoResultService) private resultsService: LottoResultService,
  ) {}
  async execute(
    command: UpdateResultsCommand,
  ): Promise<TUpdateResultsResponse> {
    const {
      sessionId,
      northLottoResults,
      middleLottoResults,
      southLottoResults,
    } = command;

    let updatedNorthResults: NorthVnResults[],
      updatedMiddleResults: MiddleVnResults[],
      updatedSouthResults: SouthVnResults[];

    if (northLottoResults)
      updatedNorthResults = await this.resultsService.updateNorthVnResults(
        sessionId,
        northLottoResults,
      );
    if (middleLottoResults)
      updatedMiddleResults = await this.resultsService.updateMiddleVnResults(
        sessionId,
        middleLottoResults,
      );
    if (southLottoResults)
      updatedSouthResults = await this.resultsService.updateSouthVnResults(
        sessionId,
        southLottoResults,
      );
    return { updatedNorthResults, updatedMiddleResults, updatedSouthResults };
  }
}
