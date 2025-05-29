import {useTranslation} from "react-i18next";

const TranslationLabel = ({labelId}) => {
    const {t} = useTranslation();
    return (
        <div>{t(labelId)}</div>
    );
}

export default TranslationLabel;
