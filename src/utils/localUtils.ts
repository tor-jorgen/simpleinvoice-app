import { enUS, nb, nn } from 'date-fns/locale';
import Decimal from 'decimal.js';

const ENGLISH = 'en';
const NORWEGIAN = 'nb';

const US_LOCALE = { locale: enUS, languageCode: ENGLISH, labelKey: 'user_settings.english' };
const supportedLocales = [US_LOCALE, { locale: nb, languageCode: NORWEGIAN, labelKey: 'user_settings.norwegian' }];

const toLocale = (language: string) => {
  for (const l of supportedLocales) {
    if (language === l.languageCode) {
      return l;
    }
  }
  // Default locale
  return US_LOCALE;
};

const getLanguage = () => {
  // Get language stored by user or language from browser
  const lang = localStorage.getItem('language') || navigator.language;
  if (lang === NORWEGIAN || lang === nb.code || lang === nn.code) {
    return NORWEGIAN;
  } else {
    // Default language
    return ENGLISH;
  }
};

const getLocale = () => {
  return toLocale(getLanguage());
};

const getDecimalSeparator = (localeCode: string | null = null): string => {
  const code = localeCode === null ? getLocale().locale.code : localeCode;
  const numberWithDecimal = 1.1;
  return (
    Intl?.NumberFormat(code)
      ?.formatToParts(numberWithDecimal)
      ?.find((part) => part.type === 'decimal')?.value ?? '.'
  );
};

const toLocalizedNumber = (number: number) => {
  const separator = getDecimalSeparator();
  // Intl.NumberFormat(code).format(number) will remove decimal places if 0, so do a text replace instead
  return (number?.toString() || '0').replace('.', separator);
};

const fromLocalizedNumber = (number: number) => {
  const separator = getDecimalSeparator();
  return number ? parseFloat(number.toString().replace(separator, '.')) : null;
};

const toLocalizedCurrency = (decimal: Decimal | null) => {
  if (!decimal) {
    return '';
  }

  const val = decimal || Decimal(0);
  // if (typeof val !== 'number') {
  //   val = parseFloat(val);
  // }
  const strVal = val.toFixed(2);
  // Intl.NumberFormat(code).format(number) will remove decimal places if 0, so do a text replace instead
  return strVal.replace('.', getDecimalSeparator());
};

const _fromLocalizedCurrency = (number: string) => {
  const separator = getDecimalSeparator();
  return number ? parseFloat(number.replace(separator, '.')) : null;
};

const toLocalizedDate = (date: Date, localeCode = null) => {
  const code = localeCode === null ? getLocale().locale.code : localeCode;
  return Intl.DateTimeFormat(code).format(date);
};

export {
  supportedLocales,
  getLanguage,
  getLocale,
  getDecimalSeparator,
  toLocalizedNumber,
  fromLocalizedNumber,
  toLocalizedCurrency,
  toLocalizedDate,
};
