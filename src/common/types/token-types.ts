import { JwtPayload } from 'jsonwebtoken';

export type TCreditId = string;
export type TPaymentId = string;
export type TUserId = string;

export type TDataStoreInAccessToken = JwtPayload & {
  userId: TUserId;
  paymentId: TPaymentId;
  creditId: TCreditId;
  refreshToken: string;
};

export type TDataStoreInRefreshToken = JwtPayload & {
  userId: TUserId;
  paymentId: TPaymentId;
  creditId: TCreditId;
};

export type TTokenData = JwtPayload & {
  refreshToken: string;
  accessToken: string;
  userId: string;
  paymentId: string;
  creditId: string;
};
