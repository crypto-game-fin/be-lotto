import {
  IsBoolean,
  IsDefined,
  IsNotEmpty,
  IsNumberString,
  IsUUID,
} from 'class-validator';
import { TCreditId, TTransactionCreditId } from 'src/common/types';

export class InsertTransactionCreditDTO {
  @IsDefined()
  @IsNotEmpty()
  @IsUUID()
  readonly creditId: TCreditId;

  @IsDefined()
  @IsNotEmpty()
  @IsUUID()
  readonly transactionId: TTransactionCreditId;

  @IsDefined()
  @IsNotEmpty()
  @IsNumberString()
  readonly amount: string;

  @IsDefined()
  @IsNotEmpty()
  @IsBoolean()
  readonly isBonus: boolean;
}
