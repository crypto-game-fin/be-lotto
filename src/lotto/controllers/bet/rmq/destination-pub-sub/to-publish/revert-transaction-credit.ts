import { TPubSubDestination } from 'src/global/rmq/types';

export const revertTransactionCreditDestination: TPubSubDestination = {
  exchange: 'game_lotto_credit',
  routerKey: 'credits.transaction.revert-transaction',
};
