import React from "react";
import {useTranslation} from "react-i18next";

const RequiredLabel = ({labelKey,}) => {
    const {t} = useTranslation();
    return (
        <span>
        {t(labelKey)} {<span style={{color: '#d32f2f'}}> *</span>}
    </span>
    );
}

export default RequiredLabel;
