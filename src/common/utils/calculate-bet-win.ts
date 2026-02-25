import {
  LottoSession,
  MiddleVnBet,
  NorthVnBet,
  SouthVnBet,
} from 'src/global/custom-type-orm/entities';
import { ELottoArea } from '../types';
import {
  CalculateMiddleVnBetWin,
  CalculateNorthVnBetWin,
  CalculateSouthVnBetWin,
} from './calculate-winner';

export const calculateBetWin = (
  session: LottoSession,
  bet: NorthVnBet | MiddleVnBet | SouthVnBet,
  lottoArea: ELottoArea,
) => {
  let isBetWon: boolean, multiplier: number;
  if (lottoArea === ELottoArea.north_vn) {
    if (session.north_vn_results[0].broadcaster == bet.broadcaster) {
      const calculateBet = CalculateNorthVnBetWin(
        bet,
        session.north_vn_results[0],
      );
      isBetWon = calculateBet.isWin;
      multiplier = calculateBet.multiplier;
    }
  } else if (lottoArea == ELottoArea.middle_vn) {
    for (let i = 0; i < session.middle_vn_results.length; i++) {
      if (session.middle_vn_results[i].broadcaster == bet.broadcaster) {
        const calculateBet = CalculateMiddleVnBetWin(
          bet,
          session.middle_vn_results[i],
        );
        isBetWon = calculateBet.isWin;
        multiplier = calculateBet.multiplier;
      }
    }
  } else if (lottoArea == ELottoArea.south_vn) {
    for (let i = 0; i < session.south_vn_results.length; i++) {
      if (session.south_vn_results[i].broadcaster == bet.broadcaster) {
        const calculateBet = CalculateSouthVnBetWin(
          bet,
          session.south_vn_results[i],
        );
        isBetWon = calculateBet.isWin;
        multiplier = calculateBet.multiplier;
      }
    }
  }
  return { isBetWon, multiplier };
};
