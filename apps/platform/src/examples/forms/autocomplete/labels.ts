import type { AutocompleteLabels } from '@proedis/ui/forms/autocomplete';


const labels: AutocompleteLabels = {
  searching: 'Searching…',
  results  : (count) => (count === 1 ? '1 street suggested' : `${count} streets suggested`),
  error    : 'Suggestions unavailable: type the street in full'
};

export default labels;
