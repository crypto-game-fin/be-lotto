import { Controller, Inject, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  ELottoArea,
  TLottoResult,
  TMiddleAreaDescription,
  TNorthLottoPrizes,
  TSouthAreaDescription,
} from 'src/common/types';
import {
  compareDateByDayMonthYear,
  extractDateFromLink,
  extractDayMonthFromTitle,
  getErrorMessage,
  isMiddleResultsUnUpdated,
  isNorthResultsUnUpdated,
  isSouthResultsUnUpdated,
  parseMidSouthLottoResults,
  parseNorthLottoResults,
  sortResultsByLinkDate,
} from 'src/common/utils';
import { CustomHttpService } from 'src/global/custom-http/custom-http.service';
import { httpMethods } from 'src/global/custom-http/types';
import { FindLatestSessionQuery } from '../session/cqrs/querys/impl';
import { TFindLatestSessionResponse } from '../session/cqrs/querys/handlers';
import { UpdateResultsCommand } from './cqrs/commands/impl';
import { TUpdateResultsResponse } from './cqrs/commands/handlers';
import { RmqPubSubService } from 'src/global/rmq/rmq-pubsub.service';
import { resultsUpdateDestination } from '../bet/rmq/destination-pub-sub';
import { ResultsUpdatedDTO } from '../bet/dtos/to-consume/results-updated.dto';
import { CustomCronJobService } from 'src/global/custom-cron-job/custom-cron-job.service';
import { LottoSessionService } from 'src/lotto/services';

@Controller('result')
export class ResultController implements OnModuleInit {
  private getNorthVnResultsUrl: string;
  private getMiddleVnResultsUrl: string;
  private getSouthVnResultsUrl: string;
  private updateResultsInterval: number;
  private timeToUpdateNorthResults: { hour: string; minute: string };
  private timeToUpdateMiddleResults: { hour: string; minute: string };
  private timeToUpdateSouthResults: { hour: string; minute: string };

  constructor(
    @Inject(ConfigService) private configService: ConfigService,
    @Inject(QueryBus) private queryBus: QueryBus,
    @Inject(CommandBus) private commandBus: CommandBus,
    @Inject(CustomCronJobService) private cronJobService: CustomCronJobService,
    @Inject(CustomHttpService) private httpService: CustomHttpService,
    @Inject(RmqPubSubService) private rmqPubSubService: RmqPubSubService,
    @Inject(LottoSessionService)
    private lottoSessionService: LottoSessionService,
  ) {
    this.getNorthVnResultsUrl = configService.get<string>(
      'lottoResultsApi.northVn',
    );
    this.getMiddleVnResultsUrl = configService.get<string>(
      'lottoResultsApi.middleVn',
    );
    this.getSouthVnResultsUrl = configService.get<string>(
      'lottoResultsApi.southVn',
    );
    this.updateResultsInterval = configService.get<number>(
      'updateResultsIntervalMinutes',
    );
    this.timeToUpdateNorthResults = {
      hour: configService.get<string>('timeToUpdateNorthResults.hour'),
      minute: configService.get<string>('timeToUpdateNorthResults.minute'),
    };
    this.timeToUpdateMiddleResults = {
      hour: configService.get<string>('timeToUpdateMiddleResults.hour'),
      minute: configService.get<string>('timeToUpdateMiddleResults.minute'),
    };
    this.timeToUpdateSouthResults = {
      hour: configService.get<string>('timeToUpdateSouthResults.hour'),
      minute: configService.get<string>('timeToUpdateSouthResults.minute'),
    };
    console.log(
      `update results interval: ${this.updateResultsInterval} minutes`,
    );
    console.log(
      `time to update north results: ${this.timeToUpdateNorthResults.hour}:${this.timeToUpdateNorthResults.minute}`,
    );
    console.log(
      `time to update middle results: ${this.timeToUpdateMiddleResults.hour}:${this.timeToUpdateMiddleResults.minute}`,
    );
    console.log(
      `time to update south results: ${this.timeToUpdateSouthResults.hour}:${this.timeToUpdateSouthResults.minute}`,
    );
  }

  onModuleInit() {
    try {
      setTimeout(async () => {
        const unUpdatedSessions =
          await this.lottoSessionService.getUnUpdatedSessions();
        if (
          unUpdatedSessions.some((session) => isNorthResultsUnUpdated(session))
        ) {
          const northResultsFromRss: string =
            await this.httpService.retreiveDataFromApi(
              httpMethods.get,
              this.getNorthVnResultsUrl,
            );
          const parseResults: TLottoResult<TNorthLottoPrizes>[] =
            await parseNorthLottoResults(northResultsFromRss);
          const sortedResults =
            sortResultsByLinkDate<TNorthLottoPrizes>(parseResults);
          const mappedResults = sortedResults.map((result) => {
            return {
              ...result,
              date: extractDateFromLink(result.link),
            };
          });
          const unUpdatedNorthSession = unUpdatedSessions.filter((session) =>
            isNorthResultsUnUpdated(session),
          );
          for (const session of unUpdatedNorthSession) {
            const matchResult = mappedResults.find((result) => {
              return (
                compareDateByDayMonthYear(
                  result.date,
                  new Date(session.date_release),
                ) === 0
              );
            });
            if (!!matchResult)
              await this.commandBus.execute<
                UpdateResultsCommand,
                TUpdateResultsResponse
              >(new UpdateResultsCommand(session.id, matchResult));
          }
        }
        if (
          unUpdatedSessions.some((session) => isMiddleResultsUnUpdated(session))
        ) {
          const middleResultsFromRss: string =
            await this.httpService.retreiveDataFromApi(
              httpMethods.get,
              this.getMiddleVnResultsUrl,
            );
          const parseResults: TLottoResult<TMiddleAreaDescription>[] =
            await parseMidSouthLottoResults<TMiddleAreaDescription>(
              middleResultsFromRss,
            );
          const sortedResults: TLottoResult<TMiddleAreaDescription>[] =
            sortResultsByLinkDate<TMiddleAreaDescription>(parseResults);
          const mappedResults = sortedResults.map((result) => {
            return {
              ...result,
              date: extractDateFromLink(result.link),
            };
          });
          const unUpdatedMiddleSession = unUpdatedSessions.filter((session) =>
            isMiddleResultsUnUpdated(session),
          );
          for (const session of unUpdatedMiddleSession) {
            const matchResult = mappedResults.find((result) => {
              return (
                compareDateByDayMonthYear(
                  result.date,
                  new Date(session.date_release),
                ) === 0
              );
            });
            if (!!matchResult)
              await this.commandBus.execute<
                UpdateResultsCommand,
                TUpdateResultsResponse
              >(new UpdateResultsCommand(session.id, null, matchResult, null));
          }
        }
        if (
          unUpdatedSessions.some((session) => isSouthResultsUnUpdated(session))
        ) {
          const southResultsFromRss: string =
            await this.httpService.retreiveDataFromApi(
              httpMethods.get,
              this.getSouthVnResultsUrl,
            );
          const parseResults: TLottoResult<TSouthAreaDescription>[] =
            await parseMidSouthLottoResults<TSouthAreaDescription>(
              southResultsFromRss,
            );
          const sortedResults: TLottoResult<TSouthAreaDescription>[] =
            sortResultsByLinkDate<TSouthAreaDescription>(parseResults);
          const mappedResults = sortedResults.map((result) => {
            return {
              ...result,
              date: extractDateFromLink(result.link),
            };
          });
          const unUpdatedSouthSession = unUpdatedSessions.filter((session) =>
            isSouthResultsUnUpdated(session),
          );
          for (const session of unUpdatedSouthSession) {
            const matchResult = mappedResults.find((result) => {
              return (
                compareDateByDayMonthYear(
                  result.date,
                  new Date(session.date_release),
                ) === 0
              );
            });
            if (!!matchResult)
              await this.commandBus.execute<
                UpdateResultsCommand,
                TUpdateResultsResponse
              >(new UpdateResultsCommand(session.id, null, null, matchResult));
          }
        }
      }, 1 * 1200);
      this.cronJobService.addCronJob(
        'update north vn lotto results',
        async () => {
          let attempt: number = 0;
          const attemptToUpdateNorthResults = setInterval(
            async () => {
              try {
                const latestSession = await this.queryBus.execute<
                  FindLatestSessionQuery,
                  TFindLatestSessionResponse
                >(new FindLatestSessionQuery());
                const northResultsFromRss: string =
                  await this.httpService.retreiveDataFromApi(
                    httpMethods.get,
                    this.getNorthVnResultsUrl,
                  );
                const parseResults =
                  await parseNorthLottoResults(northResultsFromRss);
                const latestResults =
                  sortResultsByLinkDate<TNorthLottoPrizes>(parseResults)[0];
                const { day, month } = extractDayMonthFromTitle(
                  latestResults.title,
                );

                console.log(
                  `Attempting to update North results for session date: ${latestSession.date_release}`,
                );
                console.log(
                  `Latest RSS result date - Day: ${day}, Month: ${month}`,
                );

                if (!latestResults) {
                  console.log(
                    `Warning: No North results found in RSS feed for attempt ${attempt + 1}`,
                  );
                  return;
                }

                if (
                  new Date(latestSession.date_release).getDate() === day &&
                  new Date(latestSession.date_release).getMonth() + 1 === month
                ) {
                  const updatedResults = await this.commandBus.execute<
                    UpdateResultsCommand,
                    TUpdateResultsResponse
                  >(new UpdateResultsCommand(latestSession.id, latestResults));
                  if (!!updatedResults.updatedNorthResults) {
                    await this.rmqPubSubService.publish(
                      resultsUpdateDestination,
                      {
                        sessionId: latestSession.id,
                        lottoArea: ELottoArea.north_vn,
                      } as ResultsUpdatedDTO,
                    );
                    clearInterval(attemptToUpdateNorthResults);
                    return;
                  }
                } else {
                  console.log(
                    `Date mismatch - Session date: ${new Date(latestSession.date_release).getDate()}/${new Date(latestSession.date_release).getMonth() + 1}, RSS result date: ${day}/${month}`,
                  );
                }
              } catch (error) {
                console.log(`Error updating North results: ${error.message}`);
              } finally {
                attempt += 1;
                if (attempt >= 3) {
                  console.log(
                    `Maximum attempts (${attempt}) reached for North results update. Stopping interval.`,
                  );
                  clearInterval(attemptToUpdateNorthResults);
                }
              }
            },
            this.updateResultsInterval * 60 * 1000,
          );
        },
        '0',
        this.timeToUpdateNorthResults.minute,
        this.timeToUpdateNorthResults.hour,
        '*',
        '*',
        '0-6',
      );
      this.cronJobService.addCronJob(
        'update middle vn lotto results',
        async () => {
          let attempt: number = 0;
          const attemptToUpdateMiddleResults = setInterval(
            async () => {
              try {
                const latestSession = await this.queryBus.execute<
                  FindLatestSessionQuery,
                  TFindLatestSessionResponse
                >(new FindLatestSessionQuery());
                const middleResultsFromRss: string =
                  await this.httpService.retreiveDataFromApi(
                    httpMethods.get,
                    this.getMiddleVnResultsUrl,
                  );
                const parseResults: TLottoResult<TMiddleAreaDescription>[] =
                  await parseMidSouthLottoResults<TMiddleAreaDescription>(
                    middleResultsFromRss,
                  );
                const latestResults: TLottoResult<TMiddleAreaDescription> =
                  sortResultsByLinkDate<TMiddleAreaDescription>(
                    parseResults,
                  )[0];
                const { day, month } = extractDayMonthFromTitle(
                  latestResults.title,
                );

                console.log(
                  `Attempting to update Middle results for session date: ${latestSession.date_release}`,
                );

                if (!latestResults) {
                  console.log(
                    `Warning: No Middle results found in RSS feed for attempt ${attempt + 1}`,
                  );
                  return;
                }

                console.log(
                  `Latest Middle RSS result date - Day: ${day}, Month: ${month}`,
                );

                if (
                  new Date(latestSession.date_release).getDate() === day &&
                  new Date(latestSession.date_release).getMonth() + 1 === month
                ) {
                  const updatedResults = await this.commandBus.execute<
                    UpdateResultsCommand,
                    TUpdateResultsResponse
                  >(
                    new UpdateResultsCommand(
                      latestSession.id,
                      null,
                      latestResults,
                      null,
                    ),
                  );
                  if (!!updatedResults.updatedMiddleResults) {
                    await this.rmqPubSubService.publish(
                      resultsUpdateDestination,
                      {
                        sessionId: latestSession.id,
                        lottoArea: ELottoArea.middle_vn,
                      } as ResultsUpdatedDTO,
                    );
                    clearInterval(attemptToUpdateMiddleResults);
                    return;
                  }
                } else {
                  console.log(
                    `Date mismatch for Middle results - Session date: ${new Date(latestSession.date_release).getDate()}/${new Date(latestSession.date_release).getMonth() + 1}, RSS result date: ${day}/${month}`,
                  );
                }
              } catch (error) {
                console.log(`Error updating Middle results: ${error.message}`);
              } finally {
                attempt += 1;
                if (attempt >= 3) {
                  console.log(
                    `Maximum attempts (${attempt}) reached for Middle results update. Stopping interval.`,
                  );
                  clearInterval(attemptToUpdateMiddleResults);
                }
              }
            },
            this.updateResultsInterval * 60 * 1000,
          );
        },
        '0',
        this.timeToUpdateMiddleResults.minute,
        this.timeToUpdateMiddleResults.hour,
        '*',
        '*',
        '0-6',
      );
      this.cronJobService.addCronJob(
        'update south vn lotto results',
        async () => {
          let attempt: number = 0;
          const attemptToUpdateSouthResults = setInterval(
            async () => {
              try {
                const latestSession = await this.queryBus.execute<
                  FindLatestSessionQuery,
                  TFindLatestSessionResponse
                >(new FindLatestSessionQuery());
                const southResultsFromRss: string =
                  await this.httpService.retreiveDataFromApi(
                    httpMethods.get,
                    this.getSouthVnResultsUrl,
                  );
                const parseResults: TLottoResult<TSouthAreaDescription>[] =
                  await parseMidSouthLottoResults<TSouthAreaDescription>(
                    southResultsFromRss,
                  );
                const latestResults: TLottoResult<TSouthAreaDescription> =
                  sortResultsByLinkDate<TSouthAreaDescription>(parseResults)[0];
                const { day, month } = extractDayMonthFromTitle(
                  latestResults.title,
                );

                console.log(
                  `Attempting to update South results for session date: ${latestSession.date_release}`,
                );

                if (!latestResults) {
                  console.log(
                    `Warning: No South results found in RSS feed for attempt ${attempt + 1}`,
                  );
                  return;
                }

                console.log(
                  `Latest South RSS result date - Day: ${day}, Month: ${month}`,
                );

                if (
                  new Date(latestSession.date_release).getDate() === day &&
                  new Date(latestSession.date_release).getMonth() + 1 === month
                ) {
                  const updatedResults = await this.commandBus.execute<
                    UpdateResultsCommand,
                    TUpdateResultsResponse
                  >(
                    new UpdateResultsCommand(
                      latestSession.id,
                      null,
                      null,
                      latestResults,
                    ),
                  );
                  if (!!updatedResults.updatedSouthResults) {
                    await this.rmqPubSubService.publish(
                      resultsUpdateDestination,
                      {
                        sessionId: latestSession.id,
                        lottoArea: ELottoArea.south_vn,
                      } as ResultsUpdatedDTO,
                    );
                    clearInterval(attemptToUpdateSouthResults);
                    return;
                  }
                } else {
                  console.log(
                    `Date mismatch for South results - Session date: ${new Date(latestSession.date_release).getDate()}/${new Date(latestSession.date_release).getMonth() + 1}, RSS result date: ${day}/${month}`,
                  );
                }
              } catch (error) {
                console.log(`Error updating South results: ${error.message}`);
              } finally {
                attempt += 1;
                if (attempt >= 3) {
                  console.log(
                    `Maximum attempts (${attempt}) reached for South results update. Stopping interval.`,
                  );
                  clearInterval(attemptToUpdateSouthResults);
                }
              }
            },
            this.updateResultsInterval * 60 * 1000,
          );
        },
        '0',
        this.timeToUpdateSouthResults.minute,
        this.timeToUpdateSouthResults.hour,
        '*',
        '*',
        '0-6',
      );
    } catch (error) {
      console.log(
        `result controller add cron job error: ${getErrorMessage(error)}`,
      );
    }
  }
}
