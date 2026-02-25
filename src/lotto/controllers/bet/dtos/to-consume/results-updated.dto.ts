import { IsDefined, IsEnum, IsNotEmpty, IsUUID } from 'class-validator';
import { ELottoArea, TLottoSessionId } from 'src/common/types';

export class ResultsUpdatedDTO {
  @IsNotEmpty()
  @IsDefined()
  @IsUUID()
  public readonly sessionId: TLottoSessionId;

  @IsNotEmpty()
  @IsDefined()
  @IsEnum(ELottoArea)
  public readonly lottoArea: ELottoArea;
}
