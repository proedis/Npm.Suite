import type { DateTimePickerLabels } from '@proedis/ui/forms/date-time-picker';

import dateLabels from '../date-picker/labels';
import timeLabels from '../time-input/labels';


/** The texts of the two parts, as their own pickers take them: written once, for both */
const labels: DateTimePickerLabels = {
  date: dateLabels,
  time: timeLabels
};

export default labels;
