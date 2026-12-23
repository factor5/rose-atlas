import { describe, expect, it } from 'vitest';
import { halfOfDay, monthName, placeDate, seasonalTip, suggestShift, tasksForClass, tasksForMonth, type CalendarTask } from './calendar.ts';

const task = (month: number, text: string, half?: 'early' | 'late', appliesToClasses: string[] = []): CalendarTask =>
  ({ month, task: text, guideId: 'pruning', appliesToClasses, ...(half ? { half } : {}) });

const tasks: CalendarTask[] = [
  task(1, 'jan'),
  task(3, 'mar-early', 'early'),
  task(3, 'mar-late', 'late'),
  task(3, 'mar', undefined, ['climber']),
  task(4, 'apr'),
  task(12, 'dec-late', 'late'),
];
const view = (month: number, shift: number) => tasksForMonth(tasks, month, shift).map((t) => (t.half ? `${t.task.task}:${t.half}` : t.task.task));

describe('tasksForMonth', () => {
  it('without a shift gives the month\'s tasks in file order, halves as written', () => {
    expect(view(3, 0)).toEqual(['mar-early:early', 'mar-late:late', 'mar']);
    expect(view(2, 0)).toEqual([]);
  });

  it('moves every task by whole half-months; a whole-month task shows in both months after an odd shift', () => {
    expect(view(3, 1)).toEqual(['mar-early:late', 'mar:late']);
    expect(view(4, 1)).toEqual(['mar-late:early', 'mar:early', 'apr:late']);
    expect(view(3, 2)).toEqual([]);
    expect(view(4, 2)).toEqual(['mar-early:early', 'mar-late:late', 'mar']);
  });

  it('moves earlier with a negative shift', () => {
    expect(view(2, -1)).toEqual(['mar-early:late', 'mar:late']);
    expect(view(3, -1)).toEqual(['mar-late:early', 'mar:early', 'apr:late']);
    expect(view(2, -2)).toEqual(['mar-early:early', 'mar-late:late', 'mar']);
  });

  it('wraps around the year, the task from December first in January', () => {
    expect(view(1, 1)).toEqual(['dec-late:early', 'jan:late']);
    expect(view(12, -1)).toEqual(['dec-late:early', 'jan:late']);
    expect(view(12, -2)).toEqual(['jan']);
  });
});

describe('seasonalTip', () => {
  it('is the month\'s first task for today\'s half or the whole month', () => {
    expect(seasonalTip(tasks, 0, { month: 3, day: 15 })?.task.task).toBe('mar-early');
    expect(seasonalTip(tasks, 0, { month: 3, day: 16 })?.task.task).toBe('mar-late');
    expect(seasonalTip(tasks, 0, { month: 1, day: 31 })?.task.task).toBe('jan');
    expect(seasonalTip(tasks, 0, { month: 2, day: 1 })).toBeUndefined();
  });

  it('follows the shift', () => {
    expect(seasonalTip(tasks, 1, { month: 3, day: 1 })).toBeUndefined();
    expect(seasonalTip(tasks, 1, { month: 3, day: 20 })?.task.task).toBe('mar-early');
    expect(seasonalTip(tasks, -1, { month: 2, day: 20 })?.task.task).toBe('mar-early');
  });

  it('days 1 to 15 are early, 16 on late', () => {
    expect([1, 15, 16, 31].map(halfOfDay)).toEqual(['early', 'early', 'late', 'late']);
  });
});

describe('tasksForClass', () => {
  it('keeps the tasks for all roses and those naming the class', () => {
    expect(tasksForClass(tasksForMonth(tasks, 3, 0), 'climber').map((t) => t.task.task)).toEqual(['mar-early', 'mar-late', 'mar']);
    expect(tasksForClass(tasksForMonth(tasks, 3, 0), 'hybrid-tea').map((t) => t.task.task)).toEqual(['mar-early', 'mar-late']);
  });
});

describe('suggestShift', () => {
  it('is half a month later for about 3 °C colder in spring, earlier for warmer', () => {
    expect(suggestShift(12, 12)).toBe(0);
    expect(suggestShift(9, 12)).toBe(1);
    expect(suggestShift(15, 12)).toBe(-1);
    expect(suggestShift(6, 12)).toBe(2);
    expect(suggestShift(10, 12)).toBe(1);
  });

  it('rounds halves away from zero, the same both ways', () => {
    expect(suggestShift(10.6, 12)).toBe(0);
    expect(suggestShift(10.5, 12)).toBe(1);
    expect(suggestShift(13.5, 12)).toBe(-1);
    expect(suggestShift(13.4, 12)).toBe(0);
    expect(suggestShift(7.5, 12)).toBe(2);
    expect(suggestShift(16.5, 12)).toBe(-2);
    expect(Object.is(suggestShift(13, 12), 0)).toBe(true);
  });

  it('stays within −2 to +2', () => {
    expect(suggestShift(0, 12)).toBe(2);
    expect(suggestShift(25, 12)).toBe(-2);
  });
});

describe('placeDate and monthName', () => {
  it('gives the date in the place\'s time zone', () => {
    const now = new Date('2026-06-15T22:30:00Z');
    expect(placeDate(now, 'Europe/Sofia')).toEqual({ year: 2026, month: 6, day: 16 });
    expect(placeDate(now, 'Europe/London')).toEqual({ year: 2026, month: 6, day: 15 });
    expect(placeDate(new Date('2026-12-31T23:30:00Z'), 'Europe/Sofia')).toEqual({ year: 2027, month: 1, day: 1 });
  });

  it('names the month in Bulgarian, capitalised', () => {
    expect(monthName(3)).toBe('Март');
    expect(monthName(12)).toBe('Декември');
  });
});
