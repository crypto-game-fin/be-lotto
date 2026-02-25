import { TCreditId, TPaymentId, TUserId } from './token-types';

export type TUserRequest = {
  userId: TUserId;
  paymentId: TPaymentId;
  creditId: TCreditId;
};
