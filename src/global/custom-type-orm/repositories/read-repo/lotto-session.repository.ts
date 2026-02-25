import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from './base-read.repository';
import { DataSource } from 'typeorm';
import { LottoSession } from '../../entities';
import { TLottoSessionId } from 'src/common/types';
import { PaginationResponse } from '../../types';

@Injectable()
export class LottoSessionRepository extends BaseRepository<LottoSession> {
  constructor(@Inject(DataSource) protected dataSource: DataSource) {
    super(dataSource, 'lotto_session');
  }

  public async getSessions(
    limit: number,
    page: number,
  ): Promise<PaginationResponse<LottoSession>> {
    const totalRecords = await this.repo.count();
    const totalPages = Math.ceil(totalRecords / limit);
    const validPage = page > 0 ? page : 1;
    const data = await this.repo.find({
      relations: {
        north_vn_results: true,
        middle_vn_results: true,
        south_vn_results: true,
      },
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

  public async findLatestSession() {
    return this.repo.findOne({
      relations: {
        north_vn_results: true,
        middle_vn_results: true,
        south_vn_results: true,
      },
      where: {},
      order: {
        date_release: 'DESC',
      },
    });
  }

  public async findSessionById(sessionId: TLottoSessionId) {
    return this.repo.findOne({
      relations: {
        north_vn_results: true,
        middle_vn_results: true,
        south_vn_results: true,
      },
      where: { id: sessionId },
    });
  }

  public async getUnUpdatedSessions() {
    return this.repo.find({
      relations: {
        north_vn_results: true,
        middle_vn_results: true,
        south_vn_results: true,
      },
      where: [
        { north_vn_results: { special_prizes: null } },
        { north_vn_results: { first_prizes: null } },
        { north_vn_results: { second_prizes: null } },
        { north_vn_results: { third_prizes: null } },
        { north_vn_results: { fourth_prizes: null } },
        { north_vn_results: { fifth_prizes: null } },
        { north_vn_results: { sixth_prizes: null } },
        { north_vn_results: { seventh_prizes: null } },
        { middle_vn_results: { special_prizes: null } },
        { middle_vn_results: { first_prizes: null } },
        { middle_vn_results: { second_prizes: null } },
        { middle_vn_results: { third_prizes: null } },
        { middle_vn_results: { fourth_prizes: null } },
        { middle_vn_results: { fifth_prizes: null } },
        { middle_vn_results: { sixth_prizes: null } },
        { middle_vn_results: { seventh_prizes: null } },
        { middle_vn_results: { eighth_prizes: null } },
        { south_vn_results: { special_prizes: null } },
        { south_vn_results: { first_prizes: null } },
        { south_vn_results: { second_prizes: null } },
        { south_vn_results: { third_prizes: null } },
        { south_vn_results: { fourth_prizes: null } },
        { south_vn_results: { fifth_prizes: null } },
        { south_vn_results: { sixth_prizes: null } },
        { south_vn_results: { seventh_prizes: null } },
        { south_vn_results: { eighth_prizes: null } },
      ],
      take: 10,  // limit to 10 records
    });
  }
}
