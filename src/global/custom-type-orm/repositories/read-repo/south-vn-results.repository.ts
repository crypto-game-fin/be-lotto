import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from './base-read.repository';
import { DataSource } from 'typeorm';
import { SouthVnResults } from '../../entities';

@Injectable()
export class SouthVnResultsRepository extends BaseRepository<SouthVnResults> {
  constructor(@Inject(DataSource) protected dataSource: DataSource) {
    super(dataSource, 'south_vn_results');
  }
}
