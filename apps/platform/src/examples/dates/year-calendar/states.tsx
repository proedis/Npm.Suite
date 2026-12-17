import * as React from 'react';

import { YearCalendar } from '@proedis/dates/year-calendar';
import { Field } from '@proedis/ui/forms/field';

import labels from './labels';


/** No collection on Sundays: the day cannot be chosen */
function isSunday(day: string): boolean {
  return new Date(`${day}T12:00:00`).getDay() === 0;
}


/**
 * Read only, the days are shown and reached and no press changes them; `min` and `max` stop the arrows
 * at their years, and the days outside them are crossed out, as the Sundays `isDateUnavailable` refuses.
 */
export default function Example(): React.ReactNode {
  return (
    <Field label={'Days of the contract'} description={'From March to October 2027, never on a Sunday. Read only.'}>
      <YearCalendar
        locale={'en-GB'}
        readOnly
        min={'2027-03-01'}
        max={'2027-10-31'}
        isDateUnavailable={isSunday}
        defaultValue={[ '2027-03-01', '2027-03-02', '2027-03-03', '2027-06-14', '2027-06-15', '2027-10-29' ]}
        labels={labels}
      />
    </Field>
  );
}
