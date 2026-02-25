import { rmqExchange } from 'src/common/constants';
import { TRPCDestination } from 'src/global/rmq/types';

export const lottoGetFiatPocketDestination: TRPCDestination = `${rmqExchange.game_lotto_credit}.credits.fiat-pocket.get-fiat-pocket`;
