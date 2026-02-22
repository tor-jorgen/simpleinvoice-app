import { Column } from './Column.ts';

function padding(column: Column) {
  return column.disablePadding ? 'none' : 'normal';
}

export { padding };
