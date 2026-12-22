import { addDays, formatLocalDate, parseLocalDate } from '../../shared/date';
import type { MaxGuildLevel } from '../types';

// Every event week (Monday–Sunday) has a qualifier ending on Wednesday and a
// main round ending on Sunday, both at 22:00.
const WEDNESDAY_OFFSET = 2;
const THURSDAY_OFFSET = 3;
const SUNDAY_OFFSET = 6;

export const QUALIFIER_MAX_LEVEL: MaxGuildLevel = 27;
export const MAIN_ROUND_MAX_LEVEL: MaxGuildLevel = 40;

export interface EventRound {
  endDate: string;
  maxGuildLevel: MaxGuildLevel;
}

const mondayOffset = (date: Date) => (date.getDay() + 6) % 7;

export function startOfWeek(date: Date): Date {
  return addDays(date, -mondayOffset(date));
}

/** Monday–Wednesday belong to the qualifier, Thursday–Sunday to the main round. */
export function maxGuildLevelForDate(date: Date): MaxGuildLevel {
  return mondayOffset(date) < THURSDAY_OFFSET
    ? QUALIFIER_MAX_LEVEL
    : MAIN_ROUND_MAX_LEVEL;
}

/**
 * Round to calculate for the week containing `dateInWeek`. The main round takes
 * over at 00:00 on Thursday, so all of Wednesday stays on the qualifier.
 * Past weeks and invalid dates fall back to the current week.
 */
export function resolveWeekRound(dateInWeek: string, now: Date): EventRound {
  const currentWeek = startOfWeek(now);
  const selected = parseLocalDate(dateInWeek);
  const selectedWeek = selected ? startOfWeek(selected) : currentWeek;
  const monday = selectedWeek < currentWeek ? currentWeek : selectedWeek;
  const isMainRound = now >= addDays(monday, THURSDAY_OFFSET);
  return {
    endDate: formatLocalDate(
      addDays(monday, isMainRound ? SUNDAY_OFFSET : WEDNESDAY_OFFSET),
    ),
    maxGuildLevel: isMainRound ? MAIN_ROUND_MAX_LEVEL : QUALIFIER_MAX_LEVEL,
  };
}
