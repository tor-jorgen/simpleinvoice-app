import React, {useEffect, useMemo, useState} from 'react';
import {Box, Container, Paper, Typography} from '@mui/material';
import {useTranslation} from 'react-i18next';
import {useNavigate} from 'react-router-dom';
import EnhancedTable, {Align, CellType, Order} from "../components/EnhancedTable";
import {AdapterDateFns} from "@mui/x-date-pickers/AdapterDateFns";
import {LocalizationProvider} from "@mui/x-date-pickers/LocalizationProvider";
import {getInvoices} from "../api/invoice";
import PdfDialog, {fetchPdfDocument} from "../components/PdfDialog";
import ErrorDialog from "../components/ErrorDialog";
import {toLocalizedCurrency, toLocalizedDate} from "../utils/localUtils";

const NO_OF_ROWS_PER_PAGE = 'open_invoices.noOfRowsPerPage';

const columns = [
    // {
    //     id: 'checkbox',
    //     type: CellType.CHECKBOX,
    //     disablePadding: false,
    //     label: '',
    //     align: Align.NONE,
    //     filterable: false,
    // },
    {
        id: 'invoiceNumber',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'open_invoices.table.invoice_no',
        align: Align.RIGHT,
        filterable: true,
    },
    {
        id: 'householdName',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'open_invoices.table.household',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'address',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'open_invoices.table.address',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'status',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'open_invoices.table.status',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'generatedDate',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'open_invoices.table.generated_time',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'dueDate',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'open_invoices.table.due_date',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'lines',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'open_invoices.table.products',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'totalPrice',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'open_invoices.table.total_price',
        align: Align.RIGHT,
        filterable: true,
    },
    {
        id: 'tags',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'open_invoices.table.tags',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'actions',
        type: CellType.ACTIONS,
        disablePadding: false,
        label: 'open_invoices.table.actions',
        align: Align.LEFT,
        filterable: false,
    },
];

export default function OpenInvoices() {
    const {t, i18n} = useTranslation();
    const navigate = useNavigate();
    const [invoices, setInvoices] = useState([]);
    const [loadError, setLoadError] = useState(false);

    const noOfRosPerPage = parseInt(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 10) || 50;

    // Dialogs
    const [errorDialog, setErrorDialog] = useState({open: false, messageKey: null});
    const [pdfDocumentUrl, setPdfDocumentUrl] = useState(null);

    // When form loads
    useEffect(() => {
        getInvoices(false, true).then(result => {
            result.ok ? setInvoices(result.list) : setLoadError(true);
        })
    }, []);

    const dueYears = useMemo(() => {
        const years = invoices
            .map(inv => inv.due_date ? new Date(inv.due_date).getFullYear() : null)
            .filter(y => y !== null);
        return Array.from(new Set(years)).sort((a, b) => b - a);
    }, [invoices]);

    const toInvoiceLines = () => {
        return invoices ? invoices.map(inv => {
            const lines = inv.lines.map(l => `${l.product.name} x ${l.quantity}`)
            const tags = inv.tags ? inv.tags.map(t => t.name) : []
            return {
                id: inv.id,
                invoiceNumber: inv.invoice_number,
                householdName: inv.household.name,
                address: inv.household.address,
                status: t(`invoice.status.${inv.status}`),
                generatedDate: toLocalizedDate(inv.generatedTime),
                dueDate: toLocalizedDate(inv.dueDate),
                lines: lines,
                totalPrice: toLocalizedCurrency(inv.totalPrice),
                tags: tags,
                actions: {
                    edit: true,
                    delete: false,
                    doc: true
                }
            }
        }) : [];
    }

    const handleEdit = (invoiceId) => {
        navigate(`/invoices/${invoiceId}`, {state: {ids: [invoiceId]}})
    }

    const handleShowDoc = (invoiceId) => {
        fetchPdfDocument(getInvoice(invoiceId).id, () => {
            setErrorDialog({open: true, messageKey: 'invoices.error.document'})
        }).then(url => setPdfDocumentUrl(url))
    }
    const closeErrorDialog = () => {
        setErrorDialog({open: false, messageKey: null});
    };

    const getInvoice = (id) => {
        return invoices.find(i => i.id === id);
    }

    const handleChangedDefaultNoOfRows = (rows) => {
        localStorage.setItem(NO_OF_ROWS_PER_PAGE, rows);
    }

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Container maxWidth='lg'>
                <Box sx={{mx: 'auto', mt: 2, mb: 2}}>
                    <Paper>
                        <Typography variant="h4" gutterBottom>{t('open_invoices.title')}</Typography>
                        {loadError && (
                            <Typography color="error" sx={{mb: 0}}>
                                {t('common.server_unavailable')}
                            </Typography>
                        )}
                    </Paper>
                </Box>
                <Box sx={{mx: 'auto', mt: 2}}>
                    <EnhancedTable header={t('invoices.table.header.title')}
                                   columns={columns}
                                   rows={toInvoiceLines()}
                                   initialOrderBy={'invoiceNumber'}
                                   initialOrder={Order.DESCENDING}
                                   isDisabled={loadError}
                                   isRowSelectable={false}
                                   canEdit={(invoiceId) => {
                                       return true;
                                   }}
                                   onEdit={handleEdit}
                                   canDelete={() => {
                                       return false;
                                   }}
                                   onDelete={() => {
                                   }}
                                   canShowDoc={() => {
                                       return true;
                                   }}
                                   onShowDoc={handleShowDoc}
                                   defaultRowPerPage={noOfRosPerPage}
                                   onChangedDefaultRowsPerPage={handleChangedDefaultNoOfRows}
                                   shouldFocusFilter={true}
                                   editTooltipKey={"open_invoices.table.edit_tooltip"}
                    />
                </Box>
            </Container>

            <PdfDialog titleKey={'invoices.document_dialog.title'} pdfDocumentUrl={pdfDocumentUrl}
                       onClose={() => setPdfDocumentUrl(null)}/>

            <ErrorDialog errorKey={errorDialog.messageKey} openDialog={errorDialog.open} onClose={closeErrorDialog}/>
        </LocalizationProvider>
    );
}
