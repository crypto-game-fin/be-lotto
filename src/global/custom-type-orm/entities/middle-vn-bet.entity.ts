import { Column, Entity } from 'typeorm';
import { Bet } from './bet.entity';
import { EMiddleVnBetOption, EMiddleVnBroadcaster } from 'src/common/types';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'middle_vn_bet' })
export class MiddleVnBet extends Bet {
  @ApiProperty({ type: 'enum', enum: EMiddleVnBroadcaster })
  @Column({ type: 'enum', enum: EMiddleVnBroadcaster, nullable: false })
  broadcaster: EMiddleVnBroadcaster;

  @ApiProperty({ type: 'enum', enum: EMiddleVnBetOption })
  @Column({ type: 'enum', enum: EMiddleVnBetOption, nullable: false })
  bet_option: EMiddleVnBetOption;
}
