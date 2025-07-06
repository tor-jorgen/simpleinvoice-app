import {addDays, format} from 'date-fns';

const dateAddDaysAndToString = (days) => format(addDays(new Date(), days), 'yyyy-MM-dd');
const dateAddDays = (days) => addDays(new Date(), days);

const parseDate = (date) => {
    return date && !isNaN(Date.parse(date)) ? new Date(date) : '';
}


export {dateAddDays, dateAddDaysAndToString, parseDate};
