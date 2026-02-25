import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  OnModuleInit,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CustomCronJobService } from 'src/global/custom-cron-job/custom-cron-job.service';
import { CustomHttpService } from 'src/global/custom-http/custom-http.service';
import { FindLatestSessionQuery } from './cqrs/querys/impl';
import { TFindLatestSessionResponse } from './cqrs/querys/handlers';
import { CloseSessionCommand, NewSessionCommand } from './cqrs/commands/impl';
import {
  TCloseSessionResponse,
  TNewSessionResponse,
} from './cqrs/commands/handlers';
import { httpMethods } from 'src/global/custom-http/types';
import {
  compareDateByDayMonthYear,
  extractDayMonthFromTitle,
  getErrorMessage,
  newDateFromDayMonth,
  parseNorthLottoResults,
  sortResultsByLinkDate,
} from 'src/common/utils';
import {
  dayToMiddleVnBroadcaster,
  dayToNorthVnBroadcaster,
  dayToSouthVnBroadcaster,
  ELottoArea,
  ELottoSessionStatus,
  TLottoResult,
  TNorthLottoPrizes,
} from 'src/common/types';
import { EUserRole, Roles } from 'src/common/constants';
import { ActiveGuard, RolesGuard } from 'src/common/guards';
import { LottoSessionService } from 'src/lotto/services';
import { SuccessResponseDto } from 'src/common/dtos';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LottoSession } from 'src/global/custom-type-orm/entities';
import { PaginationResponse } from 'src/global/custom-type-orm/types';

@Controller('session')
export class SessionController implements OnModuleInit {
  private getNorthVnResultsUrl: string;
  private timeToCloseNorthVn: { hour: string; minute: string };
  private timeToCloseMiddleVn: { hour: string; minute: string };
  private timeToCloseSouthVn: { hour: string; minute: string };
  private timeToCreateNewSession: { hour: string; minute: string };

  constructor(
    @Inject(ConfigService) private configService: ConfigService,
    @Inject(CustomCronJobService) private cronJobService: CustomCronJobService,
    @Inject(CustomHttpService) private httpService: CustomHttpService,
    @Inject(LottoSessionService)
    private lottoSessionService: LottoSessionService,
    @Inject(QueryBus) private queryBus: QueryBus,
    @Inject(CommandBus) private commandBus: CommandBus,
  ) {
    this.getNorthVnResultsUrl = configService.get<string>(
      'lottoResultsApi.northVn',
    );
    this.timeToCreateNewSession = {
      hour: configService.get<string>('timeToCreateNewSession.hour'),
      minute: configService.get<string>('timeToCreateNewSession.minute'),
    }; // gio tao lai session 19:00
    this.timeToCloseNorthVn = {
      hour: configService.get<string>('timeToCloseNorthVn.hour'),
      minute: configService.get<string>('timeToCloseNorthVn.minute'),
    }; // gio bat dau quay 18:15
    this.timeToCloseMiddleVn = {
      hour: configService.get<string>('timeToCloseMiddleVn.hour'),
      minute: configService.get<string>('timeToCloseMiddleVn.minute'),
    }; // gio bat dau quay 17:15
    this.timeToCloseSouthVn = {
      hour: configService.get<string>('timeToCloseSouthVn.hour'),
      minute: configService.get<string>('timeToCloseSouthVn.minute'),
    }; // gio bat dau quay 16:15
    console.log(
      `time to create new session: ${this.timeToCreateNewSession.hour}:${this.timeToCreateNewSession.minute}`,
    );
    console.log(
      `time to close north vn: ${this.timeToCloseNorthVn.hour}:${this.timeToCloseNorthVn.minute}`,
    );
    console.log(
      `time to close middle vn: ${this.timeToCloseMiddleVn.hour}:${this.timeToCloseMiddleVn.minute}`,
    );
    console.log(
      `time to close south vn: ${this.timeToCloseSouthVn.hour}:${this.timeToCloseSouthVn.minute}`,
    );
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get sessions' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Get sessions successfully',
    type: PaginationResponse<LottoSession>,
    isArray: true,
  })
  async getSessions(
    @Query('page', ParseIntPipe) page: number,
    @Query('limit', ParseIntPipe) limit: number,
  ) {
    const sessions = await this.lottoSessionService.getSessions(limit, page);
    return new SuccessResponseDto(HttpStatus.OK, sessions);
  }

  @Get('latest')
  @Roles(EUserRole.user)
  @UseGuards(RolesGuard, ActiveGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get latest session' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Get latest session successfully',
    type: LottoSession,
    isArray: true,
  })
  async getLatestSession() {
    return new SuccessResponseDto(
      HttpStatus.OK,
      await this.queryBus.execute<
        FindLatestSessionQuery,
        TFindLatestSessionResponse
      >(new FindLatestSessionQuery()),
    );
  }

  @Get('broadcasters-by-day')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get latest session' })
  @ApiResponse({
    status: HttpStatus.OK,
    type: LottoSession,
  })
  getBroadcastersByDay() {
    return new SuccessResponseDto(HttpStatus.OK, {
      dayToNorthVnBroadcaster,
      dayToMiddleVnBroadcaster,
      dayToSouthVnBroadcaster,
    });
  }

  private async closeAllSessionIfNotCloseYet(session: LottoSession) {
    if (session?.north_vn_status !== ELottoSessionStatus.close)
      session = await this.commandBus.execute<
        CloseSessionCommand,
        TCloseSessionResponse
      >(new CloseSessionCommand(session.id, ELottoArea.north_vn));

    if (session?.middle_vn_status !== ELottoSessionStatus.close)
      session = await this.commandBus.execute<
        CloseSessionCommand,
        TCloseSessionResponse
      >(new CloseSessionCommand(session.id, ELottoArea.middle_vn));

    if (session?.south_vn_status !== ELottoSessionStatus.close)
      session = await this.commandBus.execute<
        CloseSessionCommand,
        TCloseSessionResponse
      >(new CloseSessionCommand(session.id, ELottoArea.south_vn));
  }

  private async getLatestDayMonthFromRss() {
    const northResultsFromRss: string =
      await this.httpService.retreiveDataFromApi(
        httpMethods.get,
        this.getNorthVnResultsUrl,
      );
    const parseResults = await parseNorthLottoResults(northResultsFromRss);
    const latestResults: TLottoResult<TNorthLottoPrizes> =
      sortResultsByLinkDate<TNorthLottoPrizes>(parseResults)[0];
    return extractDayMonthFromTitle(latestResults.title);
  }

  private calculateNextDate(currentDate: Date): { day: number; month: number } {
    const nextDate = new Date(currentDate);
    nextDate.setDate(currentDate.getDate() + 1);

    return {
      day: nextDate.getDate(),
      month: nextDate.getMonth() + 1,
    };
  }

  private async determineNextSessionDate(
    latestSession: LottoSession | null,
  ): Promise<{ day: number; month: number } | null> {
    try {
      // Get latest result from RSS
      const { day, month } = await this.getLatestDayMonthFromRss();
      const rssDate = newDateFromDayMonth(day, month);
      const nextDate = this.calculateNextDate(rssDate);

      // If we have a latest session, verify we're not creating duplicates
      if (latestSession?.date_release) {
        const latestSessionDate = new Date(latestSession.date_release);

        if (
          compareDateByDayMonthYear(
            newDateFromDayMonth(nextDate.day, nextDate.month),
            latestSessionDate,
          ) <= 0
        ) {
          console.log(
            'No new lottery event available yet. Skipping session creation.',
          );
          return null;
        }
      }

      return nextDate;
    } catch (error) {
      console.warn(`Failed to get date from RSS: ${getErrorMessage(error)}`);
      return null; // Don't create session if we can't verify with RSS
    }
  }

  async onModuleInit() {
    setTimeout(async () => {
      try {
        const latestSession = await this.queryBus.execute<
          FindLatestSessionQuery,
          TFindLatestSessionResponse
        >(new FindLatestSessionQuery());

        const nextSessionDate =
          await this.determineNextSessionDate(latestSession);

        // Only create session if we have a valid next date
        if (nextSessionDate) {
          if (latestSession?.id) {
            await this.closeAllSessionIfNotCloseYet(latestSession);
          }

          const newSession = await this.commandBus.execute<
            NewSessionCommand,
            TNewSessionResponse
          >(new NewSessionCommand(nextSessionDate));

          console.log(
            `session for ${new Date(newSession?.date_release)} has created`,
          );
        }
      } catch (error) {
        console.error(
          `insert primitive session cause error: ${getErrorMessage(error)}`,
        );
      }
    }, 500);

    try {
      this.cronJobService.addCronJob(
        'close north vn lotto status',
        async () => {
          const latestSession = await this.queryBus.execute<
            FindLatestSessionQuery,
            TFindLatestSessionResponse
          >(new FindLatestSessionQuery());
          const closedSession = await this.commandBus.execute<
            CloseSessionCommand,
            TCloseSessionResponse
          >(new CloseSessionCommand(latestSession.id, ELottoArea.north_vn));
          console.log(
            `close session for ${ELottoArea.north_vn} ${closedSession.north_vn_status ? 'success' : 'failed'} | ${closedSession.date_release}`,
          );
        },
        '0', // seconds
        this.timeToCloseNorthVn.minute,
        this.timeToCloseNorthVn.hour,
        '*', // dayOfMonth
        '*', // month
        '0-6', // dayOfWeek
      ); // close north vn lotto status
      this.cronJobService.addCronJob(
        'close middle vn lotto status',
        async () => {
          const latestSession = await this.queryBus.execute<
            FindLatestSessionQuery,
            TFindLatestSessionResponse
          >(new FindLatestSessionQuery());
          const closedSession = await this.commandBus.execute<
            CloseSessionCommand,
            TCloseSessionResponse
          >(new CloseSessionCommand(latestSession.id, ELottoArea.middle_vn));
          console.log(
            `close session for ${ELottoArea.middle_vn} ${closedSession.middle_vn_status ? 'success' : 'failed'} | ${closedSession.date_release}`,
          );
        },
        '0',
        this.timeToCloseMiddleVn.minute,
        this.timeToCloseMiddleVn.hour,
        '*',
        '*',
        '0-6',
      ); // close middle vn lotto status
      this.cronJobService.addCronJob(
        'close south vn lotto status',
        async () => {
          const latestSession = await this.queryBus.execute<
            FindLatestSessionQuery,
            TFindLatestSessionResponse
          >(new FindLatestSessionQuery());
          const closedSession = await this.commandBus.execute<
            CloseSessionCommand,
            TCloseSessionResponse
          >(new CloseSessionCommand(latestSession.id, ELottoArea.south_vn));
          console.log(
            `close session for ${ELottoArea.south_vn} ${closedSession.south_vn_status ? 'success' : 'failed'} | ${closedSession.date_release}`,
          );
        },
        '0',
        this.timeToCloseSouthVn.minute,
        this.timeToCloseSouthVn.hour,
        '*',
        '*',
        '0-6',
      ); // close south vn lotto status
      this.cronJobService.addCronJob(
        'create new session',
        async () => {
          try {
            let latestSession = await this.queryBus.execute<
              FindLatestSessionQuery,
              TFindLatestSessionResponse
            >(new FindLatestSessionQuery());

            // First ensure all areas are closed
            if (latestSession) {
              await this.closeAllSessionIfNotCloseYet(latestSession);

              // Refresh latest session after closing
              latestSession = await this.queryBus.execute<
                FindLatestSessionQuery,
                TFindLatestSessionResponse
              >(new FindLatestSessionQuery());
            }

            // Only proceed if all areas are closed
            if (
              !latestSession ||
              (latestSession.north_vn_status === ELottoSessionStatus.close &&
                latestSession.middle_vn_status === ELottoSessionStatus.close &&
                latestSession.south_vn_status === ELottoSessionStatus.close)
            ) {
              const nextSessionDate =
                await this.determineNextSessionDate(latestSession);

              // Only create session if we have a valid next date from RSS
              if (nextSessionDate) {
                const newSession = await this.commandBus.execute<
                  NewSessionCommand,
                  TNewSessionResponse
                >(new NewSessionCommand(nextSessionDate));

                console.log(
                  `session for ${new Date(newSession?.date_release)} has created`,
                );
              } else {
                console.log(
                  'No new lottery event available. Waiting for next RSS update.',
                );
              }
            } else {
              console.log(
                `Current session ${new Date(latestSession.date_release)} is not fully closed yet`,
              );
            }
          } catch (error) {
            console.error(
              `Failed to create new session: ${getErrorMessage(error)}`,
            );
          }
        },
        '0',
        this.timeToCreateNewSession.minute,
        this.timeToCreateNewSession.hour,
        '*',
        '*',
        '0-6',
      );
    } catch (error) {
      console.log(
        `session controller cron job error: ${getErrorMessage(error)}`,
      );
    }
  }
}
