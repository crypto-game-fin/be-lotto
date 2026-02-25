import { IsDefined, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';
import {
  TLottoResult,
  TLottoSessionId,
  TMiddleAreaDescription,
  TNorthLottoPrizes,
  TSouthAreaDescription,
} from 'src/common/types';

export class UpdateLottoResultsDTO {
  @IsDefined()
  @IsNotEmpty()
  @IsUUID()
  readonly sessionId: TLottoSessionId;

  @IsOptional()
  public readonly northLottoResults?: TLottoResult<TNorthLottoPrizes>;

  @IsOptional()
  public readonly middleLottoResults?: TLottoResult<TMiddleAreaDescription>;

  @IsOptional()
  public readonly southLottoResults?: TLottoResult<TSouthAreaDescription>;
}
