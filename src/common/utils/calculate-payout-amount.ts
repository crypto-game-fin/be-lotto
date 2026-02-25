import {
  MiddleVnBet,
  NorthVnBet,
  SouthVnBet,
} from 'src/global/custom-type-orm/entities';
import {
  ELottoArea,
  middleRewardPerPoint,
  northRewardPerPoint,
  southRewardPerPoint,
} from '../types';
import { bnMultipliedBy } from './big-number';
import { ExchangeRateService } from 'src/lotto/services/exchange-rate/exchange-rate.service';

export const calculatePayoutAmount = async (
  lottoArea: ELottoArea,
  bet: NorthVnBet | MiddleVnBet | SouthVnBet,
  multiplier: number,
  exchangeRateService: ExchangeRateService,
): Promise<string> => {
  const betPointsMultiplier = bnMultipliedBy(bet.bet_points, multiplier);
  if (lottoArea === ELottoArea.north_vn) {
    const payoutAmountVnd = bnMultipliedBy(
      betPointsMultiplier,
      northRewardPerPoint[bet.bet_option],
    );
    return await exchangeRateService.convertCurrency(
      payoutAmountVnd,
      'vnd',
      bet.fiat_type,
    );
  } else if (lottoArea === ELottoArea.middle_vn) {
    const payoutAmountVnd = bnMultipliedBy(
      betPointsMultiplier,
      middleRewardPerPoint[bet.bet_option],
    );
    return await exchangeRateService.convertCurrency(
      payoutAmountVnd,
      'vnd',
      bet.fiat_type,
    );
  } else if (lottoArea === ELottoArea.south_vn) {
    const payoutAmountVnd = bnMultipliedBy(
      betPointsMultiplier,
      southRewardPerPoint[bet.bet_option],
    );
    return await exchangeRateService.convertCurrency(
      payoutAmountVnd,
      'vnd',
      bet.fiat_type,
    );
  } else return null;
};
