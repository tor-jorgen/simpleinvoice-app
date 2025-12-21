import { useTranslation } from 'react-i18next';

interface TranslationLabelProps {
  labelId: string;
}

const TranslationLabel = ({ labelId }: TranslationLabelProps) => {
  const { t } = useTranslation();
  return <div>{t(labelId)}</div>;
};

export default TranslationLabel;
