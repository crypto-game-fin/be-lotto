import { TSupportFiatCurrencies } from './fiat-type';

export type TExchangeRate = {
  [key in TSupportFiatCurrencies]: {
    [key in TSupportFiatCurrencies]: string;
  };
};
