import React from "react";
import {useTranslation} from "react-i18next";
import {Alert, Snackbar} from "@mui/material";

const SnackbarInfo = ({msgKey, openDialog, onClose}) => {
    const {t} = useTranslation();
    return (
        <Snackbar
            open={openDialog}
            autoHideDuration={3000}
            onClose={onClose}
            anchorOrigin={{vertical: 'top', horizontal: 'center'}}
        >
            <Alert onClose={onClose} severity="success" sx={{width: '100%'}}>
                {t(msgKey)}
            </Alert>
        </Snackbar>
    );
}

export default SnackbarInfo;
