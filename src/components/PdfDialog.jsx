import React from "react";
import {Button, Dialog, DialogActions, DialogContent, DialogTitle} from "@mui/material";
import {useTranslation} from "react-i18next";
import {fetchInvoiceDocument} from "../api/invoice";

const fetchPdfDocument = async (id, onError) => {
    if (!id) {
        onError();
        return null;
    }

    const result = await fetchInvoiceDocument(id);
    if (result.ok) {
        return result.item;
    } else {
        onError();
        return null;
    }
};

const PdfDialog = ({titleKey, pdfDocumentUrl, onClose}) => {
    const {t} = useTranslation();

    return (
        <>
            <Dialog open={pdfDocumentUrl} fullWidth maxWidth="lg"
                    slotProps={{
                        paper: {
                            sx: {
                                resize: 'both',
                                overflow: 'auto',
                                minWidth: '300px',
                                minHeight: '1000px',
                            },
                        },
                    }}>
                <DialogTitle>{t(titleKey)}</DialogTitle>
                <DialogContent sx={{height: '80vh', p: 0}}>
                    <iframe
                        src={pdfDocumentUrl}
                        width="100%"
                        height="100%"
                        title="document"
                    />
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => {
                            URL.revokeObjectURL(pdfDocumentUrl);
                            if (onClose) {
                                onClose()
                            }
                        }}>{t('buttons.close')}</Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default PdfDialog;
export {fetchPdfDocument};
