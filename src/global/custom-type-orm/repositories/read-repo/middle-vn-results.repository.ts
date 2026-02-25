import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from './base-read.repository';
import { DataSource } from 'typeorm';
import { MiddleVnResults } from '../../entities';

@Injectable()
export class MiddleVnResultsRepository extends BaseRepository<MiddleVnResults> {
  constructor(@Inject(DataSource) protected dataSource: DataSource) {
    super(dataSource, 'middle_vn_results');
  }
}
