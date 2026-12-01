import type { IconPickerLabels } from '@proedis/ui/forms/icon-picker';


/** Every text an IconPicker shows of its own: the package writes none, the application passes them once */
const labels: IconPickerLabels = {
  search     : 'Search an icon',
  noResults  : 'No icon matches',
  clear      : 'Clear',
  moreResults: (count) => `${count.toLocaleString('en-GB')} more: type to find them`
};

export default labels;
