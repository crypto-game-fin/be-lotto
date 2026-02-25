export const transactionType = {
  cash_in: 'cash_in',
  cash_out: 'cash_out',
} as const;

export type TTransactionType =
  (typeof transactionType)[keyof typeof transactionType];
