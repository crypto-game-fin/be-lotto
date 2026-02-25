import { Entity, JoinColumn, Column, ManyToOne } from 'typeorm';
import { LottoSession } from './lotto-sessions';
import { EMiddleVnBroadcaster } from 'src/common/types';
import { BaseEntity } from './base.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'middle_vn_results' })
export class MiddleVnResults extends BaseEntity {
  @ApiProperty({ type: () => LottoSession })
  @ManyToOne(() => LottoSession, (session) => session.middle_vn_results, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'lotto_session' })
  lotto_session: LottoSession;

  @ApiProperty({ type: 'enum', enum: EMiddleVnBroadcaster })
  @Column({
    type: 'enum',
    enum: EMiddleVnBroadcaster,
    nullable: false,
  })
  broadcaster: EMiddleVnBroadcaster;

  @ApiProperty()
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
