import type { ColumnsMenuResetLabels } from '@proedis/ui/data/columns-menu';


/** The words of the menu, the application's: the package ships none */
export const COLUMNS_LABELS: ColumnsMenuResetLabels = {
  trigger: 'Columns',
  menu   : 'Columns of the table',
  reset  : 'Reset columns',
  changed: (count) => (count === 1 ? '1 changed' : `${count} changed`)
};
