import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ConsumeMessage } from 'amqplib';
import BigNumber from 'bignumber.js';
import { TExchangeRate, TSupportFiatCurrencies } from 'src/common/types';
import { bufferToData } from 'src/common/utils';
import { ExchangeRatesResponseDto } from 'src/common/dtos';
import { RmqRpcService } from 'src/global/rmq/rmq-rpc.service';
import { rmqExchange } from 'src/common/constants';
import { TRPCDestination } from 'src/global/rmq/types';

export const getExchangeRatesDestination: TRPCDestination = `${rmqExchange.every_credit ?? 'every_credit'}.credits.fiat-exchange-rate.get-exchange-rates`;

@Injectable()
export class ExchangeRateService {
  private defaultBaseRate: { [key in TSupportFiatCurrencies]: string } = {
    usd: '1',
    vnd: '25400',
  };

  constructor(
    @Inject(ConfigService) private configService: ConfigService,
    @Inject(RmqRpcService) private rmqRpcService: RmqRpcService,
  ) {
    this.defaultBaseRate = this.configService.get('defaultExchangeRate');
  }

  private calExchangeRateByBaseRate(
    fromCurrency: TSupportFiatCurrencies,
    toCurrency: TSupportFiatCurrencies,
  ): string {
    if (fromCurrency === toCurrency) return '1';

    const fromRate = new BigNumber(this.defaultBaseRate[fromCurrency]);
    const toRate = new BigNumber(this.defaultBaseRate[toCurrency]);

    return toRate.dividedBy(fromRate).toString();
  }

  private defaultExchangeRate: TExchangeRate = {
    usd: {
      usd: this.calExchangeRateByBaseRate('usd', 'usd'),
      vnd: this.calExchangeRateByBaseRate('usd', 'vnd'),
    },
    vnd: {
      usd: this.calExchangeRateByBaseRate('vnd', 'usd'),
      vnd: this.calExchangeRateByBaseRate('vnd', 'vnd'),
    },
  };

  private getExchangeRate = async (): Promise<TExchangeRate> => {
    try {
      const response =
        await this.rmqRpcService.sendMessage<ExchangeRatesResponseDto>(
          null,
          getExchangeRatesDestination,
          async (msg: ConsumeMessage) => {
            return bufferToData(msg.content);
          },
          1,
        );
      return response && response.exchangeRates
        ? response.exchangeRates
        : this.defaultExchangeRate;
    } catch (error) {
      return this.defaultExchangeRate;
    }
  }; // get exchange rate from credit service

  async convertCurrency(
    amountStr: string,
    inputFiatType: TSupportFiatCurrencies,
    outputFiatType: TSupportFiatCurrencies,
  ) {
    if (inputFiatType === outputFiatType) {
      return amountStr;
    }
    const exchangeRates = await this.getExchangeRate();

    const ratesForInputFiat = exchangeRates[inputFiatType];
    if (!ratesForInputFiat || !ratesForInputFiat[outputFiatType]) {
      throw new Error('Unsupported currency conversion');
    }

    const amount = new BigNumber(amountStr);
    const rate = new BigNumber(ratesForInputFiat[outputFiatType]);
    const convertedAmount = amount.multipliedBy(rate).toFixed(4);

    return convertedAmount;
  }
}
