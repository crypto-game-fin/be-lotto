import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ELottoArea,
  ELottoSessionStatus,
  EMiddleVnBroadcaster,
  ENorthVnBroadcaster,
  ESouthVnBroadcaster,
  TBetId,
  TLottoSessionId,
  TLottoUserId,
  TMiddleVnBetId,
  TMiddleVnChosenBet,
  TNorthVnBetId,
  TNorthVnChosenBet,
  TSouthVnBetId,
  TSouthVnChosenBet,
  TSupportFiatCurrencies,
  TTransactionCreditId,
  middlePointPrices,
  northPointPrices,
  southPointPrices,
} from 'src/common/types';
import {
  bnMinusBy,
  bnMultipliedBy,
  getErrorMessage,
  isPositiveNumber,
} from 'src/common/utils';
import {
  LottoSession,
  LottoUser,
  MiddleVnBet,
  NorthVnBet,
  SouthVnBet,
} from 'src/global/custom-type-orm/entities';
import {
  MiddleVnBetRepository,
  NorthVnBetRepository,
  SouthVnBetRepository,
  WriteRepository,
} from 'src/global/custom-type-orm/repositories';
import { LottoBetRedis } from './lotto-bet.redis';
import { RedisService } from 'src/global/redis/redis.service';
import {
  isMiddleVnBetValid,
  isNorthVnBetValid,
  isSouthVnBetValid,
} from 'src/common/utils/calculate-winner';
import { ExchangeRateService } from '../exchange-rate/exchange-rate.service';

@Injectable()
export class LottoBetService extends LottoBetRedis {
  private fee: number;
  constructor(
    @Inject(ExchangeRateService)
    private exchangeRateService: ExchangeRateService,
    @Inject(RedisService) protected redisService: RedisService,
    @Inject(ConfigService) private configService: ConfigService,
    @Inject(WriteRepository) private writeRepo: WriteRepository,
    @Inject(NorthVnBetRepository) private northBetRepo: NorthVnBetRepository,
    @Inject(MiddleVnBetRepository) private middleBetRepo: MiddleVnBetRepository,
    @Inject(SouthVnBetRepository) private southVnBethRepo: SouthVnBetRepository,
  ) {
    super(redisService);
    this.fee = configService.get<number>('game.betFeePercent') / 100;
  }

  public async newNorthVnBet(
    user: LottoUser,
    session: LottoSession,
    isMainnet: boolean,
    fiatType: TSupportFiatCurrencies,
    betReceiptId: TTransactionCreditId,
    broadcasters: ENorthVnBroadcaster[],
    chosenBets: TNorthVnChosenBet[],
  ): Promise<NorthVnBet[]> {
    const queryRunner = await this.writeRepo.newQueryRunner();
    await queryRunner.startTransaction();
    try {
      const broadcasterList = session.north_vn_results.map((results) => {
        return results.broadcaster;
      });

      if (
        broadcasters.some(
          (broadcaster) => !broadcasterList.includes(broadcaster),
        )
      )
        throw Error(`broadcaster for ${ELottoArea.north_vn} invalid`);

      if (
        chosenBets.some(
          (chosenBet) =>
            !isNorthVnBetValid(chosenBet.betOption, chosenBet.numbers),
        )
      )
        throw Error(`bet for ${ELottoArea.north_vn} invalid`);

      if (session.north_vn_status === ELottoSessionStatus.close)
        throw Error(`session:${session.id} already close`);

      let newBets: NorthVnBet[] = [];

      for (let i = 0; i < broadcasters.length; i++) {
        const broadcaster = broadcasters[i];
        for (let j = 0; j < chosenBets.length; j++) {
          const chosenBet = chosenBets[j];
          const pointPrice = northPointPrices[chosenBet.betOption];
          const betAmountInVnd = bnMultipliedBy(chosenBet.betPoint, pointPrice);
          const betAmount = await this.exchangeRateService.convertCurrency(
            betAmountInVnd,
            'vnd',
            fiatType,
          );

          const newBet = new NorthVnBet();
          newBet.lotto_user = user;
          newBet.lotto_session = session;
          newBet.fiat_type = fiatType;
          newBet.is_mainnet = isMainnet;
          newBet.bet_receipt_id = betReceiptId;
          newBet.bet_amount = betAmount;
          newBet.broadcaster = broadcaster;
          newBet.bet_option = chosenBet.betOption;
          newBet.chosen_number = chosenBet.numbers;
          newBet.bet_points = chosenBet.betPoint;
          newBet.is_settle = false;
          newBets.push(newBet);
        }
      }

      newBets = await queryRunner.manager.save(newBets);
      this.delBetsBySessionIdRedis(isMainnet, session.id, ELottoArea.north_vn);
      await queryRunner.commitTransaction();
      return newBets;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw Error(`newNorthVnBet cause error: ${getErrorMessage(error)}`);
    } finally {
      await queryRunner.release();
    }
  }

  public async newMiddleVnBet(
    user: LottoUser,
    session: LottoSession,
    isMainnet: boolean,
    fiatType: TSupportFiatCurrencies,
    betReceiptId: TTransactionCreditId,
    broadcasters: EMiddleVnBroadcaster[],
    chosenBets: TMiddleVnChosenBet[],
  ): Promise<MiddleVnBet[]> {
    const queryRunner = await this.writeRepo.newQueryRunner();
    await queryRunner.startTransaction();
    try {
      const broadcasterList = session.middle_vn_results.map((results) => {
        return results.broadcaster;
      });

      if (
        broadcasters.some(
          (broadcaster) => !broadcasterList.includes(broadcaster),
        )
      )
        throw Error(`broadcaster for ${ELottoArea.middle_vn} invalid`);

      if (
        chosenBets.some(
          (chosenBet) =>
            !isMiddleVnBetValid(chosenBet.betOption, chosenBet.numbers),
        )
      )
        throw Error(`bet for ${ELottoArea.middle_vn} invalid`);

      if (session.middle_vn_status === ELottoSessionStatus.close)
        throw Error(`session:${session.id} already close`);

      let newBets: MiddleVnBet[] = [];

      for (let i = 0; i < broadcasters.length; i++) {
        const broadcaster = broadcasters[i];
        for (let j = 0; j < chosenBets.length; j++) {
          const chosenBet = chosenBets[j];
          const pointPrice = middlePointPrices[chosenBet.betOption];
          const betAmountInVnd = bnMultipliedBy(chosenBet.betPoint, pointPrice);
          const betAmount = await this.exchangeRateService.convertCurrency(
            betAmountInVnd,
            'vnd',
            fiatType,
          );

          const newBet = new MiddleVnBet();
          newBet.lotto_user = user;
          newBet.lotto_session = session;
          newBet.is_mainnet = isMainnet;
          newBet.fiat_type = fiatType;
          newBet.bet_receipt_id = betReceiptId;
          newBet.bet_amount = betAmount;
          newBet.broadcaster = broadcaster;
          newBet.bet_option = chosenBet.betOption;
          newBet.chosen_number = chosenBet.numbers;
          newBet.bet_points = chosenBet.betPoint;
          newBet.is_settle = false;
          newBets.push(newBet);
        }
      }

      newBets = await queryRunner.manager.save(newBets);
      await queryRunner.commitTransaction();
      this.delBetsBySessionIdRedis(isMainnet, session.id, ELottoArea.middle_vn);
      return newBets;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw Error(`newMiddleVnBet cause erro: ${getErrorMessage(error)}`);
    } finally {
      await queryRunner.release();
    }
  }

  public async newSouthVnBet(
    user: LottoUser,
    session: LottoSession,
    isMainnet: boolean,
    fiatType: TSupportFiatCurrencies,
    betReceiptId: TTransactionCreditId,
    broadcasters: ESouthVnBroadcaster[],
    chosenBets: TSouthVnChosenBet[],
  ): Promise<SouthVnBet[]> {
    const queryRunner = await this.writeRepo.newQueryRunner();
    await queryRunner.startTransaction();
    try {
      const broadcasterList = session.south_vn_results.map((results) => {
        return results.broadcaster;
      });

      if (
        broadcasters.some(
          (broadcaster) => !broadcasterList.includes(broadcaster),
        )
      )
        throw Error(`broadcaster for ${ELottoArea.south_vn} invalid`);

      if (
        chosenBets.some(
          (chosenBet) =>
            !isSouthVnBetValid(chosenBet.betOption, chosenBet.numbers),
        )
      )
        throw Error(`bet for ${ELottoArea.south_vn} invalid`);

      if (session.south_vn_status === ELottoSessionStatus.close)
        throw Error(`session:${session.id} already close`);

      let newBets: SouthVnBet[] = [];

      for (let i = 0; i < broadcasters.length; i++) {
        const broadcaster = broadcasters[i];
        for (let j = 0; j < chosenBets.length; j++) {
          const chosenBet = chosenBets[j];
          const pointPrice = southPointPrices[chosenBet.betOption];
          const betAmountInVnd = bnMultipliedBy(chosenBet.betPoint, pointPrice);
          const betAmount = await this.exchangeRateService.convertCurrency(
            betAmountInVnd,
            'vnd',
            fiatType,
          );

          const newBet = new SouthVnBet();
          newBet.lotto_user = user;
          newBet.lotto_session = session;
          newBet.is_mainnet = isMainnet;
          newBet.fiat_type = fiatType;
          newBet.bet_receipt_id = betReceiptId;
          newBet.bet_amount = betAmount;
          newBet.broadcaster = broadcaster;
          newBet.bet_option = chosenBet.betOption;
          newBet.chosen_number = chosenBet.numbers;
          newBet.bet_points = chosenBet.betPoint;
          newBet.is_settle = false;
          newBets.push(newBet);
        }
      }

      newBets = await queryRunner.manager.save(newBets);
      await queryRunner.commitTransaction();
      this.delBetsBySessionIdRedis(isMainnet, session.id, ELottoArea.south_vn);
      return newBets;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw Error(`newMiddleVnBet cause erro: ${getErrorMessage(error)}`);
    } finally {
      await queryRunner.release();
    }
  }

  public async deleteBetById(
    betId: TBetId,
    lottoArea: ELottoArea,
  ): Promise<NorthVnBet | SouthVnBet | MiddleVnBet> {
    const queryRunner = await this.writeRepo.newQueryRunner();
    await queryRunner.startTransaction();
    try {
      let existingBet: NorthVnBet | SouthVnBet | MiddleVnBet;
      if (lottoArea === ELottoArea.north_vn) {
        const betRepo = queryRunner.manager.getRepository(NorthVnBet);
        existingBet = await betRepo.findOne({ where: { id: betId } });
      } else if (lottoArea === ELottoArea.middle_vn) {
        const betRepo = queryRunner.manager.getRepository(MiddleVnBet);
        existingBet = await betRepo.findOne({ where: { id: betId } });
      } else if (lottoArea === ELottoArea.south_vn) {
        const betRepo = queryRunner.manager.getRepository(SouthVnBet);
        existingBet = await betRepo.findOne({ where: { id: betId } });
      }
      if (!existingBet) throw Error(`bet:${betId} does not exist`);
      const removedBet = await queryRunner.manager.remove(existingBet);
      await this.delBetsBySessionIdRedis(
        removedBet.is_mainnet,
        removedBet.lotto_session.id,
        lottoArea,
      );
      await queryRunner.commitTransaction();
      return removedBet;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw Error(`deleteBetById cause error: ${getErrorMessage(error)}`);
    } finally {
      await queryRunner.release();
    }
  }

  public async updateBet(
    lottoArea: ELottoArea,
    betId: TNorthVnBetId | TMiddleVnBetId | TSouthVnBetId,
    payOutAmount?: string,
    payoutReceiptId?: TTransactionCreditId,
  ): Promise<NorthVnBet | MiddleVnBet | SouthVnBet> {
    const queryRunner = await this.writeRepo.newQueryRunner();
    await queryRunner.startTransaction();
    try {
      const betRepo =
        lottoArea === ELottoArea.north_vn
          ? queryRunner.manager.getRepository(NorthVnBet)
          : lottoArea === ELottoArea.middle_vn
            ? queryRunner.manager.getRepository(MiddleVnBet)
            : lottoArea === ELottoArea.south_vn
              ? queryRunner.manager.getRepository(SouthVnBet)
              : null;
      if (!betRepo) throw Error(`cannot find bet repo for ${lottoArea}`);
      let bet = await betRepo.findOne({
        relations: {
          lotto_session: {
            north_vn_results: true,
            middle_vn_results: true,
            south_vn_results: true,
          },
          lotto_user: true,
        },
        where: { id: betId },
      });
      if (!bet) throw Error(`cannot find ${lottoArea} for ${betId}`);
      if (bet.is_settle)
        throw Error(`bet ${bet.bet_option}: ${bet.id} already settle`);

      if (!!payoutReceiptId && !!payOutAmount) {
        bet.fee_amount = isPositiveNumber(this.fee)
          ? bnMultipliedBy(payOutAmount, this.fee, 8)
          : '0';
        bet.payout_amount = isPositiveNumber(bet.fee_amount)
          ? bnMinusBy(payOutAmount, bet.fee_amount)
          : payOutAmount;

        bet.payout_receipt_id = payoutReceiptId;
      }

      bet.is_settle = true;

      bet = await queryRunner.manager.save(bet);

      await this.delBetsBySessionIdRedis(
        bet.is_mainnet,
        bet.lotto_session.id,
        lottoArea,
      );
      await queryRunner.commitTransaction();
      return bet;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw Error(`updateBet cause error: ${getErrorMessage(error)}`);
    } finally {
      await queryRunner.release();
    }
  }

  public async findBetsBySessionId(
    isMainnet: boolean,
    sessionId: TLottoSessionId,
    betArea: ELottoArea,
  ) {
    if (betArea == ELottoArea.north_vn) {
      let bets = await this.getBetsBySessionIdRedis<NorthVnBet[]>(
        isMainnet,
        sessionId,
        betArea,
      );
      if (!bets) {
        bets = await this.northBetRepo.findBetsBySessionId(
          isMainnet,
          sessionId,
        );
        await this.setBetsBySessionIdRedis(isMainnet, sessionId, betArea, bets);
      }
      return bets;
    } else if (betArea == ELottoArea.middle_vn) {
      let bets = await this.getBetsBySessionIdRedis<MiddleVnBet[]>(
        isMainnet,
        sessionId,
        betArea,
      );
      if (!bets) {
        bets = await this.middleBetRepo.findBetsBySessionId(
          isMainnet,
          sessionId,
        );
        await this.setBetsBySessionIdRedis(isMainnet, sessionId, betArea, bets);
      }
      return bets;
    } else if (betArea == ELottoArea.south_vn) {
      let bets = await this.getBetsBySessionIdRedis<SouthVnBet[]>(
        isMainnet,
        sessionId,
        betArea,
      );
      if (!bets) {
        bets = await this.southVnBethRepo.findBetsBySessionId(
          isMainnet,
          sessionId,
        );
        await this.setBetsBySessionIdRedis(isMainnet, sessionId, betArea, bets);
      }
      return bets;
    }
  }

  public async getNorthBetsByUserId(
    isMainnet: boolean,
    userId: TLottoUserId,
    limit: number,
    page: number,
  ) {
    return await this.northBetRepo.getBetsByGameUserId(
      isMainnet,
      userId,
      limit,
      page,
    );
  }

  public async getMiddleBetsByUserId(
    isMainnet: boolean,
    userId: TLottoUserId,
    limit: number,
    page: number,
  ) {
    return await this.middleBetRepo.getBetsByGameUserId(
      isMainnet,
      userId,
      limit,
      page,
    );
  }

  public async getSouthBetsByUserId(
    isMainnet: boolean,
    userId: TLottoUserId,
    limit: number,
    page: number,
  ) {
    return await this.southVnBethRepo.getBetsByGameUserId(
      isMainnet,
      userId,
      limit,
      page,
    );
  }
}
