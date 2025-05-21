import React from "react";
import {Button, Dialog, DialogActions, DialogContent, DialogTitle} from "@mui/material";
import {useTranslation} from "react-i18next";
import {API_BASE_URL} from "./Const";

const fetchPdfDocument = async (id, onError) => {
    if (!id) {
        onError();
        return; // TODO: Is this needed?
    }

    try {
        const response = await fetch(`${API_BASE_URL || 'http://localhost:8080'}/invoices/${id}/document`, {
            method: 'GET',
            headers: {
                'Accept': 'application/pdf'
            }
        });

        if (!response.ok) {
            console.error('Failed to fetch document for invoice with id: ', id)
            onError();
            return; // TODO: Is this needed?
        }

        const blob = await response.blob();
        return URL.createObjectURL(blob);
    } catch (error) {
        // setErrorDialog({open: true, message: "Failed to fetch document"});
        console.error('Error fetching invoice document:', error);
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
                        }}>{t('common.close', 'Close')}</Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default PdfDialog;
export {fetchPdfDocument};
