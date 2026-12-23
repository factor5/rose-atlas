// The rose calendar's rules (docs/specs/guides-and-calendar.md, "Calendar shift", "Seasonal tip"): the tasks of a
// month after her place's shift, the seasonal tip for today, the tasks for a rose's class, the shift suggested
// for a place from its spring temperature, and today's date in her place's time zone. Plain logic, no screens.
import type { CalendarTask, Half } from './schema.ts';

export type { CalendarTask, Half } from './schema.ts';

/** The guide that introduces the calendar; its address opens the calendar. */
export const CALENDAR_SLUG = 'calendar';

/** The shifts she can choose, in half-months: negative is earlier than Ruse, positive later. */
export const SHIFTS = [-2, -1, 0, 1, 2] as const;
export type Shift = (typeof SHIFTS)[number];

/**
 * Ruse's average March–May temperature over 1991–2020 in °C, from the same climate request the app makes for her
 * place (src/lib/places.ts), for 43.85 N, 25.97 E; kept here, so only her place is asked for.
 */
export const RUSE_SPRING = 12.26;

/** A task as a month shows it: with its half when it covers only one half of that month. */
export interface MonthTask {
  task: CalendarTask;
  half?: Half;
}

/** The words for a task's half of the month. */
export const halfKey = (half: Half): 'calendar.early' | 'calendar.late' => (half === 'early' ? 'calendar.early' : 'calendar.late');

/** A day's place in a month: early for days 1 to 15, late from day 16. */
export const halfOfDay = (day: number): Half => (day <= 15 ? 'early' : 'late');

/** The year's 24 half-months, counted from early January (0) to late December (23). */
const halfMonthsOf = (task: CalendarTask): number[] => {
  const first = (task.month - 1) * 2;
  return task.half === 'late' ? [first + 1] : task.half === 'early' ? [first] : [first, first + 1];
};

const around = (n: number) => ((n % 24) + 24) % 24;

/**
 * The tasks of `month` (1 to 12) after a shift of `shift` half-months (later when positive), in their order
 * around the year: tasks written for an earlier month first, then in file order. A task without a half
 * that lands across two months shows in each, with the half named.
 */
export function tasksForMonth(tasks: readonly CalendarTask[], month: number, shift: number): MonthTask[] {
  const early = (month - 1) * 2;
  const placed: { at: number; index: number; item: MonthTask }[] = [];
  tasks.forEach((task, index) => {
    const halves = halfMonthsOf(task).map((h) => around(h + shift)).filter((h) => h === early || h === early + 1);
    if (!halves.length) return;
    const half = halves.length === 2 ? undefined : halves[0] === early ? 'early' : 'late';
    // The task's own month, counted from half a year before this month, so a task from December comes
    // before January's own ones; within a month, file order.
    const at = around((task.month - 1) * 2 - early + 12);
    placed.push({ at, index, item: half ? { task, half } : { task } });
  });
  return placed.sort((a, b) => a.at - b.at || a.index - b.index).map((p) => p.item);
}

/** The seasonal tip: the first task of the month, after the shift, for today's half or the whole month. */
export function seasonalTip(tasks: readonly CalendarTask[], shift: number, date: { month: number; day: number }): MonthTask | undefined {
  const half = halfOfDay(date.day);
  return tasksForMonth(tasks, date.month, shift).find((t) => !t.half || t.half === half);
}

/** The tasks that apply to a rose of class `classId`: those for all roses and those naming its class. */
export const tasksForClass = (tasks: readonly MonthTask[], classId: string): MonthTask[] =>
  tasks.filter(({ task }) => !task.appliesToClasses.length || task.appliesToClasses.includes(classId));

/**
 * The shift suggested for a place: Δ = its average March–May temperature minus Ruse's, shift = round(−Δ / 3)
 * (halves away from zero, so it works the same for warmer and colder places), from −2 to +2.
 */
export function suggestShift(placeSpring: number, ruseSpring: number): Shift {
  const x = -(placeSpring - ruseSpring) / 3;
  const rounded = Math.sign(x) * Math.round(Math.abs(x));
  return (Math.max(-2, Math.min(2, rounded)) || 0) as Shift;
}

/** A day in a place: year, month (1 to 12) and day of the month. */
export interface PlaceDate {
  year: number;
  month: number;
  day: number;
}

/** The date `now` in the time zone `timeZone` (an IANA name, such as Europe/Sofia). */
export function placeDate(now: Date, timeZone: string): PlaceDate {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now);
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: part('year'), month: part('month'), day: part('day') };
}

/** The month's name in Bulgarian, capitalised: "Март". */
export function monthName(month: number): string {
  const name = new Intl.DateTimeFormat('bg-BG', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, month - 1, 15)));
  return name.charAt(0).toLocaleUpperCase('bg-BG') + name.slice(1);
}
