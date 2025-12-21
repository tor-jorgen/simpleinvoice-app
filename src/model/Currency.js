const Currency = Object.freeze({
  NOK: 'NOK',
  EUR: 'EUR',
  NONE: 'NONE',
});

let nok = { value: Currency.NOK, labelKey: 'currency.NOK' };
let eur = { value: Currency.EUR, labelKey: 'currency.EUR' };
let none = { value: Currency.NONE, labelKey: 'currency.NONE' };

const getCurrencies = () => {
  return [nok, eur, none];
};

const getCurrencyLabelKey = (currency) => {
  return `currency.${currency}`;
};

export default Currency;

export { getCurrencies, getCurrencyLabelKey };
