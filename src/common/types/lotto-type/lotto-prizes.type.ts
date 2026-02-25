import { EMiddleVnBroadcaster } from './middle-vn-broadcaster.type';
import { ESouthVnBroadcaster } from './south-vn-broadcaster.type';

export type TMiddleSouthLottoPrizes = {
  '1': string[];
  '2': string[];
  '3': string[];
  '4': string[];
  '5': string[];
  '6': string[];
  '7': string[];
  '8': string[];
  ĐB: string[];
};
export type TNorthLottoPrizes = {
  '1': string[];
  '2': string[];
  '3': string[];
  '4': string[];
  '5': string[];
  '6': string[];
  '7': string[];
  ĐB: string[];
};
export type TSouthAreaDescription = {
  [regionName in ESouthVnBroadcaster]: TMiddleSouthLottoPrizes;
};
export type TMiddleAreaDescription = {
  [regionName in EMiddleVnBroadcaster]: TMiddleSouthLottoPrizes;
};
export type TLottoResult<T> = {
  title: string;
  description: T;
  link: string;
  pubDate: string;
};
