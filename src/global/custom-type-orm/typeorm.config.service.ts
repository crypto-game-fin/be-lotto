import { TypeOrmOptionsFactory, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  LottoSession,
  LottoUser,
  MiddleVnBet,
  MiddleVnResults,
  NorthVnBet,
  NorthVnResults,
  SouthVnBet,
  SouthVnResults,
} from './entities';

@Injectable()
export class TypeOrmConfigService implements TypeOrmOptionsFactory {
  constructor(private configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    return {
      type: 'postgres',
      host: this.configService.get<string>('database.host'),
      port: Number(this.configService.get<number>('database.port')),
      username: this.configService.get<string>('database.user'),
      password: this.configService.get<string>('database.pass'),
      database: this.configService.get<string>('database.name'),
      // entities: [__dirname + '/../**/*.entity{.ts,.js}'],
      entities: [
        LottoSession,
        LottoUser,
        MiddleVnBet,
        MiddleVnResults,
        NorthVnBet,
        NorthVnResults,
        SouthVnBet,
        SouthVnResults,
      ],
      autoLoadEntities: true,
      synchronize: false,
      migrationsRun: false,
      migrationsTableName: 'migration_lotto',
      migrations: [__dirname + '/migration/*{.ts,.js}'],
      logging: ['query', 'error'],
    };
  }
}
