import type { DateTimeRangePickerLabels } from '@proedis/ui/forms/date-time-range-picker';

import pickerLabels from '../date-time-picker/labels';


/** The texts of a DateTimePicker, and the names of the two ends */
const labels: DateTimeRangePickerLabels = {
  ...pickerLabels,
  start: 'Start',
  end  : 'End'
};

export default labels;
