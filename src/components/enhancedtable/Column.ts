import { CellType } from './CellType.ts';
import { Align } from '../Align.ts';

export interface Column {
  id: string;
  type: CellType;
  disablePadding: boolean;
  label: string;
  align?: Align;
  filterable: boolean;
  tooltips?: { on: string; off: string };
}
