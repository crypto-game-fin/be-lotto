import { instanceToPlain, plainToInstance } from 'class-transformer';
import { TCreditId, TLottoUserId, TPaymentId, TUserId } from 'src/common/types';
import { LottoUser } from 'src/global/custom-type-orm/entities';
import { RedisService } from 'src/global/redis/redis.service';

export abstract class LottoUserRedis {
  constructor(protected redisService: RedisService) {}
  // key: `lotto-user:by-user-id:${userId}` | value: LottoUserRedis
  // key: `lotto-user:by-payment-id:${paymentId}` | value: LottoUserRediss
  // key: `lotto-user:by-credit-id:${creditId}` | value: LottoUserRedis
  async setLottoUserRedis(
    user: LottoUser,
    userId?: TLottoUserId,
    paymentId?: TPaymentId,
    creditId?: TCreditId,
  ): Promise<{ byUserId: string; byPaymentId: string; byCreditId: string }> {
    const plainClass = instanceToPlain<LottoUser>(user);
    const userJson = JSON.stringify(plainClass);
    let byUserId: string, byPaymentId: string, byCreditId: string;
    if (userId)
      byUserId = await this.redisService.sSet(
        `lotto-user:by-user-id:${userId}`,
        userJson,
      );

    if (paymentId)
      byPaymentId = await this.redisService.sSet(
        `lotto-user:by-payment-id:${paymentId}`,
        userJson,
      );
    if (creditId)
      byCreditId = await this.redisService.sSet(
        `lotto-user:by-credit-id:${creditId}`,
        userJson,
      );
    return { byUserId, byPaymentId, byCreditId };
  }
  async findLottoUserRedis(
    userId?: TUserId,
    paymentId?: TPaymentId,
    creditId?: TCreditId,
  ): Promise<LottoUser> {
    const key = userId
      ? `lotto-user:by-user-id:${userId}`
      : paymentId
        ? `lotto-user:by-payment-id:${paymentId}`
        : creditId
          ? `lotto-user:by-credit-id:${creditId}`
          : '';
    if (!key) return null;
    const userJson = (await this.redisService.sGet(key)) as string;
    if (!userJson) return null;
    const userParse = JSON.parse(userJson);
    return plainToInstance(LottoUser, userParse);
  }
  async delLottoUserRedis(
    userId?: TUserId,
    paymentId?: TPaymentId,
    creditId?: TCreditId,
  ): Promise<{ byUserId: number; byPaymentId: number; byCreditId: number }> {
    let byUserId: number, byPaymentId: number, byCreditId: number;
    if (userId)
      byUserId = await this.redisService.delKey(
        `lotto-user:by-user-id:${userId}`,
      );
    if (paymentId)
      byPaymentId = await this.redisService.delKey(
        `lotto-user:by-payment-id:${paymentId}`,
      );
    if (creditId)
      byCreditId = await this.redisService.delKey(
        `lotto-user:by-credit-id:${creditId}`,
      );
    return { byUserId, byPaymentId, byCreditId };
  }
}
