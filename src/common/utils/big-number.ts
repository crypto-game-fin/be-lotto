import BigNumber from 'bignumber.js';

export const isBNEq = (firstNumber: string, secondNumber: string) => {
  return new BigNumber(firstNumber).eq(new BigNumber(secondNumber));
};

export const isBNGreaterThan = (thisNumber: string, thatNumber: string) => {
  return new BigNumber(thisNumber).isGreaterThan(new BigNumber(thatNumber));
};

export const isBNGreaterThanOrEq = (thisNumber: string, thatNumber: string) => {
  return new BigNumber(thisNumber).isGreaterThanOrEqualTo(
    new BigNumber(thatNumber),
  );
};

export const isBNLessThan = (thisNumber: string, thatNumber: string) => {
  return new BigNumber(thisNumber).isLessThan(new BigNumber(thatNumber));
};

export const isBNLessThanOrEq = (thisNumber: string, thatNumber: string) => {
  return new BigNumber(thisNumber).isLessThanOrEqualTo(
    new BigNumber(thatNumber),
  );
};

export const bnPlusBy = (bigNumber: string, plusNumber: string) => {
  return new BigNumber(bigNumber).plus(new BigNumber(plusNumber)).toString();
};

export const bnMinusBy = (bigNumber: string, minusNumber: string) => {
  return new BigNumber(bigNumber).minus(new BigNumber(minusNumber)).toString();
};

export const bnMultipliedBy = (
  thisNumber: string | number,
  thatNumber: string | number,
  decimals?: number,
) => {
  const result = new BigNumber(thisNumber).times(new BigNumber(thatNumber));
  return decimals ? result.toFixed(decimals) : result.toString();
};

export const bnDividedBy = (
  thisNumber: string | number,
  thatNumber: string | number,
  decimals?: number,
) => {
  const result = new BigNumber(thisNumber).dividedBy(new BigNumber(thatNumber));
  return decimals ? result.toFixed(decimals) : result.toString();
};

export const bnAbs = (num1: string, num2: string, decimals?: number) => {
  const bigNum1 = new BigNumber(num1);
  const bigNum2 = new BigNumber(num2);
  const difference = bigNum1.minus(bigNum2).abs();
  return decimals ? difference.toFixed(decimals) : difference.toString();
};

export function isPositiveNumber(value: any): boolean {
  try {
    const bigNumberValue = new BigNumber(value);

    return bigNumberValue.isFinite() && bigNumberValue.isGreaterThan(0);
  } catch (e) {
    return false;
  }
}
