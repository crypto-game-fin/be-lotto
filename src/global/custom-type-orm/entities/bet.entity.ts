import { JoinColumn, Column, ManyToOne } from 'typeorm';
import {
  supportFiatCurrencies,
  TSupportFiatCurrencies,
} from 'src/common/types';
import { LottoUser } from './lotto-user.entity';
import { BaseEntity } from './base.entity';
import { LottoSession } from './lotto-sessions';
import { ApiProperty } from '@nestjs/swagger';

export class Bet extends BaseEntity {
  @ApiProperty({})
  @Column('boolean', { nullable: false })
  is_mainnet: boolean;

  @ApiProperty({ type: () => LottoUser })
  @ManyToOne(() => LottoUser, (user) => user.id)
  @JoinColumn({ name: 'lotto_user' })
  lotto_user: LottoUser;

  @ApiProperty({ type: () => LottoSession })
  @ManyToOne(() => LottoSession, (session) => session.id)
  @JoinColumn({ name: 'lotto_session' })
  lotto_session: LottoSession;

  @ApiProperty({ isArray: true, type: 'string' })
  @Column({ type: 'json', nullable: false })
  chosen_number: string[];

  @ApiProperty({ type: 'enum', enum: supportFiatCurrencies })
  @Column({
    type: 'enum',
    enum: Object.values(supportFiatCurrencies),
    nullable: false,
  })
  fiat_type: TSupportFiatCurrencies;

  @ApiProperty({})
  @Column('uuid', { unique: false, nullable: false })
  bet_receipt_id: string;

  @ApiProperty({})
  @Column('uuid', { unique: true, nullable: true })
  payout_receipt_id: string;

  @ApiProperty({})
  @Column({ type: 'varchar', nullable: true })
  bet_amount: string;

  @ApiProperty({})
  @Column({ type: 'varchar', nullable: true })
  bet_points: string;

  @ApiProperty({})
  @Column({ type: 'varchar', nullable: true })
  fee_amount: string;

  @ApiProperty({})
  @Column({ type: 'varchar', nullable: true })
  payout_amount: string;

  @ApiProperty({})
  @Column('boolean', { nullable: false })
  is_settle: boolean;
}
