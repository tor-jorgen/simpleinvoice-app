import React from 'react';
import Box from '@mui/material/Box';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Checkbox from '@mui/material/Checkbox';
import { visuallyHidden } from '@mui/utils';
import { useTranslation } from 'react-i18next';
import { Order } from './Order.ts';
import { CellType } from './CellType.ts';
import { Column } from './Column.ts';
import { Align } from '../Align.ts';
import { padding } from './common.ts';
import { Row } from './Row.ts';
import Identifiable from '../../model/Identifiable.ts';

interface EnhancedTableHeadProps<T extends Identifiable> {
  columns: Column[];
  onSelectAllClick: (event: React.ChangeEvent<HTMLInputElement>) => void;
  order: Order;
  orderBy: keyof Row<T>;
  numSelected: number;
  rowCount: number;
  onRequestSort: (event: React.MouseEvent<unknown>, property: string) => void;
}

function EnhancedTableHead<T extends Identifiable>({
  columns,
  onSelectAllClick,
  order,
  orderBy,
  numSelected,
  rowCount,
  onRequestSort,
}: Readonly<EnhancedTableHeadProps<T>>) {
  const { t } = useTranslation();
  const createSortHandler = (id: string) => (event: React.MouseEvent<unknown>) => {
    onRequestSort(event, id);
  };

  return (
    <TableHead>
      <TableRow>
        {columns.map((column) =>
          column.type === CellType.CHECKBOX ? (
            <TableCell padding="checkbox" key={column.id}>
              <Checkbox
                color="primary"
                indeterminate={numSelected > 0 && numSelected < rowCount}
                checked={rowCount > 0 && numSelected === rowCount}
                onChange={onSelectAllClick}
              />
            </TableCell>
          ) : (
            <TableCell
              key={column.id}
              align={column.align || Align.LEFT}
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
          ),
        )}
      </TableRow>
    </TableHead>
  );
}

export { EnhancedTableHead };
