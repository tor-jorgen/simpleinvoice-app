import Selectable from './Selectable.ts';

const Currency = {
  NOK: {
    value: 'NOK',
    labelKey: 'currency.NOK.name',
    symbolLabelKey: 'currency.NOK.symbol',
  },
  EUR: {
    value: 'EUR',
    labelKey: 'currency.EUR.name',
    symbolLabelKey: 'currency.EUR.symbol',
  },
  NONE: {
    value: 'NONE',
    labelKey: 'currency.NONE.name',
    symbolLabelKey: 'currency.NONE.symbol',
  },
} as const satisfies Record<string, Selectable>;

type Currency = (typeof Currency)[keyof typeof Currency];

const getCurrencies = (): Currency[] => {
  return Object.values(Currency);
};

const currencyFromString = (str: string): Currency => Currency[str as keyof typeof Currency] ?? Currency.NONE;

export default Currency;
export { getCurrencies, currencyFromString };
