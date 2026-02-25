import { Column, Entity } from 'typeorm';
import { Bet } from './bet.entity';
import { ENorthVnBetOption, ENorthVnBroadcaster } from 'src/common/types';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'north_vn_bet' })
export class NorthVnBet extends Bet {
  @ApiProperty({ type: 'enum', enum: ENorthVnBroadcaster })
  @Column({ type: 'enum', enum: ENorthVnBroadcaster, nullable: false })
  broadcaster: ENorthVnBroadcaster;

  @ApiProperty({ type: 'enum', enum: ENorthVnBetOption })
  @Column({ type: 'enum', enum: ENorthVnBetOption, nullable: false })
  bet_option: ENorthVnBetOption;
}
