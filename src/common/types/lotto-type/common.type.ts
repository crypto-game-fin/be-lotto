import { EMiddleVnBetOption } from './middle-vn-bet-option.type';
import { ENorthVnBetOption } from './north-vn-bet-option.type';
import { ESouthVnBetOption } from './south-vn-bet-option.type';

export enum ELottoArea {
  north_vn = 'north_vn',
  middle_vn = 'middle_vn',
  south_vn = 'south_vn',
}
export enum ELottoSessionStatus {
  open = 'open',
  close = 'close',
}

export type TLottoResultId = string;
export type TLottoSessionId = string;
export type TLottoUserId = string;
export type TBetId = string;
export type TBetReceiptId = string;
export type TPayoutReiceptId = string;
export type TTransactionCreditId = string;
export type TNorthVnBetId = string;
export type TMiddleVnBetId = string;
export type TSouthVnBetId = string;

export type TNorthVnChosenBet = {
  numbers: string[];
  betPoint: string;
  betOption: ENorthVnBetOption;
};
export type TMiddleVnChosenBet = {
  numbers: string[];
  betPoint: string;
  betOption: EMiddleVnBetOption;
};
export type TSouthVnChosenBet = {
  numbers: string[];
  betPoint: string;
  betOption: ESouthVnBetOption;
};
