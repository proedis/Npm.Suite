import * as React from 'react';

import { TriangleAlert } from 'lucide-react';

import type { DialogDiscard } from '@proedis/ui/overlays/dialog';

import type { ModalSelectorLabels } from '@proedis/data-views/modal-selector';
import { PAGINATION_LABELS } from '../../data/pagination/labels';


/** Every word of a selector of vehicle types, the application's: the package ships none */
export const TYPE_SELECTOR_LABELS = {
  caption : 'Vehicle types',
  dialog  : { close: 'Close', busySubmit: 'Adding the types' },
  table   : {
    pagination: { ...PAGINATION_LABELS, navigation: 'Pages of the types' },
    search    : { field: 'Search the types', placeholder: 'Code or name…', clear: 'Clear the search' },
    count     : (total) => (total === 1 ? '1 type' : `${total} types`),
    retry     : 'Try again'
  },
  cancel      : 'Cancel',
  selected    : (count) => (count === 1 ? '1 chosen' : `${count} chosen`),
  confirmError: 'The types were not added. Try again.',
  selection   : { page: 'Choose the types of the page', row: (name) => `Choose ${name}` },
  chosen      : { show: 'Show only the chosen ones', all: 'Show every type' }
} satisfies ModalSelectorLabels;

/** The texts of the prompt before a choice not confirmed is lost */
export const DISCARD: DialogDiscard = {
  title      : 'Discard the choice?',
  description: 'The types you chose are not added.',
  action     : 'Discard',
  cancel     : 'Keep choosing',
  icon       : <TriangleAlert />
};
