import { Inject, Injectable } from '@nestjs/common';
import { DataSource, QueryRunner } from 'typeorm';

@Injectable()
export class WriteRepository {
  constructor(@Inject(DataSource) private dataSource: DataSource) {}
  async newQueryRunner(): Promise<QueryRunner> {
    const querryRunner = this.dataSource.createQueryRunner();
    await querryRunner.connect();
    return querryRunner;
  }
}
