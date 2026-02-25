export type TExchangeName =
  | 'game_lotto_credit'
  | 'credit_game_lotto'
  | 'lotto_session_lotto_bet'
  | 'every_credit';

export const rmqExchange: { [key: string]: TExchangeName } = {
  game_lotto_credit: 'game_lotto_credit',
  credit_game_lotto: 'credit_game_lotto',
  lotto_session_lotto_bet: 'lotto_session_lotto_bet',
  every_credit: 'every_credit',
};
