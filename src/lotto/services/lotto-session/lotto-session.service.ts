import { forwardRef, Inject, Injectable } from '@nestjs/common';
import {
  LottoSessionRepository,
  WriteRepository,
} from 'src/global/custom-type-orm/repositories';
import { getErrorMessage, newDateFromDayMonth } from 'src/common/utils';
import {
  LottoSession,
  MiddleVnResults,
  NorthVnResults,
  SouthVnResults,
} from 'src/global/custom-type-orm/entities';
import {
  ELottoArea,
  ELottoSessionStatus,
  TLottoSessionId,
  dayToMiddleVnBroadcaster,
  dayToNorthVnBroadcaster,
  dayToSouthVnBroadcaster,
} from 'src/common/types';
import { LottoResultService } from '../lotto-result/lotto-result.service';
import { LottoSessionRedis } from './lotto-session.redis';
import { RedisService } from 'src/global/redis/redis.service';

@Injectable()
export class LottoSessionService extends LottoSessionRedis {
  constructor(
    @Inject(RedisService) protected redisService: RedisService,
    @Inject(WriteRepository) private writeRepo: WriteRepository,
    @Inject(LottoSessionRepository) private sessionRepo: LottoSessionRepository,
    @Inject(forwardRef(() => LottoResultService))
    private resultsService: LottoResultService,
  ) {
    super(redisService);
  }

  async findLatestSession(): Promise<LottoSession> {
    let latestSession = await this.findLatestSessionRedis();
    if (!latestSession) {
      latestSession = await this.sessionRepo.findLatestSession();
      await this.setLatestSessionRedis(latestSession);
    }
    return latestSession;
  }
  async findSessionById(sessionId: TLottoSessionId) {
    return this.sessionRepo.findSessionById(sessionId);
  }
  async getSessions(limit: number, page: number) {
    return this.sessionRepo.getSessions(limit, page);
  }

  async newSession(dateRelease: { day: number, month: number }): Promise<LottoSession> {
    const queryRunner = await this.writeRepo.newQueryRunner();
    await queryRunner.startTransaction();
    try {
      let newSession = new LottoSession();
      newSession.north_vn_status = ELottoSessionStatus.open;
      newSession.middle_vn_status = ELottoSessionStatus.open;
      newSession.south_vn_status = ELottoSessionStatus.open;
      newSession.date_release = newDateFromDayMonth(dateRelease.day, dateRelease.month, 0);
      newSession = await queryRunner.manager.save(newSession);
      const northResults: NorthVnResults[] = [];
      const middleResults: MiddleVnResults[] = [];
      const southResults: SouthVnResults[] = [];
      const northBroadCasters =
        dayToNorthVnBroadcaster[
        new Date(newSession.date_release).getDay() as
        | 0
        | 1
        | 2
        | 3
        | 4
        | 5
        | 6
        ];
      const middleBroadCasters =
        dayToMiddleVnBroadcaster[
        new Date(newSession.date_release).getDay() as
        | 0
        | 1
        | 2
        | 3
        | 4
        | 5
        | 6
        ];
      const southBroadCasters =
        dayToSouthVnBroadcaster[
        new Date(newSession.date_release).getDay() as
        | 0
        | 1
        | 2
        | 3
        | 4
        | 5
        | 6
        ];

      for (let i = 0; i < northBroadCasters.length; i++) {
        const newNorthVnResults = await this.resultsService.newNorthVnResults(
          queryRunner,
          newSession,
          northBroadCasters[i],
          newSession.date_release,
        );
        northResults.push(newNorthVnResults);
      }
      for (let i = 0; i < middleBroadCasters.length; i++) {
        const newMiddleVnResults = await this.resultsService.newMiddleVnResults(
          queryRunner,
          newSession,
          middleBroadCasters[i],
          newSession.date_release,
        );
        middleResults.push(newMiddleVnResults);
      }
      for (let i = 0; i < southBroadCasters.length; i++) {
        const newSouthVnResults = await this.resultsService.newSouthVnResults(
          queryRunner,
          newSession,
          southBroadCasters[i],
          newSession.date_release,
        );
        southResults.push(newSouthVnResults);
      }
      newSession.north_vn_results = northResults;
      newSession.middle_vn_results = middleResults;
      newSession.south_vn_results = southResults;
      newSession = await queryRunner.manager.save(newSession);
      await queryRunner.commitTransaction();
      await this.delLatestSessionRedis();
      return newSession;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw Error(`insert new session cause error: ${getErrorMessage(error)}`);
    } finally {
      await queryRunner.release();
    }
  }
  async removeSession(sessionId: TLottoSessionId): Promise<LottoSession> {
    const queryRunner = await this.writeRepo.newQueryRunner();
    await queryRunner.startTransaction();
    try {
      const repo = queryRunner.manager.getRepository(LottoSession);
      const existingSession = await repo.findOne({
        relations: {
          north_vn_results: true,
          middle_vn_results: true,
          south_vn_results: true,
        },
        where: { id: sessionId },
      });
      if (!existingSession) throw Error(`session: ${sessionId} does not exist`);

      const removedSession = await repo.remove(existingSession);
      await queryRunner.commitTransaction();
      await this.delLatestSessionRedis();
      return removedSession;
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();
      throw Error(getErrorMessage(error));
    } finally {
      await queryRunner.release();
    }
  }
  async closeSessionByLottoArea(
    sessionId: TLottoSessionId,
    lottoArea: ELottoArea,
  ) {
    const queryRunner = await this.writeRepo.newQueryRunner();
    await queryRunner.startTransaction();
    try {
      const repo = queryRunner.manager.getRepository(LottoSession);
      let session = await repo.findOne({
        relations: {
          north_vn_results: true,
          middle_vn_results: true,
          south_vn_results: true,
        },
        where: { id: sessionId },
      });

      switch (lottoArea) {
        case ELottoArea.north_vn:
          session.north_vn_status = ELottoSessionStatus.close;
          break;
        case ELottoArea.middle_vn:
          session.middle_vn_status = ELottoSessionStatus.close;
          break;
        case ELottoArea.south_vn:
          session.south_vn_status = ELottoSessionStatus.close;
          break;
      }

      session = await queryRunner.manager.save(session);
      await queryRunner.commitTransaction();

      await this.delLatestSessionRedis();
      return session;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw Error(`closeSession cause error: ${getErrorMessage(error)}`);
    } finally {
      await queryRunner.release();
    }
  }

  async getUnUpdatedSessions() {
    return this.sessionRepo.getUnUpdatedSessions();
  }
}
