import {addDays, format} from 'date-fns';

const dateAddDaysAndToString = (days) => format(addDays(new Date(), days), 'yyyy-MM-dd');

export {dateAddDaysAndToString};
