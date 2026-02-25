import { instanceToPlain, plainToInstance } from 'class-transformer';
import { LottoSession } from 'src/global/custom-type-orm/entities';
import { RedisService } from 'src/global/redis/redis.service';

export abstract class LottoSessionRedis {
  constructor(protected redisService: RedisService) {}
  private latestSessionKey = `lotto.lotto-session:latest-session`;

  protected async setLatestSessionRedis(session: LottoSession) {
    const plainClass = instanceToPlain<LottoSession>(session);
    const sessionJson = JSON.stringify(plainClass);
    return await this.redisService.sSet(this.latestSessionKey, sessionJson, {
      EX: 2 * 60 * 60,
    });
  }
  protected async findLatestSessionRedis(): Promise<LottoSession> {
    const sessionJson = (await this.redisService.sGet(
      this.latestSessionKey,
    )) as string;
    if (!sessionJson) return null;
    const sessionParse = JSON.parse(sessionJson);
    return plainToInstance(LottoSession, sessionParse);
  }
  async delLatestSessionRedis() {
    return await this.redisService.delKey(this.latestSessionKey);
  }
}
