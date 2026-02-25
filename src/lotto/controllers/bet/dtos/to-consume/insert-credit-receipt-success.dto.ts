import { IsDefined, IsNotEmpty, IsUUID } from 'class-validator';
import { TTransactionCreditId } from 'src/common/types';

export class InsertCreditReceiptSuccessDTO {
  @IsDefined()
  @IsNotEmpty()
  @IsUUID()
  readonly creditReceiptId: TTransactionCreditId;
}

export class InsertCreditReceiptBetSuccessDTO extends InsertCreditReceiptSuccessDTO {}

export class InsertCreditReceiptPayoutSuccessDTO extends InsertCreditReceiptSuccessDTO {}
