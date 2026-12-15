import type { SelectionBarAllLabels, SelectionBarLabels } from '@proedis/ui/data/selection-bar';


/** The words of the bar, the application's: the package ships none */
export const SELECTION_LABELS: SelectionBarLabels = {
  selection: 'Chosen rounds',
  count    : (count) => (count === 1 ? '1 round selected' : `${count} rounds selected`),
  clear    : 'Clear the selection',
  more     : 'More actions'
};

/** The same, with the words of the button that chooses every row */
export const ALL_LABELS: SelectionBarAllLabels = {
  ...SELECTION_LABELS,
  selectAll: (total) => `Select all ${total}`
};
