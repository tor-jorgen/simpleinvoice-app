import React from "react";
import {useTranslation} from "react-i18next";
import {Button, Dialog, DialogActions, DialogContent, DialogTitle} from "@mui/material";

const ErrorDialog = ({errorKey, openDialog, onClose}) => {
    const {t} = useTranslation();
    return (
        <Dialog open={openDialog} onClose={() => onClose()}>
            <DialogTitle color="error">{t('common.error.title')}</DialogTitle>
            <DialogContent>{t(errorKey)}</DialogContent>
            <DialogActions>
                <Button onClick={() => onClose()} color="primary" autoFocus>{t('buttons.ok')}</Button>
            </DialogActions>
        </Dialog>
    );
}

export default ErrorDialog;
