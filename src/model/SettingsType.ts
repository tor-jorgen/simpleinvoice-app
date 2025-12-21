import Identifiable from './Identifiable.ts';
import Currency from './Currency.ts';
import DecimalNumber from './DecimalNumber.ts';

export default interface SettingsType extends Identifiable {
  id: string;
  defaultDueDays: number;
  lastInvoiceNumber: number;
  defaultTaxPercentage: DecimalNumber;
  defaultCurrency: Currency;
  defaultEmailSubject: string | null;
  defaultEmailText: string | null;
}
