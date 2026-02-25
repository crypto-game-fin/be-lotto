import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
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
dotenv.config();

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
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
  synchronize: false,
  migrationsRun: false,
  migrationsTableName: 'migration',
  migrations: [__dirname + '/migration/*{.ts,.js}'],
  logging: ['query', 'error'],
});
