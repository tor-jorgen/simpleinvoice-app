import React from "react";

const RequiredLabel = ({label}) => {
    return (
        <span>
        {label} {<span style={{color: '#d32f2f'}}> *</span>}
    </span>
    );
}

export default RequiredLabel;
