import type { BaseProps } from '@proedis/ui/core';
import type { ControlSize } from '@proedis/ui/core';


/*
 * Private to the two instant controls: no barrel exports it, as `CommonDateFieldProps` of the date
 * pickers. Each component declares its own `Strict<Name>Props` on top of it.
 */


/* --------
 * Types Definition
 * -------- */

/** What an instant and a period share: everything but the value, its texts and how it is reported */
export interface CommonDateTimeFieldProps extends BaseProps {
  /** The time a date picked alone takes, so a date is never left waiting for its hour. Defaults to `00:00` */
  defaultTime?: string;

  /** Limits, included, as instants: the days of the calendar and the times of the first and last day */
  min?: string;
  max?: string;

  /** The minutes between two times of the list. Defaults to 15 */
  step?: number;

  /** The language of the date. dayjs must have it loaded */
  locale?: string;

  /**
   * Fills its column: the date grows, the time keeps its width. Off, as wide as the two parts. Defaults
   * to `false`
   */
  block?: boolean;

  /** `sm` in bars and tables. Defaults to `md` */
  size?: ControlSize;

  /** No x on either part */
  required?: boolean;

  readOnly?: boolean;
  disabled?: boolean;
  invalid?: boolean;

  /** The name the instant is submitted under */
  name?: string;

  /** Told when the focus leaves the whole field, its calendar and its list included */
  onBlur?: () => void;

  /** Classes for the row of the two parts, last so they win */
  className?: string;
}
