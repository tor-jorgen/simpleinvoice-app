import {addDays, format} from 'date-fns';

const dateAddDaysAndToString = (days) => format(addDays(new Date(), days), 'yyyy-MM-dd');
const dateAddDays = (days) => addDays(new Date(), days);

export {dateAddDays, dateAddDaysAndToString};
