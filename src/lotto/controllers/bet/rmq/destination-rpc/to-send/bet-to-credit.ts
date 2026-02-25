import { rmqExchange, TTransactionType } from 'src/common/constants';
import { TSupportFiatCurrencies } from 'src/common/types';
import { TRPCDestination } from 'src/global/rmq/types';

export const betMainnetUsdDestination: TRPCDestination = `${rmqExchange.game_lotto_credit}.credits.transaction.decrease.mainnet.usd`;

export const betMainnetVndDestination: TRPCDestination = `${rmqExchange.game_lotto_credit}.credits.transaction.decrease.mainnet.vnd`;

export const betTestnetUsdDestination: TRPCDestination = `${rmqExchange.game_lotto_credit}.credits.transaction.decrease.testnet.usd`;

export const betTestnetVndDestination: TRPCDestination = `${rmqExchange.game_lotto_credit}.credits.transaction.decrease.testnet.vnd`;

export const evenOddBetDestination = [
  betMainnetUsdDestination,
  betMainnetVndDestination,
  betTestnetUsdDestination,
  betTestnetVndDestination,
];

export const payoutMainnetUsdDestination: TRPCDestination = `${rmqExchange.game_lotto_credit}.credits.transaction.increase.mainnet.usd`;

export const payoutMainnetVndDestination: TRPCDestination = `${rmqExchange.game_lotto_credit}.credits.transaction.increase.mainnet.vnd`;

export const payoutTestnetUsdDestination: TRPCDestination = `${rmqExchange.game_lotto_credit}.credits.transaction.increase.testnet.usd`;

export const payoutTestnetVndDestination: TRPCDestination = `${rmqExchange.game_lotto_credit}.credits.transaction.increase.testnet.vnd`;

export const evenOddPayoutDestination = [
  payoutMainnetUsdDestination,
  payoutMainnetVndDestination,
  payoutTestnetUsdDestination,
  payoutTestnetVndDestination,
];

export const getTransactionToCreditDestination = (
  transactionType: TTransactionType,
  fiatType: TSupportFiatCurrencies,
  isMainnet: boolean,
) => {
  if (transactionType == 'cash_in') {
    if (isMainnet) {
      if (fiatType == 'usd') return payoutMainnetUsdDestination;
      else if (fiatType == 'vnd') return payoutMainnetVndDestination;
    } else {
      if (fiatType == 'usd') return payoutTestnetUsdDestination;
      else if (fiatType == 'vnd') return payoutTestnetVndDestination;
    }
  } else if (transactionType == 'cash_out') {
    if (isMainnet) {
      if (fiatType == 'usd') return betMainnetUsdDestination;
      else if (fiatType == 'vnd') return betMainnetVndDestination;
    } else {
      if (fiatType == 'usd') return betTestnetUsdDestination;
      else if (fiatType == 'vnd') return betTestnetVndDestination;
    }
  }
};
