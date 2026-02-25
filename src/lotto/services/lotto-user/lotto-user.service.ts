import { Inject, Injectable } from '@nestjs/common';
import { TCreditId, TPaymentId, TLottoUserId, TUserId } from 'src/common/types';
import { getErrorMessage } from 'src/common/utils';
import { LottoUser } from 'src/global/custom-type-orm/entities';
import { WriteRepository } from 'src/global/custom-type-orm/repositories';
import { LottoUserRepository } from 'src/global/custom-type-orm/repositories/read-repo';
import { LottoUserRedis } from './lotto-user.redis';
import { RedisService } from 'src/global/redis/redis.service';

@Injectable()
export class LottoUserService extends LottoUserRedis {
  constructor(
    @Inject(WriteRepository) private writeRepo: WriteRepository,
    @Inject(LottoUserRepository)
    private LottoUserRepo: LottoUserRepository,
    @Inject(RedisService) protected redisService: RedisService,
  ) {
    super(redisService);
  }

  async insertUser(
    userId: TUserId,
    paymentId: TPaymentId,
    creditId: TCreditId,
  ): Promise<LottoUser> {
    const queryRunner = await this.writeRepo.newQueryRunner();
    queryRunner.startTransaction();
    try {
      const existingUser = await this.LottoUserRepo.findTheUser(
        userId,
        paymentId,
        creditId,
      );
      if (existingUser)
        throw Error(
          `user with userId:${userId} | paymentId:${paymentId} | creditId:${creditId} already exist`,
        );

      let newUser = new LottoUser();
      newUser.user_id = userId;
      newUser.payment_id = paymentId;
      newUser.credit_id = creditId;

      newUser = await queryRunner.manager.save(newUser);
      await queryRunner.commitTransaction();
      return newUser;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw Error(`insertUser cause error: ${getErrorMessage(error)}`);
    } finally {
      await queryRunner.release();
    }
  }

  async removeUser(id: TLottoUserId): Promise<LottoUser> {
    const queryRunner = await this.writeRepo.newQueryRunner();
    await queryRunner.startTransaction();
    try {
      let user = await this.LottoUserRepo.findById(id);
      if (!user) throw Error(`user:${id} does not exist`);
      user = await queryRunner.manager.remove(user);
      await queryRunner.commitTransaction();
      await this.delLottoUserRedis(
        user.user_id,
        user.payment_id,
        user.credit_id,
      );
      return user;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw Error(`removeUser cause error: ${getErrorMessage(error)}`);
    } finally {
      await queryRunner.release();
    }
  }

  async findLottoUser(
    userId?: TUserId,
    paymentId?: TPaymentId,
    creditId?: TCreditId,
  ): Promise<LottoUser> {
    let lottoUser = await this.findLottoUserRedis(userId, paymentId, creditId);
    if (!lottoUser) {
      lottoUser = await this.LottoUserRepo.findLottoUser(
        userId,
        paymentId,
        creditId,
      );
      if (!lottoUser) return null;
      await this.setLottoUserRedis(lottoUser, userId, paymentId, creditId);
    }
    return lottoUser;
  }
}
