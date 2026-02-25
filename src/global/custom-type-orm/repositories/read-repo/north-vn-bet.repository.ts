import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from './base-read.repository';
import { DataSource } from 'typeorm';
import { NorthVnBet } from '../../entities';
import { TLottoSessionId } from 'src/common/types';

@Injectable()
export class NorthVnBetRepository extends BaseRepository<NorthVnBet> {
  constructor(@Inject(DataSource) protected dataSource: DataSource) {
    super(dataSource, 'north_vn_bet');
  }
  public findBetsBySessionId(isMainnet: boolean, sessionId: TLottoSessionId) {
    return this.repo.find({
      relations: {
        lotto_session: {
          north_vn_results: true,
          middle_vn_results: true,
          south_vn_results: true,
        },
        lotto_user: true,
      },
      where: { lotto_session: { id: sessionId }, is_mainnet: isMainnet },
    });
  }

  public async getBets(isMainnet: boolean, limit: number, page: number) {
    const validPage = page > 0 ? page : 1;

    const totalRecords = await this.repo.count({
      where: { is_mainnet: isMainnet },
    });

    const totalPages = Math.ceil(totalRecords / limit);

    const data = await this.repo.find({
      relations: {
        lotto_user: true,
        lotto_session: {
          north_vn_results: true,
          middle_vn_results: true,
          south_vn_results: true,
        },
      },
      where: { is_mainnet: isMainnet },
      order: {
        createdAt: 'DESC',
      },
      take: limit,
      skip: (validPage - 1) * limit,
    });
    return {
      data,
      totalPages,
      totalRecords,
      currentPage: validPage,
    };
  }
  public async getBetsByGameUserId(
    isMainnet: boolean,
    userId: string,
    limit: number,
    page: number,
  ) {
    const validPage = page > 0 ? page : 1;
    const totalRecords = await this.repo.count({
      where: { lotto_user: { id: userId }, is_mainnet: isMainnet },
    });

    const totalPages = Math.ceil(totalRecords / limit);

    const data = await this.repo.find({
      relations: {
        lotto_user: true,
        lotto_session: {
          north_vn_results: true,
          middle_vn_results: true,
          south_vn_results: true,
        },
      },
      where: { lotto_user: { id: userId }, is_mainnet: isMainnet },
      order: {
        createdAt: 'DESC',
      },
      take: limit,
      skip: (validPage - 1) * limit,
    });

    return {
      data: data,
      totalPages,
      totalRecords,
      currentPage: validPage,
    };
  }
}
