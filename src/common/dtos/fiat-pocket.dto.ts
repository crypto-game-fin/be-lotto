import { Type } from 'class-transformer';
import {
  IsDate,
  IsDefined,
  IsEnum,
  IsNotEmpty,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  supportFiatCurrencies,
  TSupportFiatCurrencies,
} from 'src/common/types';

export class FiatPocketDTO {
  @IsDefined()
  @IsNotEmpty()
  @IsUUID()
  public readonly id: string;

  @IsDefined()
  @IsNotEmpty()
  public readonly credit: any;

  @IsDefined()
  @IsNotEmpty()
  @IsEnum(supportFiatCurrencies)
  readonly fiatType: TSupportFiatCurrencies;

  @IsDefined()
  @IsNotEmpty()
  @IsString()
  public readonly fiat_network_line: string;

  @IsDefined()
  @IsNotEmpty()
  @IsString()
  public readonly balance: string;

  @IsDefined()
  @IsNotEmpty()
  @IsString()
  public readonly bonus_balance: string;

  @IsDefined()
  @IsDate()
  @Type(() => Date)
  public readonly createdAt: Date;

  @IsDefined()
  @IsDate()
  @Type(() => Date)
  public readonly updatedAt: Date;
}
