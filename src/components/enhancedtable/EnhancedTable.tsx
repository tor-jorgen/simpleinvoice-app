import React, { ChangeEvent, MouseEvent, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  EditDocument,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { Button, Grid, TextField } from '@mui/material';
import SpinnerSwitch from '../SpinnerSwitch.tsx';
import ActiveSelect, { ActiveSelectState } from '../ActiveSelect.tsx';
import { Order } from './Order.ts';
import { CellType } from './CellType.ts';
import { EnhancedTableHead } from './EnhancedTableHead.tsx';
import { EnhancedTableToolbar } from './EnhancedTableToolbar.tsx';
import { Column } from './Column.ts';
import { Row } from './Row.ts';
import { padding } from './common.ts';
import Identifiable from '../../model/Identifiable.ts';

type CT = unknown[] | Date | string | number | boolean | null | undefined;

function descendingComparator<T extends Identifiable>(a: Row<T>, b: Row<T>, column: keyof Row<T>) {
  if ((b[column] || '') < (a[column] || '')) {
    return -1;
  }
  if ((b[column] || '') > (a[column] || '')) {
    return 1;
  }
  return 0;
}

function getComparator<T extends Identifiable>(order: Order, orderBy: keyof Row<T>) {
  return order === Order.DESCENDING
    ? (a: Row<T>, b: Row<T>) => descendingComparator(a, b, orderBy)
    : (a: Row<T>, b: Row<T>) => -descendingComparator(a, b, orderBy);
}

interface EnhancedTableProps<T extends Identifiable> {
  header: string;
  error?: string | null;
  columns: Column[];
  rows: Row<T>[];
  shouldFilterActive?: boolean;
  activeColumnNane?: string | null;
  activeColumnIsNegated?: boolean;
  initialOrderBy: keyof Row<T>;
  initialOrder: Order;
  isDisabled?: boolean;
  idDisabledRow?: string | null;
  isRowSelectable?: boolean;
  canDeleteInHeader?: boolean;
  canBulkEdit?: boolean;
  bulkEditButtonLabel?: string;
  onBulkEdit?: () => void;
  canLoadAll?: boolean;
  onLoadAll?: () => void;
  loadingButtonEnabled?: boolean;
  canView?: (id: string) => boolean;
  onView?: (id: string) => void;
  canEdit?: (id: string) => boolean;
  onEdit?: (id: string) => void;
  dense?: boolean;
  canDelete?: (id: string) => boolean;
  onDelete?: (id: string, name: string) => void;
  canShowDoc?: (id: string) => boolean;
  onShowDoc?: (id: string) => void;
  onSelected?: ((ids: string[]) => void) | null;
  clearSelected?: boolean;
  onActivateToggle?: ((id: string) => void) | null;
  defaultRowPerPage?: number;
  onChangedDefaultRowsPerPage?: ((rows: number) => void) | null;
  shouldFocusFilter?: boolean;
  viewTooltipKey?: string | null;
  editTooltipKey?: string | null;
}

function EnhancedTable<T extends Identifiable>({
  header,
  error = null,
  columns,
  rows,
  shouldFilterActive = false,
  activeColumnNane = null,
  activeColumnIsNegated = false,
  initialOrderBy,
  initialOrder,
  isDisabled = false,
  idDisabledRow = null,
  isRowSelectable = false,
  canDeleteInHeader = false,
  canBulkEdit = false,
  bulkEditButtonLabel = '',
  onBulkEdit = () => {},
  canLoadAll = false,
  onLoadAll = () => {},
  loadingButtonEnabled = false,
  canView = (_) => false,
  onView = (_) => {},
  canEdit = (_) => false,
  onEdit = (_) => {},
  canDelete = (_) => false,
  onDelete = (_) => {},
  canShowDoc = (_) => false,
  onShowDoc = (_) => {},
  onSelected = null,
  clearSelected,
  onActivateToggle = null,
  defaultRowPerPage = 50,
  onChangedDefaultRowsPerPage = null,
  shouldFocusFilter = false,
  viewTooltipKey = null,
  editTooltipKey = null,
  dense = false,
}: Readonly<EnhancedTableProps<T>>) {
  const { t } = useTranslation();
  const [order, setOrder] = useState<Order>(initialOrder);
  const [orderBy, setOrderBy] = useState<keyof Row<T>>(initialOrderBy);
  const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(defaultRowPerPage);
  const [filterText, setFilterText] = useState<string>('');
  const [filterActive, setFilterActive] = useState<string>(ActiveSelectState.ACTIVE);
  const clickHandled = useRef(false);
  const filterInputRef = useRef<HTMLInputElement | null>(null);

  const disabled: boolean = isDisabled || idDisabledRow != null;

  if (clearSelected && selected?.length > 0) {
    setSelected([]);
  }

  useEffect(() => {
    if (shouldFocusFilter && filterInputRef?.current) {
      filterInputRef.current.focus();
    }
  }, [shouldFocusFilter]);

  // TODO: Check if all the types are needed
  const toString = (value: CT): string => {
    if (Array.isArray(value)) {
      return value.join(', ');
    } else if (value instanceof Date) {
      return value.toLocaleDateString();
    } else if (value === null || value === undefined) {
      return '';
    } else {
      return String(value);
    }
  };

  const isInactive = (row: Row<T>) => {
    const activeColumnValue = row[activeColumnNane as keyof Row<T>];

    if (
      filterActive === ActiveSelectState.ACTIVE &&
      ((!activeColumnIsNegated && !activeColumnValue) || (activeColumnIsNegated && activeColumnValue))
    ) {
      return true;
    }

    return !!(
      filterActive === ActiveSelectState.INACTIVE &&
      ((!activeColumnIsNegated && activeColumnValue) || (activeColumnIsNegated && !activeColumnValue))
    );
  };

  /**
   * Filter rows based on active/inactive status or on a 'filter'.
   *
   * All 'filterable' column of the row are checked, but it returns as soon as a column has a match
   * @param row the row to filter
   * @param filter the string to filter on
   */
  const keepItem = (row: Row<T>, filter: string): boolean => {
    if (shouldFilterActive && isInactive(row)) {
      return false;
    }

    for (const column of columns) {
      const value = row[column.id as keyof Row<T>];
      if (
        column.filterable &&
        toString(value as CT)
          ?.toLowerCase()
          ?.includes(filter.toLowerCase())
      ) {
        return true;
      }
    }
    return false;
  };

  const visibleRows = React.useMemo(
    () =>
      [...rows]
        .sort(getComparator(order, orderBy))
        .filter((row) => {
          if (!filterText && !filterActive) {
            return true;
          }

          for (const filter of filterText.split('|')) {
            if (!keepItem(row, filter)) {
              return false;
            }
          }
          return true;
        })
        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    // Recalculate visible rows when the following properties change. TODO: Check that they are correct
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, order, orderBy, page, rowsPerPage, columns, filterText, filterActive],
  );

  const handleRequestSort = (_event: MouseEvent<unknown>, property: string) => {
    const isAsc = orderBy === (property as keyof Row<T>) && order === Order.ASCENDING;
    setOrder(isAsc ? Order.DESCENDING : Order.ASCENDING);
    setOrderBy(property as keyof Row<T>);
  };

  const handleSelectAllClick = (event: ChangeEvent<HTMLInputElement>) => {
    let newSelected: string[] = [];
    if (event.target.checked) {
      newSelected = visibleRows.map((n) => n.id);
    }
    setSelected(newSelected);
    if (onSelected) {
      onSelected(newSelected);
    }
  };

  const handleClick = (_event: MouseEvent, id: string) => {
    if (disabled || !isRowSelectable) return;

    if (clickHandled.current) {
      clickHandled.current = false;
      return;
    }

    const selectedIndex = selected.indexOf(id);
    let newSelected: string[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(selected.slice(0, selectedIndex), selected.slice(selectedIndex + 1));
    }
    setSelected(newSelected);
    if (onSelected) {
      onSelected(newSelected);
    }
  };

  const handleChangePage = (_event: MouseEvent<HTMLButtonElement> | null, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    const rowsPerPage = Number.parseInt(event.target.value, 10);
    setRowsPerPage(rowsPerPage);
    setPage(0);
    if (onChangedDefaultRowsPerPage) {
      onChangedDefaultRowsPerPage(rowsPerPage);
    }
  };

  // Avoid a layout jump when reaching the last page with empty rows.
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;

  const renderObject = (row: Row<T>) => (
    <>
      {row.actions.view && canView(row.id) ? (
        <Tooltip title={viewTooltipKey ? t(viewTooltipKey) : t('enhanced_table.view_tooltip')}>
          <IconButton
            size={'small'}
            disabled={disabled}
            onClick={() => {
              clickHandled.current = true;
              onView(row.id);
            }}
          >
            <VisibilityIcon />
          </IconButton>
        </Tooltip>
      ) : (
        <></>
      )}
      {row.actions.edit && canEdit(row.id) ? (
        <Tooltip title={editTooltipKey ? t(editTooltipKey) : t('enhanced_table.edit_tooltip')}>
          <IconButton
            size={'small'}
            disabled={disabled}
            onClick={() => {
              clickHandled.current = true;
              onEdit(row.id);
            }}
          >
            <EditIcon />
          </IconButton>
        </Tooltip>
      ) : (
        <></>
      )}
      {row.actions.delete && canDelete(row.id) ? (
        <Tooltip title={t('enhanced_table.delete_tooltip')}>
          <IconButton
            size={'small'}
            disabled={disabled}
            onClick={() => {
              clickHandled.current = true;
              onDelete(row.id, row.name);
            }}
          >
            <DeleteIcon />
          </IconButton>
        </Tooltip>
      ) : (
        <></>
      )}
      {row.actions.doc && canShowDoc(row.id) ? (
        <Tooltip title={t('enhanced_table.doc_tooltip')}>
          <IconButton
            size={'small'}
            disabled={disabled}
            onClick={() => {
              clickHandled.current = true;
              onShowDoc(row.id);
            }}
          >
            <EditDocument />
          </IconButton>
        </Tooltip>
      ) : (
        <></>
      )}
    </>
  );

  const column = (row: Row<T>, name: string) => {
    const cellValue = row[name as keyof Row<T>];
    if (Array.isArray(cellValue)) {
      return cellValue.join(', ');
    } else if (cellValue instanceof Date) {
      return cellValue.toLocaleDateString();
    } else if (typeof cellValue === 'object' && cellValue !== null) {
      return renderObject(row);
    } else {
      return cellValue?.toString() || '';
    }
  };

  const tableCell = (columns: Column[], col: Column, index: number, row: Row<T>, isItemSelected: boolean) => {
    const labelId = `enhanced-table-checkbox-${index}`;
    switch (col.type) {
      case CellType.CHECKBOX:
        return (
          <TableCell padding="checkbox" key={`${row.id}-checkbox`}>
            <Checkbox
              color="primary"
              checked={isItemSelected}
              disabled={disabled}
              slotProps={{
                input: {
                  'aria-labelledby': labelId,
                },
              }}
            />
          </TableCell>
        );
      case CellType.SWITCH:
        return (
          <TableCell padding="checkbox" key={`${row.id}-checkbox`}>
            <SpinnerSwitch
              id={row.id}
              on={!row.inactive}
              busy={idDisabledRow === row.id}
              disabled={disabled}
              tooltipOn={col.tooltips?.on ? t(col.tooltips?.on) : ''}
              tooltipOff={col.tooltips?.off ? t(col.tooltips?.off) : ''}
              onClick={() => {
                clickHandled.current = true;
                if (onActivateToggle) {
                  onActivateToggle(row.id);
                }
              }}
            />
          </TableCell>
        );
      default:
        return (
          <TableCell
            align={col.align}
            key={`${row.id}-${col.id}`}
            component="th"
            id={labelId}
            scope="row"
            padding={padding(columns[index] as Column)}
          >
            {column(row, col.id)}
          </TableCell>
        );
    }
  };

  const clearFilter = () => {
    setFilterText('');
    if (filterInputRef.current) {
      filterInputRef.current.focus();
    }
  };

  return (
    <Box>
      <Box
        sx={{
          mx: 'auto',
          width: '100%',
          mb: 2,
          gap: 2,
          opacity: disabled ? 0.5 : 1,
          pointerEvents: disabled ? 'none' : 'auto',
        }}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label={t('filter.field')}
              variant="outlined"
              size="small"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              disabled={disabled}
              inputRef={(node) => {
                // Used to set focus
                filterInputRef.current = node;
              }}
            />
          </Grid>
          <Grid>
            <Button
              variant="outlined"
              size="small"
              onClick={clearFilter}
              sx={{ ml: 1 }}
              disabled={disabled || filterText === ''}
            >
              {t('filter.clear')}
            </Button>
          </Grid>
          {shouldFilterActive ? (
            <Grid size={{ xs: 4, sm: 2 }}>
              <ActiveSelect
                label={t('filter.active')}
                value={filterActive}
                disabled={disabled}
                onChange={setFilterActive}
              />
            </Grid>
          ) : (
            <></>
          )}
          {canLoadAll ? (
            <Grid>
              <Button
                variant="outlined"
                size="small"
                onClick={onLoadAll}
                sx={{ ml: 1 }}
                disabled={disabled || !loadingButtonEnabled}
              >
                {t('filter.load_all')}
              </Button>
            </Grid>
          ) : (
            <></>
          )}
        </Grid>
      </Box>

      <Paper
        sx={{
          ...(error && {
            border: '2px solid red',
          }),
          mb: 2,
          opacity: disabled ? 0.5 : 1,
          pointerEvents: disabled ? 'none' : 'auto',
        }}
      >
        <EnhancedTableToolbar
          header={header}
          error={error}
          numSelected={selected.length}
          canDeleteInHeader={canDeleteInHeader}
          canBulkEdit={canBulkEdit}
          bulkEditButtonLabel={bulkEditButtonLabel}
          onBulkEdit={onBulkEdit}
        />
        <TableContainer>
          <Table sx={{ minWidth: 750 }} aria-labelledby="tableTitle" size={dense ? 'small' : 'medium'}>
            <EnhancedTableHead<T>
              columns={columns}
              numSelected={selected.length}
              order={order}
              orderBy={orderBy}
              onSelectAllClick={handleSelectAllClick}
              onRequestSort={handleRequestSort}
              rowCount={visibleRows.length}
            />
            <TableBody>
              {visibleRows.map((row: Row<T>, _index: number) => {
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
                    sx={{ cursor: 'pointer' }}
                  >
                    {columns.map((col, index) => {
                      return tableCell(columns, col, index, row, isItemSelected);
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
                  <TableCell colSpan={6} />
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50, 100, 500, 1000, 10000]}
          component="div"
          // count={visibleRows.length}
          count={-1}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage={t('enhanced_table.rows_per_page')}
        />
      </Paper>
    </Box>
  );
}

export default EnhancedTable;
