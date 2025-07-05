import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Container,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography
} from '@mui/material';
import {useTranslation} from 'react-i18next';
import {useNavigate} from 'react-router-dom';
import {Edit as EditIcon, Refresh as RefreshIcon} from '@mui/icons-material';

function descendingComparator(a, b, orderBy) {
    if (b[orderBy] < a[orderBy]) {
        return -1;
    }
    if (b[orderBy] > a[orderBy]) {
        return 1;
    }
    return 0;
}

function getComparator(order, orderBy) {
    return order === 'desc'
        ? (a, b) => descendingComparator(a, b, orderBy)
        : (a, b) => -descendingComparator(a, b, orderBy);
}

function stableSort(array, comparator) {
    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
        const order = comparator(a[0], b[0]);
        if (order !== 0) return order;
        return a[1] - b[1];
    });
    return stabilizedThis.map((el) => el[0]);
}

const columns = [
    {id: 'invoice_number', label: 'open_invoices.table.invoice_no', default: 'Invoice No'},
    {id: 'household', label: 'open_invoices.table.household', default: 'Household'},
    {id: 'generated_date', label: 'open_invoices.table.date', default: 'Date'},
    {id: 'due_date', label: 'open_invoices.table.due_date', default: 'Due Date'},
    {id: 'total_price', label: 'open_invoices.table.amount', default: 'Amount'},
    {id: 'status', label: 'open_invoices.table.status', default: 'Status'},
    {id: 'tags', label: 'open_invoices.table.tags', default: 'Tags'},
    {id: 'actions', label: 'open_invoices.table.actions', default: 'Actions'}
];

export default function OpenInvoices() {
    const {t, i18n} = useTranslation();
    const navigate = useNavigate();
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('');
    const [dueYear, setDueYear] = useState('');
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('invoice_number');
    const [serverUnavailable, setServerUnavailable] = useState(false);

    const fetchInvoices = useCallback(() => {
        setLoading(true);
        fetch('http://localhost:8080/invoices?open_only=true', {cache: 'no-store'})
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch open invoices');
                return res.json();
            })
            .then(data => {
                setInvoices(Array.isArray(data.invoices) ? data.invoices : []);
                setError('');
                setServerUnavailable(false);
            })
            .catch(err => {
                setError(t('common.server_unavailable', 'Server unavailable. Please try again later.'));
                setInvoices([]);
                setServerUnavailable(true);
            })
            .finally(() => setLoading(false));
    }, [t]);

    useEffect(() => {
        fetchInvoices();
    }, [fetchInvoices]);

    const handleRequestSort = (property) => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };

    const dueYears = useMemo(() => {
        const years = invoices
            .map(inv => inv.due_date ? new Date(inv.due_date).getFullYear() : null)
            .filter(y => y !== null);
        return Array.from(new Set(years)).sort((a, b) => b - a);
    }, [invoices]);

    const filteredInvoices = invoices.filter(inv => {
        const text = filter.toLowerCase();
        // Due Year filter
        if (dueYear && dueYear !== 'all') {
            const year = inv.due_date ? new Date(inv.due_date).getFullYear().toString() : '';
            if (year !== dueYear) return false;
        }
        return (
            inv.invoice_number?.toString().toLowerCase().includes(text) ||
            (inv.household && typeof inv.household.name === 'string' && inv.household.name.toLowerCase().includes(text)) ||
            (typeof inv.status === 'string' && inv.status.toLowerCase().includes(text))
        );
    });

    // --- FOCUS MANAGEMENT FOR FILTER FIELD ---
    const filterRef = useRef(null);
    useEffect(() => {
        if (filterRef.current) {
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    filterRef.current.focus();
                    try {
                        if (filterRef.current.value.length === 0) {
                            filterRef.current.setSelectionRange(0, 0);
                        } else {
                            filterRef.current.setSelectionRange(filterRef.current.value.length, filterRef.current.value.length);
                        }
                    } catch {
                    }
                });
            });
        }
    }, []); // Focus on initial mount

    return (
        <Container maxWidth="lg" sx={{mt: 4, mb: 4}}>
            {/* Header Section */}
            <Box sx={{maxWidth: 1200, mx: 'auto', mt: 4, mb: 2}}>
                <Paper sx={{p: 3}}>
                    <Typography variant="h4" gutterBottom>{t('open_invoices.title', 'Open Invoices')}</Typography>
                    {serverUnavailable && (
                        <Typography color="error" sx={{mb: 0}}>
                            {t('common.server_unavailable', 'Server unavailable. Please try again later.')}
                        </Typography>
                    )}
                </Paper>
            </Box>
            {/* Search Filter Section */}
            <Box sx={{
                maxWidth: 1200,
                mx: 'auto',
                mb: 3,
                p: 0,
                bgcolor: 'transparent',
                boxShadow: 'none',
                borderRadius: 0,
                display: 'flex',
                gap: 2,
                alignItems: 'center',
                flexWrap: 'wrap',
                opacity: serverUnavailable ? 0.5 : 1,
                pointerEvents: serverUnavailable ? 'none' : 'auto'
            }}>
                <TextField
                    label={t('open_invoices.filter', 'Filter by all texts')}
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                    size="small"
                    sx={{minWidth: 320}}
                    disabled={serverUnavailable}
                    inputRef={filterRef}
                />
                <FormControl size="small" sx={{width: 140}} disabled={serverUnavailable}>
                    <InputLabel>{t('open_invoices.due_year', 'Due Year')}</InputLabel>
                    <Select
                        value={dueYear || 'all'}
                        label={t('open_invoices.due_year', 'Due Year')}
                        onChange={e => setDueYear(e.target.value)}
                    >
                        <MenuItem value="all">{t('open_invoices.all_years', 'All')}</MenuItem>
                        {dueYears.map(year => (
                            <MenuItem key={year} value={year.toString()}>{year}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <Button onClick={() => setFilter('')} variant="outlined"
                        disabled={serverUnavailable}>{t('open_invoices.clear_filter', 'Clear')}</Button>
                <IconButton aria-label={t('open_invoices.refresh', 'Refresh')} onClick={fetchInvoices} size="small"
                            sx={{ml: 1}} disabled={loading || serverUnavailable}>
                    <RefreshIcon/>
                </IconButton>
            </Box>
            {/* List/Table Section */}
            <Box sx={{maxWidth: 1200, mx: 'auto'}}>
                <Paper sx={{
                    p: 3,
                    opacity: serverUnavailable ? 0.5 : 1,
                    pointerEvents: serverUnavailable ? 'none' : 'auto'
                }}>
                    {loading ? (
                        <Box sx={{display: 'flex', justifyContent: 'center', mt: 4}}><CircularProgress/></Box>
                    ) : error && !serverUnavailable ? (
                        <Alert severity="error">{error}</Alert>
                    ) : !serverUnavailable && (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        {columns.map((col) => (
                                            <TableCell
                                                key={col.id}
                                                onClick={col.id !== 'actions' ? () => handleRequestSort(col.id) : undefined}
                                                sx={{
                                                    cursor: col.id !== 'actions' ? 'pointer' : 'default',
                                                    fontWeight: 'bold'
                                                }}
                                            >
                                                {t(col.label, col.default)}
                                                {orderBy === col.id && col.id !== 'actions' ? (order === 'asc' ? ' ▲' : ' ▼') : ''}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {stableSort(filteredInvoices, getComparator(order, orderBy)).map((inv) => (
                                        <TableRow key={inv.id}>
                                            <TableCell>{inv.invoice_number}</TableCell>
                                            <TableCell>{inv.household && typeof inv.household.name === 'string' ? inv.household.name : ''}</TableCell>
                                            <TableCell>{inv.generated_date ? new Date(inv.generated_date).toLocaleDateString(i18n.language, {dateStyle: 'medium'}) : ''}</TableCell>
                                            <TableCell>{inv.due_date ? new Date(inv.due_date).toLocaleDateString(i18n.language, {dateStyle: 'medium'}) : ''}</TableCell>
                                            <TableCell>{typeof inv.total_price === 'number' ? inv.total_price.toLocaleString(i18n.language, {
                                                style: 'currency',
                                                currency: inv.currency || 'EUR'
                                            }) : ''}</TableCell>
                                            <TableCell>{typeof inv.status === 'string' ? t(`open_invoices.status.${inv.status.toLowerCase()}`, inv.status) : ''}</TableCell>
                                            <TableCell>{inv.tags.map((tag, i) => (
                                                <div key={tag.id}>{tag.name}</div>))}</TableCell>
                                            <TableCell>
                                                <IconButton aria-label={t('open_invoices.edit_invoice', 'Edit')}
                                                            onClick={() => navigate(`/invoices/${inv.id}`, {state: {ids: [inv.id]}})}
                                                            size="small">
                                                    <EditIcon fontSize="small"/>
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {filteredInvoices.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={columns.length} align="center">
                                                {t('open_invoices.no_results', 'No open invoices found.')}
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Paper>
            </Box>
        </Container>
    );
}
