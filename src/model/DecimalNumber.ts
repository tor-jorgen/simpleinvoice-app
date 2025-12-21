import Decimal from 'decimal.js';
import { getDecimalSeparator } from '../utils/localUtils.ts';
import i18n from 'i18next';

interface DecimalNumber {
  value: Decimal | null;
  displayValue: string;
}

const decimalSeparator: string = getDecimalSeparator(i18n.resolvedLanguage);

const createDecimalNumber = (decimalValue?: Decimal | number | string): DecimalNumber => {
  let value: Decimal | null = null;
  let stringValue: string = '';
  if (decimalValue !== null && decimalValue !== undefined) {
    value = new Decimal(decimalValue);
    // Replace with localized separator
    stringValue = decimalValue.toString().replace('.', decimalSeparator);
  }
  return {
    value,
    displayValue: stringValue,
  };
};

const zero = () => createDecimalNumber(0);

export default DecimalNumber;
export { createDecimalNumber, zero };
