import SettingsType from '../../model/SettingsType.ts';
import { currencyFromString } from '../../model/Currency.ts';
import Decimal from 'decimal.js';
import { createDecimalNumber } from '../../model/DecimalNumber.ts';
import { stripEmpty } from '../../utils/propertyUtil.ts';

interface SettingsJson {
  id: string;
  default_due_days: number;
  last_invoice_number: number;
  default_tax_percentage: Decimal;
  default_currency: string;
  default_email_subject: string | null;
  default_email_text: string | null;
}

interface SettingsJsonNoId {
  default_due_days: number;
  last_invoice_number: number;
  default_tax_percentage: Decimal;
  default_currency: string;
  default_email_subject: string | null;
  default_email_text: string | null;
}

const toSettings = (json: SettingsJson): SettingsType => {
  return {
    id: json.id,
    defaultDueDays: json.default_due_days ?? 0,
    lastInvoiceNumber: json.last_invoice_number ?? 0,
    defaultTaxPercentage: createDecimalNumber(json.default_tax_percentage ?? 0),
    defaultCurrency: currencyFromString(json.default_currency),
    defaultEmailSubject: stripEmpty(json.default_email_subject),
    defaultEmailText: stripEmpty(json.default_email_text),
  };
};

const fromSettings = (settings: SettingsType): SettingsJsonNoId => {
  return {
    default_due_days: settings.defaultDueDays,
    last_invoice_number: settings.lastInvoiceNumber,
    default_tax_percentage: settings.defaultTaxPercentage.value ?? Decimal(0),
    default_currency: settings.defaultCurrency.value,
    default_email_subject: stripEmpty(settings.defaultEmailSubject),
    default_email_text: stripEmpty(settings.defaultEmailText),
  };
};

export { toSettings, fromSettings };
