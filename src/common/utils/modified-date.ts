export function extractDayMonthFromTitle(inputString: string): {
  day: number;
  month: number;
} {
  const datePattern = /NGÀY (\d{2})\/(\d{2})/;
  const match = inputString.match(datePattern);

  if (!match) {
    throw new Error('Invalid date format in input string');
  }

  const [, day, month] = match;
  return { day: parseInt(day), month: parseInt(month) };
}

export function extractDateFromLink(link: string): Date {
  const regex = /ngay-(\d+)-(\d+)-(\d+)/;
  const match = link.match(regex);

  if (match) {
    const [, day, month, year] = match.map(Number);
    return new Date(year, month - 1, day);
  }

  throw new Error('Invalid link format');
}

export function newDateFromDayMonth(
  day: number,
  month: number,
  daysToAddOrSubtract: number = 0,
) {
  const year = new Date().getFullYear();
  const date = new Date(year, month - 1, day, 0, 0, 0); // Giờ phút giây mặc định là 0
  date.setDate(date.getDate() + daysToAddOrSubtract); // Thêm hoặc trừ số ngày

  return date;
}

export const compareDateByDayMonthYear = (date1: Date, date2: Date) => {
  // So sánh theo ngày tháng năm
  // Nếu date1 > date2 thì trả về 1
  // Nếu date1 < date2 thì trả về -1
  // Nếu date1 == date2 thì trả về 0
  if (date1.getFullYear() > date2.getFullYear()) return 1;
  if (date1.getFullYear() < date2.getFullYear()) return -1;
  if (date1.getMonth() > date2.getMonth()) return 1;
  if (date1.getMonth() < date2.getMonth()) return -1;
  if (date1.getDate() > date2.getDate()) return 1;
  if (date1.getDate() < date2.getDate()) return -1;
  return 0;
};
