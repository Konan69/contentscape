const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function month_name(month: number): string {
  return MONTH_NAMES[month - 1] || 'Unknown';
}

export function getOrdinalSuffix(day: number): string {
  if (day > 3 && day < 21) return 'th';
  switch (day % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
}

export function formatDayWithWeekday(year: number, month: number, day: number): string {
  const date = new Date(year, month - 1, day);
  const weekday = WEEKDAY_NAMES[date.getDay()];
  const suffix = getOrdinalSuffix(day);
  return `${weekday} ${day}${suffix}`;
}

export function formatDayShort(year: number, month: number, day: number): string {
  const date = new Date(year, month - 1, day);
  const weekday = WEEKDAY_NAMES[date.getDay()].slice(0, 3);
  const suffix = getOrdinalSuffix(day);
  return `${weekday} ${day}${suffix}`;
}
