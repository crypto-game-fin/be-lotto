export enum ESouthVnBetOption {
  two_last_special_prize_number = 'two_last_special_prize_number',
  two_last_any_prize_number = 'two_last_any_prize_number',
  three_last_any_prize_number = 'three_last_any_prize_number',
  three_last_special_prize_number = 'three_last_special_prize_number',
  three_first_special_prize_number = 'three_first_special_prize_number',
  three_last_seventh_prize_number = 'three_last_seventh_prize_number',
  two_of_two_last_any_prize_number = 'two_of_two_last_any_prize_number',
  three_of_two_last_any_prize_number = 'three_of_two_last_any_prize_number',
  four_of_two_last_any_prize_number = 'four_of_two_last_any_prize_number',
  two_first_eighth_prize_number = 'two_first_eighth_prize_number',
}

export const southPointPrices = {
  [ESouthVnBetOption.two_last_special_prize_number]: 1000, // 1:70 | 1:100
  [ESouthVnBetOption.two_last_any_prize_number]: 18000, // 1:4.44 | 1:5.6
  [ESouthVnBetOption.three_last_any_prize_number]: 17000, // 1:47.05 || 1:58.82
  [ESouthVnBetOption.three_last_special_prize_number]: 1000, // 1:900 | 1:1000
  [ESouthVnBetOption.three_first_special_prize_number]: 1000, // 1:900 | 1:1000
  [ESouthVnBetOption.three_last_seventh_prize_number]: 1000, // 1:900 | 1:1000
  [ESouthVnBetOption.two_of_two_last_any_prize_number]: 10000, // 1:28 | 1:32.32
  [ESouthVnBetOption.three_of_two_last_any_prize_number]: 10000, // 1:150 | 1:198.41
  [ESouthVnBetOption.four_of_two_last_any_prize_number]: 10000, // 1:750 | 1:1282.51
  [ESouthVnBetOption.two_first_eighth_prize_number]: 1000, // 1:70 | 1:100
};

export const southRewardPerPoint = {
  [ESouthVnBetOption.two_last_special_prize_number]: 70000,
  [ESouthVnBetOption.two_last_any_prize_number]: 80000,
  [ESouthVnBetOption.three_last_any_prize_number]: 800000,
  [ESouthVnBetOption.three_last_special_prize_number]: 400000,
  [ESouthVnBetOption.three_first_special_prize_number]: 400000,
  [ESouthVnBetOption.three_last_seventh_prize_number]: 400000,
  [ESouthVnBetOption.two_of_two_last_any_prize_number]: 280000,
  [ESouthVnBetOption.three_of_two_last_any_prize_number]: 1500000,
  [ESouthVnBetOption.four_of_two_last_any_prize_number]: 7500000,
  [ESouthVnBetOption.two_first_eighth_prize_number]: 70000,
};
