import { Entity, Column, OneToMany, JoinColumn } from 'typeorm';
import { ELottoSessionStatus } from 'src/common/types';
import { BaseEntity } from './base.entity';
import { NorthVnResults } from './north-vn-results';
import { MiddleVnResults } from './middle-vn-results';
import { SouthVnResults } from './south-vn-results';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'lotto_session' })
export class LottoSession extends BaseEntity {
  @ApiProperty({ type: 'enum', enum: ELottoSessionStatus })
  @Column({
    type: 'enum',
    enum: ELottoSessionStatus,
    nullable: false,
  })
  north_vn_status: ELottoSessionStatus;

  @ApiProperty({ type: 'enum', enum: ELottoSessionStatus })
  @Column({
    type: 'enum',
    enum: ELottoSessionStatus,
    nullable: false,
  })
  middle_vn_status: ELottoSessionStatus;

  @ApiProperty({ type: 'enum', enum: ELottoSessionStatus })
  @Column({
    type: 'enum',
    enum: ELottoSessionStatus,
    nullable: false,
  })
  south_vn_status: ELottoSessionStatus;

  @ApiProperty({})
  @Column({ type: 'date', nullable: false, unique: true })
  date_release: Date;

  @ApiProperty({ type: () => NorthVnResults, isArray: true })
  @OneToMany(() => NorthVnResults, (results) => results.lotto_session)
  @JoinColumn({ name: 'north_vn_results' })
  north_vn_results: NorthVnResults[];

  @ApiProperty({ type: () => MiddleVnResults, isArray: true })
  @OneToMany(() => MiddleVnResults, (results) => results.lotto_session)
  @JoinColumn({ name: 'middle_vn_results' })
  middle_vn_results: MiddleVnResults[];

  @ApiProperty({ type: () => SouthVnResults, isArray: true })
  @OneToMany(() => SouthVnResults, (results) => results.lotto_session)
  @JoinColumn({ name: 'south_vn_results' })
  south_vn_results: SouthVnResults[];
}
