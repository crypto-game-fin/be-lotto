import { forwardRef, Inject, Injectable } from '@nestjs/common';
import {
  EMiddleVnBroadcaster,
  ENorthVnBroadcaster,
  ESouthVnBroadcaster,
  TLottoResult,
  TLottoSessionId,
  TMiddleAreaDescription,
  TNorthLottoPrizes,
  TSouthAreaDescription,
} from 'src/common/types';
import { getErrorMessage } from 'src/common/utils';
import {
  LottoSession,
  MiddleVnResults,
  NorthVnResults,
  SouthVnResults,
} from 'src/global/custom-type-orm/entities';
import { WriteRepository } from 'src/global/custom-type-orm/repositories';
import { QueryRunner } from 'typeorm';
import { LottoSessionService } from '../lotto-session/lotto-session.service';

@Injectable()
export class LottoResultService {
  constructor(
    @Inject(WriteRepository) private writeRepo: WriteRepository,
    @Inject(forwardRef(() => LottoSessionService))
    private sessionService: LottoSessionService,
  ) {}

  async newNorthVnResults(
    queryRunner: QueryRunner,
    session: LottoSession,
    broadcaster: ENorthVnBroadcaster,
    dateRelease: Date,
  ) {
    try {
      const repo = queryRunner.manager.getRepository(NorthVnResults);
      const existingResults = await repo.find({
        relations: { lotto_session: true },
        where: { lotto_session: { id: session.id } },
      });
      if (existingResults && existingResults.length > 0)
        throw Error(`north results already exist for sessionId:${session.id}`);
      const newNorthResults = new NorthVnResults();
      newNorthResults.lotto_session = session;
      newNorthResults.broadcaster = broadcaster;
      newNorthResults.date_release = dateRelease;
      return await repo.save(newNorthResults);
    } catch (error) {
      throw Error(
        `insert newNorthVnResults cause error: ${getErrorMessage(error)}`,
      );
    }
  }
  async newMiddleVnResults(
    queryRunner: QueryRunner,
    session: LottoSession,
    broadcaster: EMiddleVnBroadcaster,
    dateRelease: Date,
  ) {
    try {
      const repo = queryRunner.manager.getRepository(MiddleVnResults);
      const existingResults = await repo.findOne({
        relations: { lotto_session: true },
        where: { lotto_session: { id: session.id }, broadcaster: broadcaster },
      });
      if (existingResults)
        throw Error(`middle results already exist for sessionId:${session.id}`);
      const newNorthResults = new MiddleVnResults();
      newNorthResults.lotto_session = session;
      newNorthResults.broadcaster = broadcaster;
      newNorthResults.date_release = dateRelease;
      return await repo.save(newNorthResults);
    } catch (error) {
      throw Error(
        `insert newMiddleVnResults cause error: ${getErrorMessage(error)}`,
      );
    }
  }
  async newSouthVnResults(
    queryRunner: QueryRunner,
    session: LottoSession,
    broadcaster: ESouthVnBroadcaster,
    dateRelease: Date,
  ) {
    try {
      const repo = queryRunner.manager.getRepository(SouthVnResults);
      const existingResults = await repo.findOne({
        relations: { lotto_session: true },
        where: { lotto_session: { id: session.id }, broadcaster: broadcaster },
      });
      if (existingResults)
        throw Error(`south results already exist for sessionId:${session.id}`);
      const newSouthResults = new SouthVnResults();
      newSouthResults.lotto_session = session;
      newSouthResults.broadcaster = broadcaster;
      newSouthResults.date_release = dateRelease;
      return await repo.save(newSouthResults);
    } catch (error) {
      throw Error(
        `insert newSouthVnResults cause error: ${getErrorMessage(error)}`,
      );
    }
  }

  async updateNorthVnResults(
    sessionId: TLottoSessionId,
    lottoResults: TLottoResult<TNorthLottoPrizes>,
  ) {
    const queryRunner = await this.writeRepo.newQueryRunner();
    await queryRunner.startTransaction();
    try {
      const repo = queryRunner.manager.getRepository(NorthVnResults);
      let results = await repo.find({
        relations: { lotto_session: true },
        where: { lotto_session: { id: sessionId } },
      });
      if (!results || results.length <= 0)
        throw Error(`north lotto results not exist for sessionId:${sessionId}`);
      results[0].special_prizes = lottoResults.description.ĐB;
      results[0].first_prizes = lottoResults.description['1'];
      results[0].second_prizes = lottoResults.description['2'];
      results[0].third_prizes = lottoResults.description['3'];
      results[0].fourth_prizes = lottoResults.description['4'];
      results[0].fifth_prizes = lottoResults.description['5'];
      results[0].sixth_prizes = lottoResults.description['6'];
      results[0].seventh_prizes = lottoResults.description['7'];
      results = await repo.save(results);

      await queryRunner.commitTransaction();
      await this.sessionService.delLatestSessionRedis();
      return results;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw Error(
        `updateNorthVnResults cause error: ${getErrorMessage(error)}`,
      );
    } finally {
      await queryRunner.release();
    }
  }
  async updateMiddleVnResults(
    sessionId: TLottoSessionId,
    lottoResults: TLottoResult<TMiddleAreaDescription>,
  ) {
    const queryRunner = await this.writeRepo.newQueryRunner();
    await queryRunner.startTransaction();
    try {
      const repo = queryRunner.manager.getRepository(MiddleVnResults);
      let results = await repo.find({
        relations: { lotto_session: true },
        where: { lotto_session: { id: sessionId } },
      });
      if (!results || results.length <= 0)
        throw Error(`north lotto results not exist for sessionId:${sessionId}`);

      for (let i = 0; i < results.length; i++) {
        for (const [broadcaster, prizes] of Object.entries(
          lottoResults.description,
        )) {
          if (results[i].broadcaster === broadcaster) {
            results[i].special_prizes = prizes.ĐB;
            results[i].first_prizes = prizes['1'];
            results[i].second_prizes = prizes['2'];
            results[i].third_prizes = prizes['3'];
            results[i].fourth_prizes = prizes['4'];
            results[i].fifth_prizes = prizes['5'];
            results[i].sixth_prizes = prizes['6'];
            results[i].seventh_prizes = prizes['7'];
            results[i].eighth_prizes = prizes['8'];
          }
        }
      }
      results = await repo.save(results);

      await queryRunner.commitTransaction();
      await this.sessionService.delLatestSessionRedis();
      return results;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw Error(
        `updateMiddleVnResults cause error: ${getErrorMessage(error)}`,
      );
    } finally {
      {
        await queryRunner.release();
      }
    }
  }
  async updateSouthVnResults(
    sessionId: TLottoSessionId,
    lottoResults: TLottoResult<TSouthAreaDescription>,
  ) {
    const queryRunner = await this.writeRepo.newQueryRunner();
    await queryRunner.startTransaction();
    try {
      const repo = queryRunner.manager.getRepository(SouthVnResults);
      let results = await repo.find({
        relations: { lotto_session: true },
        where: { lotto_session: { id: sessionId } },
      });
      if (!results || results.length <= 0)
        throw Error(`north lotto results not exist for sessionId:${sessionId}`);

      for (let i = 0; i < results.length; i++) {
        for (const [broadcaster, prizes] of Object.entries(
          lottoResults.description,
        )) {
          if (results[i].broadcaster === broadcaster) {
            results[i].special_prizes = prizes.ĐB;
            results[i].first_prizes = prizes['1'];
            results[i].second_prizes = prizes['2'];
            results[i].third_prizes = prizes['3'];
            results[i].fourth_prizes = prizes['4'];
            results[i].fifth_prizes = prizes['5'];
            results[i].sixth_prizes = prizes['6'];
            results[i].seventh_prizes = prizes['7'];
            results[i].eighth_prizes = prizes['8'];
          }
        }
      }
      results = await repo.save(results);

      await queryRunner.commitTransaction();
      await this.sessionService.delLatestSessionRedis();
      return results;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw Error(
        `updateSouthVnResults cause error: ${getErrorMessage(error)}`,
      );
    } finally {
      await queryRunner.release();
    }
  }
}
