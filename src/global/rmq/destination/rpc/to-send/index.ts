import { TRPCDestination } from 'src/global/rmq/types';

export const lottoGetUserById: TRPCDestination =
  'lotto_user.users.user.get-user-info-by-id';
