import React, {useRef, useState} from 'react';
import PropTypes from 'prop-types';
import {alpha} from '@mui/material/styles';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
// import DeleteIcon from '@mui/icons-material/Delete';
import FilterListIcon from '@mui/icons-material/FilterList';
import {visuallyHidden} from '@mui/utils';
import {Delete as DeleteIcon, Edit as EditIcon, EditDocument} from '@mui/icons-material';
import {useTranslation} from "react-i18next";
import {Button, TextField} from "@mui/material";

export const Align = Object.freeze({
    LEFT: 'left',
    RIGHT: 'right'
});

export const Order = Object.freeze({
    ASCENDING: 'asc',
    DESCENDING: 'desc'
});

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
    return order === Order.DESCENDING
        ? (a, b) => descendingComparator(a, b, orderBy)
        : (a, b) => -descendingComparator(a, b, orderBy);
}


function EnhancedTableHead({columns, onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort}) {
    const {t} = useTranslation();
    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };

    return (
        <TableHead>
            <TableRow>
                <TableCell padding="checkbox">
                    <Checkbox
                        color="primary"
                        indeterminate={numSelected > 0 && numSelected < rowCount}
                        checked={rowCount > 0 && numSelected === rowCount}
                        onChange={onSelectAllClick}
                        inputProps={{
                            'aria-label': 'select all desserts',
                        }}
                    />
                </TableCell>
                {columns.map((column) => (
                    <TableCell
                        key={column.id}
                        align={column.align}
                        padding={padding(column)}
                        sortDirection={orderBy === column.id ? order : false}
                    >
                        <TableSortLabel
                            active={orderBy === column.id}
                            direction={orderBy === column.id ? order : Order.ASCENDING}
                            onClick={createSortHandler(column.id)}
                        >
                            {t(column.label)}
                            {orderBy === column.id ? (
                                <Box component="span" sx={visuallyHidden}>
                                    {order === Order.DESCENDING ? 'sorted descending' : 'sorted ascending'}
                                </Box>
                            ) : null}
                        </TableSortLabel>
                    </TableCell>
                ))}
            </TableRow>
        </TableHead>
    );
}

EnhancedTableHead.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf([Order.ASCENDING, Order.DESCENDING]).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbar({header, numSelected}) {
    const {t} = useTranslation();
    return (
        <Toolbar
            sx={[
                {
                    pl: {sm: 2},
                    pr: {xs: 1, sm: 1},
                },
                numSelected > 0 && {
                    bgcolor: (theme) =>
                        alpha(theme.palette.primary.main, theme.palette.action.activatedOpacity),
                },
            ]}
        >
            {numSelected > 0 ? (
                <Typography
                    sx={{flex: '1 1 100%'}}
                    color="inherit"
                    variant="subtitle1"
                    component="div"
                >
                    {numSelected} selected
                </Typography>
            ) : (
                <Typography
                    sx={{flex: '1 1 100%'}}
                    variant="h6"
                    id="tableTitle"
                    component="div"
                >
                    {header}
                </Typography>
            )}
            {numSelected > 0 ? (
                <Tooltip title={t('invoices.table.delete_tooltip')}>
                    <IconButton>
                        <DeleteIcon/>
                    </IconButton>
                </Tooltip>
            ) : (
                <Tooltip title="Filter list">
                    <IconButton>
                        <FilterListIcon/>
                    </IconButton>
                </Tooltip>
            )}
        </Toolbar>
    );
}

EnhancedTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

function padding(column) {
    return column.disablePadding ? 'none' : 'normal';
}

export default function EnhancedTable({
                                          header,
                                          columns,
                                          rows,
                                          initialOrderBy,
                                          initialOrder,
                                          canEdit,
                                          onEdit,
                                          canDelete,
                                          onDelete,
                                          canShowDoc,
                                          onShowDoc,
                                          loadError
                                      }) {
    const {t} = useTranslation();
    const [order, setOrder] = useState(initialOrder);
    const [orderBy, setOrderBy] = useState(initialOrderBy);
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [dense, setDense] = useState(false);
    const [rowsPerPage, setRowsPerPage] = useState(50);
    const [filterText, setFilterText] = useState('');
    const clickHandled = useRef(false)

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === Order.ASCENDING;
        setOrder(isAsc ? Order.DESCENDING : Order.ASCENDING);
        setOrderBy(property);
    };

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            const newSelected = rows.map((n) => n.id);
            setSelected(newSelected);
            return;
        }
        setSelected([]);
    };

    const handleClick = (event, id) => {
        if (clickHandled.current) {
            clickHandled.current = false;
            return
        }

        const selectedIndex = selected.indexOf(id);
        let newSelected = [];

        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selected, id);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(selected.slice(1));
        } else if (selectedIndex === selected.length - 1) {
            newSelected = newSelected.concat(selected.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selected.slice(0, selectedIndex),
                selected.slice(selectedIndex + 1),
            );
        }
        setSelected(newSelected);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleChangeDense = (event) => {
        setDense(event.target.checked);
    };

    // Avoid a layout jump when reaching the last page with empty rows.
    const emptyRows =
        page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;

    const toString = value => {
        if (Array.isArray(value)) {
            return value.join(', ');
        } else if (value instanceof Date) {
            return value.toLocaleDateString();
        } else {
            return (value || '').toString();
        }
    }

    const containsFilterText = (row, filter) => {
        for (const column of columns) {
            if (column.filterable && toString(row[column.id])?.toLowerCase()?.includes(filter.toLowerCase())) {
                return true;
            }
        }
        return false;
    }

    const visibleRows = React.useMemo(
        () =>
            [...rows]
                .sort(getComparator(order, orderBy))
                .filter(row => {
                    if (!filterText) {
                        return true;
                    }

                    for (const filter of filterText.split('|')) {
                        if (!containsFilterText(row, filter)) {
                            return false;
                        }
                    };
                    return true;
                })
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
        [rows, order, orderBy, page, rowsPerPage, columns, filterText],
    );

    const column = (row, name) => {
        const cellValue = row[name];
        if (Array.isArray(cellValue)) {
            return cellValue.join(', ');
        } else if (cellValue instanceof Date) {
            return cellValue.toLocaleDateString();
        } else if (typeof cellValue === 'object' && cellValue !== null) {
            return (
                <>
                    {(cellValue.edit && canEdit(row.id)) ?
                        <Tooltip title={t('invoices.table.edit_tooltip')}>
                            <IconButton size={"small"} onClick={() => {
                                clickHandled.current = true
                                onEdit(row.id)
                            }}>
                                <EditIcon/>
                            </IconButton>
                        </Tooltip> : <></>
                    }
                    {(cellValue.delete && canDelete(row.id)) ?
                        <Tooltip title={t('invoices.table.delete_tooltip')}>
                            <IconButton size={"small"}>
                                <DeleteIcon/>
                            </IconButton>
                        </Tooltip> : <></>
                    }
                    {(cellValue.doc && canShowDoc(row.id)) ?
                        <Tooltip title={t('invoices.table.doc_tooltip')}>
                            <IconButton size={"small"} onClick={() => {
                                clickHandled.current = true
                                onShowDoc(row.id)
                            }}>
                                <EditDocument/>
                            </IconButton>
                        </Tooltip> : <></>
                    }
                </>
            )
        } else {
            return cellValue;
        }
    }

    // TODO: Use Grid?
    return (
        <Box sx={{width: '100%'}}>
            <Box sx={{
                mb: 2,
                display: 'flex',
                gap: 2,
                alignItems: 'center',
                flexWrap: 'wrap',
                opacity: loadError ? 0.5 : 1,
                pointerEvents: loadError ? 'none' : 'auto'
            }}>
                <TextField
                    label={t('filter.field')}
                    variant="outlined"
                    size="small"
                    value={filterText}
                    onChange={e => setFilterText(e.target.value)}
                    sx={{minWidth: 380, maxWidth: 500}}
                    disabled={loadError}
                />
                {/*<FormControl size="small" sx={{minWidth: 120}} disabled={loadError}>*/}
                {/*    <InputLabel>{t('invoices.filter.status')}</InputLabel>*/}
                {/*    <Select*/}
                {/*        value={filterStatus}*/}
                {/*        label={t('invoices.filter.status')}*/}
                {/*        onChange={e => setFilterStatus(e.target.value)}*/}
                {/*    >*/}
                {/*        <MenuItem value="">{t('invoices.filter.all')}</MenuItem>*/}
                {/*        {getAllStatusMenuItems().map((item) =>*/}
                {/*            <MenuItem value={item.value}>{t(item.labelId, item.labelDefault)}</MenuItem>*/}
                {/*        )}*/}
                {/*    </Select>*/}
                {/*</FormControl>*/}
                {/*<FormControl size="small" sx={{minWidth: 120}} disabled={loadError}>*/}
                {/*    <InputLabel>{t('invoices.filter.year')}</InputLabel>*/}
                {/*    <Select*/}
                {/*        value={filterYear}*/}
                {/*        label={t('invoices.filter.year')}*/}
                {/*        onChange={e => setFilterYear(e.target.value)}*/}
                {/*    >*/}
                {/*        <MenuItem value="">{t('invoices.filter.all')}</MenuItem>*/}
                {/*        {allYears.map(year => (*/}
                {/*            <MenuItem key={year} value={year.toString()}>{year}</MenuItem>*/}
                {/*        ))}*/}
                {/*    </Select>*/}
                {/*</FormControl>*/}
                <Button
                    variant="outlined"
                    size="small"
                    onClick={() => {
                        setFilterText('');
                        // setFilterStatus('');
                        // setFilterYear('');
                    }}
                    sx={{ml: 1}}
                    disabled={loadError}
                >
                    {t('filter.clear')}
                </Button>
            </Box>

            <Paper sx={{width: '100%', mb: 2}}>
                <EnhancedTableToolbar header={header} numSelected={selected.length}/>
                <TableContainer>
                    <Table
                        sx={{minWidth: 750}}
                        aria-labelledby="tableTitle"
                        size={dense ? 'small' : 'medium'}
                    >
                        <EnhancedTableHead
                            columns={columns}
                            numSelected={selected.length}
                            order={order}
                            orderBy={orderBy}
                            onSelectAllClick={handleSelectAllClick}
                            onRequestSort={handleRequestSort}
                            rowCount={rows.length}
                        />
                        <TableBody>
                            {visibleRows.map((row, index) => {
                                const isItemSelected = selected.includes(row.id);
                                const labelId = `enhanced-table-checkbox-${index}`;

                                return (
                                    <TableRow
                                        hover
                                        onClick={(event) => handleClick(event, row.id)}
                                        role="checkbox"
                                        aria-checked={isItemSelected}
                                        tabIndex={-1}
                                        key={row.id}
                                        selected={isItemSelected}
                                        sx={{cursor: 'pointer'}}
                                    >
                                        <TableCell padding="checkbox" key={`${row.id}-checkbox`}>
                                            <Checkbox
                                                color="primary"
                                                checked={isItemSelected}
                                                inputProps={{
                                                    'aria-labelledby': labelId,
                                                }}
                                            />
                                        </TableCell>
                                        {columns.map((head, index) => {
                                            return (
                                                <TableCell align={head.align}
                                                           key={`${row.id}-${head.id}`}
                                                           component="th"
                                                           id={labelId}
                                                           scope="row"
                                                           padding={padding(columns[index])}
                                                >
                                                    {column(row, head.id)}
                                                </TableCell>
                                            )
                                        })}
                                    </TableRow>
                                );
                            })}
                            {emptyRows > 0 && (
                                <TableRow
                                    style={{
                                        height: (dense ? 33 : 53) * emptyRows,
                                    }}
                                >
                                    <TableCell colSpan={6}/>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25, 50, 100, 500, 1000]}
                    component="div"
                    count={visibleRows.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </Paper>
        </Box>
    );
}
