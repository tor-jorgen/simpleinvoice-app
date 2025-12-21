import React from 'react';
import { useTranslation } from 'react-i18next';
import ListSelect from './ListSelect.tsx';
import { ACTIVE_ALL } from './Constants.ts';

interface ActiveSelectProps {
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

const ActiveSelect = ({ label, value, disabled, onChange }: ActiveSelectProps) => {
  const { t } = useTranslation();

  const items = [
    { value: ACTIVE_ALL, label: t('active.all') },
    { value: 'true', label: t('active.true') },
    { value: 'false', label: t('active.false') },
  ];

  return <ListSelect label={label} items={items} value={value} disabled={disabled} onChange={onChange} />;
};

export default React.memo(ActiveSelect);
