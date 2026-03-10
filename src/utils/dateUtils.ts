import { addDays } from 'date-fns';

const dateAddDays = (days: number): Date => addDays(new Date(), days);

const parseDate = (date: string): Date | null => {
  return date && !Number.isNaN(Date.parse(date)) ? new Date(date) : null;
};

const dateToString = (date: Date | string | null): string | null => {
  if (!date) {
    return null;
  }
  return date instanceof Date ? date.toISOString() : date;
};

export { dateAddDays, parseDate, dateToString };
