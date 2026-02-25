import { Column, Entity } from 'typeorm';
import { BaseEntity } from './base.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'lotto_user' })
export class LottoUser extends BaseEntity {
  @ApiProperty({})
  @Column({ type: 'uuid', unique: true })
  user_id: string;

  @ApiProperty({})
  @Column({ type: 'uuid', unique: true })
  payment_id: string;

  @ApiProperty({})
  @Column({ type: 'uuid', unique: true })
  credit_id: string;
}
