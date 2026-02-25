import { ELottoArea, TLottoSessionId } from 'src/common/types';
import {
  MiddleVnBet,
  NorthVnBet,
  SouthVnBet,
} from 'src/global/custom-type-orm/entities';
import { RedisService } from 'src/global/redis/redis.service';

export abstract class LottoBetRedis {
  constructor(protected redisService: RedisService) {}

  private getBaseBetsBySessionIdKey(
    isMainnet: boolean,
    sessionId: TLottoSessionId,
    betArea: ELottoArea,
  ) {
    return `lotto.bet.${isMainnet ? 'mainnet' : 'testnet'}.${betArea == ELottoArea.north_vn ? 'north-vn' : betArea == ELottoArea.middle_vn ? 'middle-vn' : 'south-vn'}.by-session-id:${sessionId}`;
  }

  protected async setBetsBySessionIdRedis(
    isMainnet: boolean,
    sessionId: TLottoSessionId,
    betArea: ELottoArea,
    bets: NorthVnBet[] | MiddleVnBet[] | SouthVnBet[],
  ) {
    const betsJson = JSON.stringify(bets);
    return await this.redisService.sSet(
      this.getBaseBetsBySessionIdKey(isMainnet, sessionId, betArea),
      betsJson,
    );
  }

  protected async getBetsBySessionIdRedis<
    T extends NorthVnBet[] | MiddleVnBet[] | SouthVnBet[],
  >(isMainnet: boolean, sessionId: TLottoSessionId, betArea: ELottoArea) {
    const betsJson = (await this.redisService.sGet(
      this.getBaseBetsBySessionIdKey(isMainnet, sessionId, betArea),
    )) as string;
    if (!betsJson) return null;
    return JSON.parse(betsJson) as T;
  }

  protected async delBetsBySessionIdRedis(
    isMainnet: boolean,
    sessionId: TLottoSessionId,
    betArea: ELottoArea,
  ) {
    return this.redisService.delKey(
      this.getBaseBetsBySessionIdKey(isMainnet, sessionId, betArea),
    );
  }
}
