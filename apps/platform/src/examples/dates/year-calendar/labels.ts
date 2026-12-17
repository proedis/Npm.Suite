import type { YearCalendarSelectionLabels } from '@proedis/dates/year-calendar';


/** The texts of a YearCalendar whose days are chosen, in British English */
const labels: YearCalendarSelectionLabels = {
  previousYear: 'Previous year',
  nextYear    : 'Next year',
  count       : (count) => (count === 1 ? '1 day chosen' : `${count} days chosen`),
  monthCount  : (count) => (count === 0 ? '' : String(count))
};

export default labels;
