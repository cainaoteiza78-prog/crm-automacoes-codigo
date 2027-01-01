import type { Meeting } from '@/types/meeting';

export const SDR_EDITABLE_FIELDS = [
  'status', 'sdrObservation', 'scheduledDate', 'scheduledTime', 'bookingDate',
  'leadName', 'leadContact', 'leadPhone', 'leadInstagram', 'icp', 'budget', 'authority',
  'needLevel', 'urgencyLevel', 'funnel', 'leadSource', 'closerId', 'closerName',
  'sex', 'isMarried', 'tags', 'bookedOnWeekend',
] as const satisfies readonly (keyof Meeting)[];

export function sdrMeetingChanges(form: Partial<Meeting>, original: Meeting): Partial<Meeting> {
  return Object.fromEntries(SDR_EDITABLE_FIELDS
    .filter(key => form[key] !== undefined && JSON.stringify(form[key]) !== JSON.stringify(original[key]))
    .map(key => [key, form[key]]));
}
