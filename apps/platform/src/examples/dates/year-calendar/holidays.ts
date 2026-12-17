import type { YearDayMeta } from '@proedis/dates/year-calendar';


/** The public holidays of Italy, as month-day, Easter Monday of 2027 included */
const HOLIDAYS: Readonly<Record<string, string>> = {
  '01-01': 'New Year’s Day',
  '01-06': 'Epiphany',
  '03-29': 'Easter Monday',
  '04-25': 'Liberation Day',
  '05-01': 'Labour Day',
  '06-02': 'Republic Day',
  '08-15': 'Assumption',
  '11-01': 'All Saints',
  '12-08': 'Immaculate Conception',
  '12-25': 'Christmas Day',
  '12-26': 'Saint Stephen'
};

/** A holiday is muted, with its name as a hint */
export function holiday(day: string): YearDayMeta | undefined {
  const name = HOLIDAYS[day.slice(5)];

  return name ? { muted: true, hint: name } : undefined;
}
