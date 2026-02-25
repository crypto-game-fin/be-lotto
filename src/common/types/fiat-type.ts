export const supportFiatCurrencies = {
  usd: 'usd',
  vnd: 'vnd',
} as const;

export type TSupportFiatCurrencies =
  (typeof supportFiatCurrencies)[keyof typeof supportFiatCurrencies];
