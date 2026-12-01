import type { TimeRangePickerLabels } from '@proedis/ui/forms/time-range-picker';


/** Every text a TimeRangePicker says of its own: the package writes none, the application passes them once */
const labels: TimeRangePickerLabels = {
  fromHours  : 'Start hours',
  fromMinutes: 'Start minutes',
  toHours    : 'End hours',
  toMinutes  : 'End minutes',
  start      : 'Start',
  end        : 'End',
  list       : 'Choose the times',
  clear      : 'Clear'
};

export default labels;
