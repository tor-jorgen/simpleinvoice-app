import React from "react";
import {useTranslation} from "react-i18next";
import {Button, Dialog, DialogActions, DialogContent, DialogTitle} from "@mui/material";
import {replaceArguments} from "../utils/textUtils";

const DeleteDialog = ({what, openDialog, onClose, onDelete, error}) => {
    const {t} = useTranslation();
    return (
        <Dialog open={openDialog} onClose={onClose}>
            <DialogTitle>{t('common.delete.title')}</DialogTitle>
            <DialogContent>{replaceArguments(t('common.delete.confirm'), [what])}</DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={error}>{t('buttons.cancel')}</Button>
                <Button onClick={onDelete} color="error" disabled={error}>{t('buttons.delete')}</Button>
            </DialogActions>
        </Dialog>
    );
}

export default DeleteDialog;
