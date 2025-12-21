import { addDays } from 'date-fns';

const dateAddDays = (days) => addDays(new Date(), days);

const parseDate = (date) => {
  return date && !isNaN(Date.parse(date)) ? new Date(date) : '';
};

const dateToString = (date) => {
  return date ? (date instanceof Date ? date.toISOString() : date) : null;
};

export { dateAddDays, parseDate, dateToString };
