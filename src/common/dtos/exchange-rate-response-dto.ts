import { IsDefined, IsNotEmpty } from 'class-validator';
import { TExchangeRate } from 'src/common/types';

export class ExchangeRatesResponseDto {
  @IsDefined()
  @IsNotEmpty()
  exchangeRates: TExchangeRate;
}
