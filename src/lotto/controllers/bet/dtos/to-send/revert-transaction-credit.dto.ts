import { IsAlphanumeric, IsDefined, IsNotEmpty, IsUUID } from 'class-validator';
import { TTransactionCreditId } from 'src/common/types';

export class RevertTransactionCreditDTO {
  @IsDefined()
  @IsNotEmpty()
  @IsAlphanumeric()
  @IsUUID()
  readonly transactionId: TTransactionCreditId;
}
