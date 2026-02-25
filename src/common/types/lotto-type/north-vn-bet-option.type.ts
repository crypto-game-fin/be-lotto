export enum ENorthVnBetOption {
  two_last_special_prize_number = 'two_last_special_prize_number', // ăn 70 nếu từ đại lý
  two_first_special_prize_number = 'two_first_special_prize_number', // ăn 70 nếu từ đại lý
  three_last_special_prize_number = 'three_last_special_prize_number', // ăn 600 nếu từ đại lý
  three_first_special_prize_number = 'three_first_special_prize_number', // ăn 600 nếu từ đại lý
  two_last_any_prize_number = 'two_last_any_prize_number', // ăn 80 nếu từ đại lý
  two_first_any_prize_number = 'two_first_any_prize_number', // ăn 80 nếu từ đại lý
  three_last_any_prize_number = 'three_last_any_prize_number',
  two_of_two_last_any_prize_number = 'two_of_two_last_any_prize_number', // ăn 10 nếu từ đại lý
  three_of_two_last_any_prize_number = 'three_of_two_last_any_prize_number', // ăn 40 nếu từ đại lý
  four_of_two_last_any_prize_number = 'four_of_two_last_any_prize_number', // ăn 100 nếu từ đại lý
}

export const northPointPrices = {
  [ENorthVnBetOption.two_last_special_prize_number]: 1000, // 1:70 | 1:100
  [ENorthVnBetOption.two_first_special_prize_number]: 1000, // 1:70 | 1:100
  [ENorthVnBetOption.three_last_special_prize_number]: 1000, // 1:900 | 1:1000
  [ENorthVnBetOption.three_first_special_prize_number]: 1000, // 1:900 | 1:1000
  [ENorthVnBetOption.two_last_any_prize_number]: 23000, // 1:3.47 | 1:3.70
  [ENorthVnBetOption.two_first_any_prize_number]: 23000, // 1:3.47 | 1:3.70
  [ENorthVnBetOption.three_last_any_prize_number]: 23000, // 1:39.13 || 1: 43.47
  [ENorthVnBetOption.two_of_two_last_any_prize_number]: 10000, // 1:10 | 1:14.1
  [ENorthVnBetOption.three_of_two_last_any_prize_number]: 10000, // 1:40 | 1:55.29
  [ENorthVnBetOption.four_of_two_last_any_prize_number]: 10000, // 1:100 | 1:223.45
};

export const northRewardPerPoint = {
  [ENorthVnBetOption.two_last_special_prize_number]: 70000,
  [ENorthVnBetOption.two_first_special_prize_number]: 70000,
  [ENorthVnBetOption.three_last_special_prize_number]: 400000,
  [ENorthVnBetOption.three_first_special_prize_number]: 400000,
  [ENorthVnBetOption.two_last_any_prize_number]: 80000,
  [ENorthVnBetOption.two_first_any_prize_number]: 80000,
  [ENorthVnBetOption.three_last_any_prize_number]: 350000,
  [ENorthVnBetOption.two_of_two_last_any_prize_number]: 100000,
  [ENorthVnBetOption.three_of_two_last_any_prize_number]: 400000,
  [ENorthVnBetOption.four_of_two_last_any_prize_number]: 1000000,
};
