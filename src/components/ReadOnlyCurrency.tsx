import { TextField } from '@mui/material';
import { toLocalizedCurrency } from '../utils/localUtils.ts';
import React from 'react';
import { useTranslation } from 'react-i18next';
import DecimalNumber from '../model/DecimalNumber.ts';
import Decimal from 'decimal.js';

interface ReadOnlyCurrencyProps {
  labelKey: string;
  value: DecimalNumber | null;
  defaultValue?: Decimal;
}

const ReadOnlyCurrency = ({ labelKey, value, defaultValue = new Decimal(0) }: ReadOnlyCurrencyProps) => {
  const { t } = useTranslation();

  return (
    <TextField
      label={t(labelKey)}
      value={toLocalizedCurrency(value?.value ?? defaultValue)}
      fullWidth
      slotProps={{
        input: {
          readOnly: true,
          disabled: true,
        },
        htmlInput: {
          sx: {
            textAlign: 'right',
          },
        },
      }}
    />
  );
};

export default ReadOnlyCurrency;
