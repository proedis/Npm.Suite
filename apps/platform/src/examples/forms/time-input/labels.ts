import type { TimeInputLabels } from '@proedis/ui/forms/time-input';


/** Every text a TimeInput says of its own: the package writes none, the application passes them once */
const labels: TimeInputLabels = {
  hours  : 'Hours',
  minutes: 'Minutes',
  list   : 'Choose a time',
  clear  : 'Clear'
};

export default labels;
