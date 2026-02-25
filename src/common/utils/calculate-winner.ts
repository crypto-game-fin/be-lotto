import {
  MiddleVnBet,
  MiddleVnResults,
  NorthVnBet,
  NorthVnResults,
  SouthVnBet,
  SouthVnResults,
} from 'src/global/custom-type-orm/entities';
import {
  EMiddleVnBetOption,
  ENorthVnBetOption,
  ESouthVnBetOption,
} from '../types';

const checkLastTwoDigits = (numbers: string[], betNumber: string) => {
  return numbers.some((number) => number.slice(-2) === betNumber);
};
const checkFirstTwoDigits = (numbers: string[], betNumber: string) => {
  return numbers.some((number) => number.slice(0, 2) === betNumber);
};
const checkLastThreeDigits = (numbers: string[], betNumber: string) => {
  return numbers.some((number) => number.slice(-3) === betNumber);
};
const checkFirstThreeDigits = (numbers: string[], betNumber: string) => {
  return numbers.some((number) => number.slice(0, 3) === betNumber);
};
const checkHowManyLastTwoDigits = (numbers: string[], betNumber: string) => {
  return numbers.filter((number) => number.slice(-2) === betNumber).length;
};
const checkHowManyFirstTwoDigits = (numbers: string[], betNumber: string) => {
  return numbers.filter((number) => number.slice(0, 2) === betNumber).length;
};
const checkHowManyLastThreeDigits = (numbers: string[], betNumber: string) => {
  return numbers.filter((number) => number.slice(-3) === betNumber).length;
};

export function isNorthVnBetValid(
  betOption: ENorthVnBetOption,
  chosenNumber: string[],
) {
  let isBetValid: boolean;
  switch (betOption) {
    case ENorthVnBetOption.two_last_special_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 2;
      break;
    case ENorthVnBetOption.two_first_special_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 2;
      break;
    case ENorthVnBetOption.three_last_special_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 3;
      break;
    case ENorthVnBetOption.three_first_special_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 3;
      break;
    case ENorthVnBetOption.two_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 2;
      break;
    case ENorthVnBetOption.two_first_any_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 2;
      break;
    case ENorthVnBetOption.three_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 3;
      break;
    case ENorthVnBetOption.two_of_two_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 2 &&
        chosenNumber.every((number) => number.toString().length == 2);
      break;
    case ENorthVnBetOption.three_of_two_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 3 &&
        chosenNumber.every((number) => number.toString().length == 2);
      break;
    case ENorthVnBetOption.four_of_two_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 4 &&
        chosenNumber.every((number) => number.toString().length == 2);
      break;
    default:
      return false;
  }
  return isBetValid;
}

export function CalculateNorthVnBetWin(
  bet: NorthVnBet,
  results: NorthVnResults,
): { isWin: boolean; multiplier: number } {
  let isWin: boolean,
    multiplier: number = 1;
  if (!isNorthVnBetValid(bet.bet_option, bet.chosen_number))
    throw Error(`bet_option invalid`);

  const allPrizes = [
    ...results.special_prizes,
    ...results.first_prizes,
    ...results.second_prizes,
    ...results.third_prizes,
    ...results.fourth_prizes,
    ...results.fifth_prizes,
    ...results.sixth_prizes,
    ...results.seventh_prizes,
  ];

  switch (bet.bet_option) {
    case ENorthVnBetOption.two_last_special_prize_number:
      isWin = checkLastTwoDigits(
        results.special_prizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case ENorthVnBetOption.two_first_special_prize_number:
      isWin = checkFirstTwoDigits(
        results.special_prizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case ENorthVnBetOption.three_last_special_prize_number:
      isWin = checkLastThreeDigits(
        results.special_prizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case ENorthVnBetOption.three_first_special_prize_number:
      isWin = checkFirstThreeDigits(
        results.special_prizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case ENorthVnBetOption.two_last_any_prize_number:
      isWin = checkLastTwoDigits(allPrizes, bet.chosen_number[0].toString());
      multiplier = checkHowManyLastTwoDigits(
        allPrizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case ENorthVnBetOption.two_first_any_prize_number:
      isWin = checkFirstTwoDigits(allPrizes, bet.chosen_number[0].toString());
      multiplier = checkHowManyFirstTwoDigits(
        allPrizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case ENorthVnBetOption.three_last_any_prize_number:
      isWin = checkLastThreeDigits(allPrizes, bet.chosen_number[0].toString());
      multiplier = checkHowManyLastThreeDigits(
        allPrizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case ENorthVnBetOption.two_of_two_last_any_prize_number:
      isWin =
        allPrizes.filter((number) =>
          checkLastTwoDigits(
            bet.chosen_number.map((number) => number.toString()),
            number.slice(-2),
          ),
        ).length >= 2;
      break;
    case ENorthVnBetOption.three_of_two_last_any_prize_number:
      isWin =
        allPrizes.filter((number) =>
          checkLastTwoDigits(
            bet.chosen_number.map((number) => number.toString()),
            number.slice(-2),
          ),
        ).length >= 3;
      break;
    case ENorthVnBetOption.four_of_two_last_any_prize_number:
      isWin =
        allPrizes.filter((number) =>
          checkLastTwoDigits(
            bet.chosen_number.map((number) => number.toString()),
            number.slice(-2),
          ),
        ).length >= 4;
      break;
    default:
      isWin = false;
      break;
  }
  return { isWin, multiplier };
}

export function isMiddleVnBetValid(
  betOption: EMiddleVnBetOption,
  chosenNumber: string[],
) {
  let isBetValid: boolean;
  switch (betOption) {
    case EMiddleVnBetOption.two_last_special_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 2;
      break;
    case EMiddleVnBetOption.two_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 2;
      break;
    case EMiddleVnBetOption.three_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 3;
      break;
    case EMiddleVnBetOption.three_last_special_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 3;
      break;
    case EMiddleVnBetOption.three_first_special_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 3;
      break;
    case EMiddleVnBetOption.three_last_seventh_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 3;
      break;
    case EMiddleVnBetOption.two_of_two_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 2 &&
        chosenNumber.every((number) => number.toString().length == 2);
      break;
    case EMiddleVnBetOption.three_of_two_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 3 &&
        chosenNumber.every((number) => number.toString().length == 2);
      break;
    case EMiddleVnBetOption.four_of_two_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 4 &&
        chosenNumber.every((number) => number.toString().length == 2);
      break;
    case EMiddleVnBetOption.two_first_eighth_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 2;
      break;
    default:
      isBetValid = false;
  }
  return isBetValid;
}

export function CalculateMiddleVnBetWin(
  bet: MiddleVnBet,
  results: MiddleVnResults,
): { isWin: boolean; multiplier: number } {
  let isWin: boolean,
    multiplier: number = 1;

  if (!isMiddleVnBetValid(bet.bet_option, bet.chosen_number))
    throw Error(`bet_option invalid`);

  const allPrizes = [
    ...results.special_prizes,
    ...results.first_prizes,
    ...results.second_prizes,
    ...results.third_prizes,
    ...results.fourth_prizes,
    ...results.fifth_prizes,
    ...results.sixth_prizes,
    ...results.seventh_prizes,
    ...results.eighth_prizes,
  ];
  switch (bet.bet_option) {
    case EMiddleVnBetOption.two_last_special_prize_number:
      isWin = checkLastTwoDigits(
        results.special_prizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case EMiddleVnBetOption.three_last_special_prize_number:
      isWin = checkLastThreeDigits(
        results.special_prizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case EMiddleVnBetOption.three_first_special_prize_number:
      isWin = checkFirstThreeDigits(
        results.special_prizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case EMiddleVnBetOption.three_last_seventh_prize_number:
      isWin = checkLastThreeDigits(
        results.seventh_prizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case EMiddleVnBetOption.two_last_any_prize_number:
      isWin = checkLastTwoDigits(allPrizes, bet.chosen_number[0].toString());
      multiplier = checkHowManyLastTwoDigits(
        allPrizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case EMiddleVnBetOption.three_last_any_prize_number:
      isWin = checkLastThreeDigits(allPrizes, bet.chosen_number[0].toString());
      multiplier = checkHowManyLastThreeDigits(
        allPrizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case EMiddleVnBetOption.two_of_two_last_any_prize_number:
      isWin =
        allPrizes.filter((number) =>
          checkLastTwoDigits(
            bet.chosen_number.map((number) => number.toString()),
            number.slice(-2),
          ),
        ).length >= 2;
      break;
    case EMiddleVnBetOption.three_of_two_last_any_prize_number:
      isWin =
        allPrizes.filter((number) =>
          checkLastTwoDigits(
            bet.chosen_number.map((number) => number.toString()),
            number.slice(-2),
          ),
        ).length >= 3;
      break;
    case EMiddleVnBetOption.four_of_two_last_any_prize_number:
      isWin =
        allPrizes.filter((number) =>
          checkLastTwoDigits(
            bet.chosen_number.map((number) => number.toString()),
            number.slice(-2),
          ),
        ).length >= 4;
      break;
    case EMiddleVnBetOption.two_first_eighth_prize_number:
      isWin = checkFirstTwoDigits(
        results.eighth_prizes,
        bet.chosen_number[0].toString(),
      );
      break;
    default:
      isWin = false;
      break;
  }
  return { isWin, multiplier };
}

export function isSouthVnBetValid(
  betOption: ESouthVnBetOption,
  chosenNumber: string[],
) {
  let isBetValid: boolean;
  switch (betOption) {
    case ESouthVnBetOption.two_last_special_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 2;
      break;
    case ESouthVnBetOption.two_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 2;
      break;
    case ESouthVnBetOption.three_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 3;
      break;
    case ESouthVnBetOption.three_last_seventh_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 3;
      break;
    case ESouthVnBetOption.three_last_special_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 3;
      break;
    case ESouthVnBetOption.three_first_special_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 3;
      break;
    case ESouthVnBetOption.two_of_two_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 2 &&
        chosenNumber.every((number) => number.toString().length == 2);
      break;
    case ESouthVnBetOption.three_of_two_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 3 &&
        chosenNumber.every((number) => number.toString().length == 2);
      break;
    case ESouthVnBetOption.four_of_two_last_any_prize_number:
      isBetValid =
        chosenNumber.length == 4 &&
        chosenNumber.every((number) => number.toString().length == 2);
      break;
    case ESouthVnBetOption.two_first_eighth_prize_number:
      isBetValid =
        chosenNumber.length == 1 && chosenNumber[0].toString().length == 2;
      break;
    default:
      isBetValid = false;
  }
  return isBetValid;
}

export function CalculateSouthVnBetWin(
  bet: SouthVnBet,
  results: SouthVnResults,
): { isWin: boolean; multiplier: number } {
  let isWin: boolean,
    multiplier: number = 1;

  const allPrizes = [
    ...results.special_prizes,
    ...results.first_prizes,
    ...results.second_prizes,
    ...results.third_prizes,
    ...results.fourth_prizes,
    ...results.fifth_prizes,
    ...results.sixth_prizes,
    ...results.seventh_prizes,
    ...results.eighth_prizes,
  ];

  switch (bet.bet_option) {
    case ESouthVnBetOption.two_last_special_prize_number:
      isWin = checkLastTwoDigits(
        results.special_prizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case ESouthVnBetOption.three_last_special_prize_number:
      isWin = checkLastThreeDigits(
        results.special_prizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case ESouthVnBetOption.three_first_special_prize_number:
      isWin = checkFirstThreeDigits(
        results.special_prizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case ESouthVnBetOption.three_last_seventh_prize_number:
      isWin = checkLastThreeDigits(
        results.seventh_prizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case ESouthVnBetOption.two_last_any_prize_number:
      isWin = checkLastTwoDigits(allPrizes, bet.chosen_number[0].toString());
      multiplier = checkHowManyLastTwoDigits(
        allPrizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case ESouthVnBetOption.three_last_any_prize_number:
      isWin = checkLastThreeDigits(allPrizes, bet.chosen_number[0].toString());
      multiplier = checkHowManyLastThreeDigits(
        allPrizes,
        bet.chosen_number[0].toString(),
      );
      break;
    case ESouthVnBetOption.two_of_two_last_any_prize_number:
      isWin =
        allPrizes.filter((number) =>
          checkLastTwoDigits(
            bet.chosen_number.map((number) => number.toString()),
            number.slice(-2),
          ),
        ).length >= 2;
      break;
    case ESouthVnBetOption.three_of_two_last_any_prize_number:
      isWin =
        allPrizes.filter((number) =>
          checkLastTwoDigits(
            bet.chosen_number.map((number) => number.toString()),
            number.slice(-2),
          ),
        ).length >= 3;
      break;
    case ESouthVnBetOption.four_of_two_last_any_prize_number:
      isWin =
        allPrizes.filter((number) =>
          checkLastTwoDigits(
            bet.chosen_number.map((number) => number.toString()),
            number.slice(-2),
          ),
        ).length >= 4;
      break;
    case ESouthVnBetOption.two_first_eighth_prize_number:
      isWin = checkFirstTwoDigits(
        results.eighth_prizes,
        bet.chosen_number[0].toString(),
      );
      break;
    default:
      isWin = false;
      break;
  }
  return { isWin, multiplier };
}
