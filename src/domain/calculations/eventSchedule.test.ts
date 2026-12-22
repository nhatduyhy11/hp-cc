import { describe, expect, it } from 'vitest';
import { parseLocalDate } from '../../shared/date';
import { maxGuildLevelForDate, resolveWeekRound } from './eventSchedule';

const qualifier = { endDate: '2026-12-23', maxGuildLevel: 27 };
const mainRound = { endDate: '2026-12-27', maxGuildLevel: 40 };

describe('resolveWeekRound', () => {
  it.each([
    ['Monday 00:00', new Date(2026, 11, 21), qualifier],
    ['Wednesday 22:00', new Date(2026, 11, 23, 22), qualifier],
    ['Wednesday 23:59', new Date(2026, 11, 23, 23, 59, 59), qualifier],
    ['Thursday 00:00', new Date(2026, 11, 24), mainRound],
    ['Sunday 23:59', new Date(2026, 11, 27, 23, 59, 59), mainRound],
  ])('picks the round of the current week on %s', (_, now, expected) => {
    // Any day of the week selects the same week, Sunday included.
    for (const day of ['2026-12-21', '2026-12-23', '2026-12-27'])
      expect(resolveWeekRound(day, now)).toEqual(expected);
  });

  it('starts a future week on its qualifier', () => {
    expect(resolveWeekRound('2027-01-03', new Date(2026, 11, 25))).toEqual({
      endDate: '2026-12-30',
      maxGuildLevel: 27,
    });
  });

  it.each(['2026-12-20', '2026-11-08', ''])(
    'falls back to the current week for %j',
    (value) => {
      expect(resolveWeekRound(value, new Date(2026, 11, 22))).toEqual(
        qualifier,
      );
    },
  );
});

describe('maxGuildLevelForDate', () => {
  it.each([
    ['2026-12-21', 27],
    ['2026-12-23', 27],
    ['2026-12-24', 40],
    ['2026-12-27', 40],
  ])('maps %s to %i', (value, expected) => {
    expect(maxGuildLevelForDate(parseLocalDate(value)!)).toBe(expected);
  });
});
