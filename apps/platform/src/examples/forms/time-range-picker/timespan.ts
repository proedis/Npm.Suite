import { timeFromTimeSpan, timeToTimeSpan } from '@proedis/ui/forms/time-range-picker';

import type { TimeRange } from '@proedis/ui/forms/time-range-picker';


/** The shift of a day of a service as the API sends it, and the period the picker edits */
interface ServiceDayTimeShift {
  readonly startTime: string;
  readonly endTime: string;
}

export function toSlot(shift: ServiceDayTimeShift): TimeRange {
  return { from: timeFromTimeSpan(shift.startTime), to: timeFromTimeSpan(shift.endTime) }; // '08:00:00' → '08:00'
}

export function toShift(slot: TimeRange): { startTime: string | null; endTime: string | null } {
  return { startTime: timeToTimeSpan(slot.from), endTime: timeToTimeSpan(slot.to) }; // '18:00' → '18:00:00'
}
