import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmConfigService } from './typeorm.config.service';
import { ConfigService } from '@nestjs/config';
import { WriteRepository } from './repositories';
import {
  LottoSessionRepository,
  LottoUserRepository,
  MiddleVnBetRepository,
  MiddleVnResultsRepository,
  NorthVnBetRepository,
  NorthVnResultsRepository,
  SouthVnBetRepository,
  SouthVnResultsRepository,
} from './repositories/read-repo';

const repositories = [
  WriteRepository,
  LottoSessionRepository,
  LottoUserRepository,
  MiddleVnBetRepository,
  MiddleVnResultsRepository,
  NorthVnBetRepository,
  NorthVnResultsRepository,
  SouthVnBetRepository,
  SouthVnResultsRepository,
];
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useClass: TypeOrmConfigService,
      inject: [ConfigService],
    }),
  ],
  providers: [...repositories],
  exports: [TypeOrmModule, ...repositories],
})
export class CustomTypeOrmModule {}
