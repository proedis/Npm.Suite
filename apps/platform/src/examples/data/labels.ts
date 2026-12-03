import type { DetailLabels } from '@proedis/ui/data/detail';
import type { FiltersBarLabels } from '@proedis/data-views/filters-bar';


/*
 * What an application writes once and every list reuses: every text of the filters and of a detail.
 * The package writes no string, so these are the application's, in its language and with its plurals.
 * A real application builds them from its translations; the examples write them in English.
 */


/* --------
 * Formats
 * -------- */

const DATE = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });


/* --------
 * Filters
 * -------- */

const DAY_MONTH = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });

const day = (iso: string): string => DATE.format(new Date(iso));

export const filtersBarLabels: FiltersBarLabels = {
  more          : 'More filters',
  all           : 'Filters',
  clearAll      : 'Clear filters',
  back          : 'Back',
  selectAll     : 'Select all',
  clear         : 'Clear',
  search        : 'Search',
  noResults     : 'Nothing matches',
  loading       : 'Loading the values',
  clearSearch   : 'Clear the search',
  activeCount   : (count) => `· ${count}`,
  remove        : (name) => `Remove ${name}`,
  activeName    : (name) => `${name}:`,
  values        : (labels) => labels.join(', '),
  moreValues    : (count) => `+${count}`,
  restValues    : (count) => `and ${count} more`,
  date          : {
    previousMonth: 'Previous month',
    nextMonth    : 'Next month',
    chooseMonth  : 'Choose the month',
    chooseYear   : 'Choose the year',
    previousYears: 'Previous years',
    nextYears    : 'Next years',
    from         : 'From this date',
    until        : 'Until this date',
    value        : (range) => {
      if (range.from && range.to) {
        return `${DAY_MONTH.format(new Date(range.from))}-${day(range.to)}`;
      }

      return range.from ? `from ${day(range.from)}` : `until ${day(range.to ?? '')}`;
    }
  },
  remote: {
    minChars : 'Type at least 2 characters',
    searching: 'Searching…',
    results  : (count) => `${count} found`,
    noResults: (text) => `Nothing for “${text}”`,
    tooMany  : (count) => `First ${count} shown: type more to narrow the search`,
    error    : 'The search did not answer',
    retry    : 'Retry'
  }
};


/* --------
 * Detail
 * -------- */

export const detailLabels: DetailLabels = {
  empty     : 'Not given',
  yes       : 'Yes',
  no        : 'No',
  copy      : 'Copy',
  copied    : 'Copied',
  copyFailed: 'The copy failed',
  retry     : 'Retry'
};
