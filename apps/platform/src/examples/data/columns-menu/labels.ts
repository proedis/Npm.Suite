import type { ColumnsMenuMoveLabels, ColumnsMenuPinLabels, ColumnsMenuResetLabels } from '@proedis/ui/data/columns-menu';


/** The words of the panel, the application's: the package ships none */
export const COLUMNS_LABELS: ColumnsMenuResetLabels & ColumnsMenuMoveLabels & ColumnsMenuPinLabels = {
  trigger : 'Columns',
  menu    : 'Columns of the table',
  close   : 'Close',
  reset   : 'Reset columns',
  changed : (count) => (count === 1 ? '1 changed' : `${count} changed`),
  move    : (name) => `Move ${name}`,
  moved   : (name, position, total) => `${name}, ${position} of ${total}`,
  pin     : (name) => `Pin ${name}`,
  pinNone : 'Not pinned',
  pinStart: 'Pin at the start',
  pinEnd  : 'Pin at the end'
};
