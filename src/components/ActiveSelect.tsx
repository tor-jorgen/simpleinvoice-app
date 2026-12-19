import React from 'react';
import { useTranslation } from 'react-i18next';
import ListSelect from './ListSelect.tsx';

interface ActiveSelectProps {
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

enum ActiveSelectState {
  ALL = 'all',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

const ActiveSelect = ({ label, value, disabled, onChange }: ActiveSelectProps) => {
  const { t } = useTranslation();

  const items = [
    { value: ActiveSelectState.ALL, label: t('active.all') },
    { value: ActiveSelectState.ACTIVE, label: t('active.true') },
    { value: ActiveSelectState.INACTIVE, label: t('active.false') },
  ];

  return <ListSelect label={label} items={items} value={value} disabled={disabled} onChange={onChange} />;
};

export { ActiveSelectState };
export default React.memo(ActiveSelect);
