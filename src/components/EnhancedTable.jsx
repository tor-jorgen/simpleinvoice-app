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
import {visuallyHidden} from '@mui/utils';
import {Delete as DeleteIcon, Edit as EditIcon, EditDocument} from '@mui/icons-material';
import {useTranslation} from "react-i18next";
import {Button, Switch, TextField} from "@mui/material";

export const Align = Object.freeze({
    LEFT: 'left',
    RIGHT: 'right',
    NONE: ''
});

export const CellType = Object.freeze({
    TEXT: 'text',
    CHECKBOX: 'checkbox',
    ACTIONS: 'actions',
    SWITCH: 'switch'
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
                {columns.map((column) => (
                    column.type === CellType.CHECKBOX ? (
                        <TableCell padding="checkbox" key={column.id}>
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
                    ) : (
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
                    )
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

function EnhancedTableToolbar({header, error, numSelected, canDeleteInHeader}) {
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
                    {numSelected} {t('enhanced_table.selected')}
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
            {error && (
                <Typography color="error" sx={{mt: 1, flex: '1 1 100%'}}>
                    {error}
                </Typography>
            )}
            {canDeleteInHeader && numSelected > 0 ? (
                <Tooltip title={t('invoices.table.delete_tooltip')}>
                    <IconButton>
                        <DeleteIcon/>
                    </IconButton>
                </Tooltip>
            ) : (
                <></>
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
                                          error,
                                          columns,
                                          rows,
                                          initialOrderBy,
                                          initialOrder,
                                          disabled,
                                          canDeleteInHeader,
                                          canEdit,
                                          onEdit,
                                          canDelete,
                                          onDelete,
                                          canShowDoc,
                                          onShowDoc,
                                          onSelected,
                                          clearSelected,
                                          onActivateToggle,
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
    const filterInputRef = useRef(null);

    if (clearSelected && selected?.length > 0) {
        setSelected([]);
    }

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
                    }
                    return true;
                })
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
        [rows, order, orderBy, page, rowsPerPage, columns, filterText],
    );

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === Order.ASCENDING;
        setOrder(isAsc ? Order.DESCENDING : Order.ASCENDING);
        setOrderBy(property);
    };

    const handleSelectAllClick = (event) => {
        let newSelected = []
        if (event.target.checked) {
            newSelected = visibleRows.map((n) => n.id);
        }
        setSelected(newSelected);
        onSelected(newSelected);
    };

    const handleClick = (event, id) => {
        if (disabled) return;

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
        onSelected(newSelected)
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    // Avoid a layout jump when reaching the last page with empty rows.
    const emptyRows =
        page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;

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
                            <IconButton size={"small"} disabled={disabled} onClick={() => {
                                clickHandled.current = true
                                onEdit(row.id)
                            }}>
                                <EditIcon/>
                            </IconButton>
                        </Tooltip> : <></>
                    }
                    {(cellValue.delete && canDelete(row.id)) ?
                        <Tooltip title={t('invoices.table.delete_tooltip')}>
                            <IconButton size={"small"} disabled={disabled}>
                                <DeleteIcon/>
                            </IconButton>
                        </Tooltip> : <></>
                    }
                    {(cellValue.doc && canShowDoc(row.id)) ?
                        <Tooltip title={t('invoices.table.doc_tooltip')}>
                            <IconButton size={"small"} disabled={disabled} onClick={() => {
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

    const tableCell = (columns, col, index, row, isItemSelected, disabled, onActivateToggle) => {
        const labelId = `enhanced-table-checkbox-${index}`;
        switch (col.type) {
            case CellType.CHECKBOX:
                return (
                    <TableCell padding="checkbox" key={`${row.id}-checkbox`}>
                        <Checkbox
                            color="primary"
                            checked={isItemSelected}
                            disabled={disabled}
                            inputProps={{
                                'aria-labelledby': labelId,
                            }}
                        />
                    </TableCell>
                );
            case CellType.SWITCH:
                return (
                    <TableCell padding="checkbox" key={`${row.id}-checkbox`}>
                        <Tooltip
                            title={row.inactive ? t(col.tooltips.off) : t(col.tooltips.on)}>
                            <IconButton size={"small"} disabled={disabled} onClick={() => {
                                clickHandled.current = true;
                                onActivateToggle(row.id);
                            }}>
                                <Switch
                                    checked={!row.inactive}
                                    // onChange={() => {
                                    //     clickHandled.current = true;
                                    //     onActivateToggle(row.id);
                                    // }}
                                    color="primary"
                                    disabled={disabled}
                                    size="small"
                                />
                            </IconButton>
                        </Tooltip>
                    </TableCell>
                );
            default:
                return (
                    <TableCell align={col.align}
                               key={`${row.id}-${col.id}`}
                               component="th"
                               id={labelId}
                               scope="row"
                               padding={padding(columns[index])}
                    >
                        {column(row, col.id)}
                    </TableCell>
                )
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
                opacity: disabled ? 0.5 : 1,
                pointerEvents: disabled ? 'none' : 'auto',
            }}>
                <TextField
                    label={t('filter.field')}
                    variant="outlined"
                    size="small"
                    value={filterText}
                    onChange={e => setFilterText(e.target.value)}
                    sx={{minWidth: 380, maxWidth: 500}}
                    disabled={disabled}
                    inputRef={node => {
                        // Used to set focus
                        filterInputRef.current = node;
                    }}
                />
                <Button
                    variant="outlined"
                    size="small"
                    onClick={() => {
                        setFilterText('');
                        filterInputRef.current.focus()
                    }}
                    sx={{ml: 1}}
                    disabled={disabled}
                >
                    {t('filter.clear')}
                </Button>
            </Box>
            <Paper sx={{
                ...(error && {
                    border: '2px solid red',
                }),
                mb: 2,
                opacity: disabled ? 0.5 : 1,
                pointerEvents: disabled ? 'none' : 'auto'
            }}>
                <EnhancedTableToolbar header={header} error={error} numSelected={selected.length}
                                      canDeleteInHeader={canDeleteInHeader}/>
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
                            rowCount={visibleRows.length}
                        />
                        <TableBody>
                            {visibleRows.map((row, index) => {
                                const isItemSelected = selected.includes(row.id);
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
                                        {columns.map((col, index) => {
                                            // return (<div>Hey</div>)
                                            return tableCell(columns, col, index, row, isItemSelected, disabled, onActivateToggle);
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

// <TableCell>
//     {hh.persons.map((p, i) => (
//         <div key={p.id}>{p.firstName} {p.lastName}</div>
//     ))}
// </TableCell>


// {/* FILTER BAR FOR HOUSEHOLDS LIST */}
// <Box sx={{
//     mb: 2,
//     mt: 2,
//     display: 'flex',
//     gap: 2,
//     alignItems: 'center',
//     flexWrap: 'wrap',
//     minWidth: 1200,
//     // mx: 'auto',
//     opacity: householdsLoadError ? 0.5 : 1,
//     pointerEvents: householdsLoadError ? 'none' : 'auto'
// }}>
//     <TextField
//         label={t('households.filter.search', 'Filter households')}
//         variant="outlined"
//         size="small"
//         value={filterText}
//         onChange={e => setFilterText(e.target.value)}
//         sx={{minWidth: 380, maxWidth: 500}}
//         disabled={householdsLoadError}
//     />
//     <FormControl sx={{minWidth: 120, mr: 2}} size="small" disabled={householdsLoadError}>
//         <InputLabel
//             id="inactive-filter-label">{t('households.filter.status', 'Status')}</InputLabel>
//         <Select
//             labelId="inactive-filter-label"
//             id="inactive-filter"
//             value={filterInactive}
//             label={t('households.filter.status', 'Status')}
//             onChange={e => setFilterInactive(e.target.value)}
//         >
//             <MenuItem value="">{t('households.filter.all', 'All')}</MenuItem>
//             <MenuItem value="false">{t('households.filter.active', 'Active')}</MenuItem>
//             <MenuItem value="true">{t('households.filter.inactive', 'Inactive')}</MenuItem>
//         </Select>
//     </FormControl>
//     <Button
//         variant="outlined"
//         size="small"
//         onClick={() => setFilterText('')}
//         sx={{ml: 1}}
//         disabled={householdsLoadError}
//     >
//         {t('households.filter.clear', 'Clear Filter')}
//     </Button>
// </Box>
// {/* END FILTER BAR */}
