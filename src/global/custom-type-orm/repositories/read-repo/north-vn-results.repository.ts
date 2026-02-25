import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from './base-read.repository';
import { DataSource } from 'typeorm';
import { NorthVnResults } from '../../entities';

@Injectable()
export class NorthVnResultsRepository extends BaseRepository<NorthVnResults> {
  constructor(@Inject(DataSource) protected dataSource: DataSource) {
    super(dataSource, 'north_vn_results');
  }
}
