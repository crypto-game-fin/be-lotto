import { TPubSubDestination } from 'src/global/rmq/types';

export const resultsUpdateDestination: TPubSubDestination = {
  exchange: 'lotto_session_lotto_bet',
  routerKey: 'lotto.lotto-bet.update-results',
};
