import { Entity, JoinColumn, Column, ManyToOne } from 'typeorm';
import { LottoSession } from './lotto-sessions';
import { ESouthVnBroadcaster } from 'src/common/types';
import { BaseEntity } from './base.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'south_vn_results' })
export class SouthVnResults extends BaseEntity {
  @ApiProperty({ type: () => LottoSession })
  @ManyToOne(() => LottoSession, (session) => session.south_vn_results, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'lotto_session' })
  lotto_session: LottoSession;

  @ApiProperty({ type: 'enum', enum: ESouthVnBroadcaster })
  @Column({
    type: 'enum',
    enum: ESouthVnBroadcaster,
    nullable: false,
  })
  broadcaster: ESouthVnBroadcaster;

  @ApiProperty({})
  @Column({ type: 'date', nullable: false })
  date_release: Date;

  @ApiProperty({ isArray: true, type: 'string' })
  @Column({ type: 'json', nullable: true })
  special_prizes: string[];

  @ApiProperty({ isArray: true, type: 'string' })
  @Column({ type: 'json', nullable: true })
  first_prizes: string[];

  @ApiProperty({ isArray: true, type: 'string' })
  @Column({ type: 'json', nullable: true })
  second_prizes: string[];

  @ApiProperty({ isArray: true, type: 'string' })
  @Column({ type: 'json', nullable: true })
  third_prizes: string[];

  @ApiProperty({ isArray: true, type: 'string' })
  @Column({ type: 'json', nullable: true })
  fourth_prizes: string[];

  @ApiProperty({ isArray: true, type: 'string' })
  @Column({ type: 'json', nullable: true })
  fifth_prizes: string[];

  @ApiProperty({ isArray: true, type: 'string' })
  @Column({ type: 'json', nullable: true })
  sixth_prizes: string[];

  @ApiProperty({ isArray: true, type: 'string' })
  @Column({ type: 'json', nullable: true })
  seventh_prizes: string[];

  @ApiProperty({ isArray: true, type: 'string' })
  @Column({ type: 'json', nullable: true })
  eighth_prizes: string[];
}
