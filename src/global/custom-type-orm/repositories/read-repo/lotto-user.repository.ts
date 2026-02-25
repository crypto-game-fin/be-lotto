import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from './base-read.repository';
import { DataSource } from 'typeorm';
import { LottoUser } from '../../entities';

@Injectable()
export class LottoUserRepository extends BaseRepository<LottoUser> {
  constructor(@Inject(DataSource) protected dataSource: DataSource) {
    super(dataSource, 'lotto_user');
  }

  async findTheUser(userId: string, paymentId: string, creditId: string) {
    return this.repo.findOne({
      where: { user_id: userId, payment_id: paymentId, credit_id: creditId },
    });
  }

  async findLottoUser(userId?: string, paymentId?: string, creditId?: string) {
    if (userId) return this.findLottoUserByUserId(userId);
    else if (paymentId) return this.findLottoUserByPaymentId(paymentId);
    else if (creditId) return this.findLottoUserByCreditId(creditId);
    else return null;
  }

  async findLottoUserByUserId(userId: string): Promise<LottoUser> {
    return this.repo.findOne({
      where: { user_id: userId },
    });
  }

  async findLottoUserByPaymentId(paymentId: string): Promise<LottoUser> {
    return this.repo.findOne({
      where: { payment_id: paymentId },
    });
  }

  async findLottoUserByCreditId(creditId: string): Promise<LottoUser> {
    return this.repo.findOne({
      where: { credit_id: creditId },
    });
  }

  async findLottoUsers(): Promise<LottoUser[]> {
    return this.repo.find({});
  }
}
