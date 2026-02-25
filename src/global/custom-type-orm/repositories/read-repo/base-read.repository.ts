import { DataSource, Repository } from 'typeorm';

export class BaseRepository<T> {
  protected repo: Repository<T>;

  constructor(
    protected dataSource: DataSource,
    protected entityName: string,
  ) {
    this.repo = this.dataSource.getRepository<T>(this.entityName);
  }

  findById(id: string): Promise<T | null> {
    return this.repo
      .createQueryBuilder(this.entityName)
      .where(`${this.entityName}.id = :id`, { id: id })
      .getOne();
  }
  findAll() {
    return this.repo.createQueryBuilder(this.entityName).getMany();
  }
}
