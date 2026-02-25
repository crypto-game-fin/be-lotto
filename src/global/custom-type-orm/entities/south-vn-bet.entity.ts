import { Column, Entity } from 'typeorm';
import { Bet } from './bet.entity';
import { ESouthVnBetOption, ESouthVnBroadcaster } from 'src/common/types';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'south_vn_bet' })
export class SouthVnBet extends Bet {
  @ApiProperty({ type: 'enum', enum: ESouthVnBroadcaster })
  @Column({ type: 'enum', enum: ESouthVnBroadcaster, nullable: false })
  broadcaster: ESouthVnBroadcaster;

  @ApiProperty({ type: 'enum', enum: ESouthVnBetOption })
  @Column({ type: 'enum', enum: ESouthVnBetOption, nullable: false })
  bet_option: ESouthVnBetOption;
}
