import type { EventDate, NetworkId } from './catalog';

const zone = 'Europe/Rome';
const calendarDay = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: zone });
const displayDay = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeZone: zone });
const displayTime = new Intl.DateTimeFormat('it-IT', { timeStyle: 'short', timeZone: zone });

type ScheduledEntry = {
  editorialStatus: 'draft' | 'published';
  date?: EventDate;
  networks: readonly NetworkId[];
};

export function formatEventDay(day: string) {
  return displayDay.format(new Date(day));
}

export function formatEventTime(instant: string) {
  return displayTime.format(new Date(instant));
}

function validDay(day: string) {
  const parsed = Date.parse(day);
  return /^\d{4}-\d{2}-\d{2}$/.test(day)
    && Number.isFinite(parsed)
    && new Date(parsed).toISOString().slice(0, 10) === day;
}

export function eventStatus(date: EventDate | undefined, now: number) {
  if (!date || !validDay(date.day)) return 'undated';
  if (!date.start) {
    const today = calendarDay.format(now);
    if (date.day === today) return 'today';
    return date.day > today ? 'upcoming' : 'archive';
  }

  const start = Date.parse(date.start);
  if (!Number.isFinite(start) || calendarDay.format(start) !== date.day) return 'undated';
  const end = date.end ? Date.parse(date.end) : NaN;
  if (start > now) return 'upcoming';
  if (end > now) return 'ongoing';
  return 'archive';
}

function compareDates<P extends ScheduledEntry>(left: P, right: P) {
  const day = (left.date?.day ?? '').localeCompare(right.date?.day ?? '');
  if (day) return day;
  const leftStart = left.date?.start ? Date.parse(left.date.start) : -Infinity;
  const rightStart = right.date?.start ? Date.parse(right.date.start) : -Infinity;
  if (leftStart === rightStart) return 0;
  return leftStart - rightStart;
}

export function groupEvents<T extends ScheduledEntry>(
  entries: readonly T[], now: number, network: NetworkId | 'all' = 'all'
) {
  const upcoming: T[] = [];
  const archive: T[] = [];
  for (const entry of entries) {
    if (entry.editorialStatus !== 'published' || (network !== 'all' && !entry.networks.includes(network))) continue;
    const status = eventStatus(entry.date, now);
    if (status === 'upcoming') upcoming.push(entry);
    if (status === 'archive') archive.push(entry);
  }
  return { upcoming: upcoming.sort(compareDates), archive: archive.sort((a, b) => compareDates(b, a)) };
}
