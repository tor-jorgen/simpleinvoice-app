import React from "react";

const REQUIRED_COLOR = '#d32f2f'

const RequiredLabel = ({label}) => {
    return (
        <span>
        {label} {<span style={{color: REQUIRED_COLOR}}> *</span>}
    </span>
    );
}

export default RequiredLabel;
export {REQUIRED_COLOR};