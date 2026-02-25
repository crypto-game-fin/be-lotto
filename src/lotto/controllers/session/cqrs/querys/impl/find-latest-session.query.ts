import { IQuery } from '@nestjs/cqrs';

export class FindLatestSessionQuery implements IQuery {
  constructor() {}
}
