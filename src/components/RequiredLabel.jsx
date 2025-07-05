import React from "react";

const RequiredLabel = ({label}) => {
    return (
        <span>
        {label} {<span style={{color: 'red'}}> *</span>}
    </span>
    );
}

export default RequiredLabel;
