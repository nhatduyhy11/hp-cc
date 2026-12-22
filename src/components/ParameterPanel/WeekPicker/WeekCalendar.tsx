import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { startOfWeek } from '../../../domain/calculations/eventSchedule';
import { useI18n } from '../../../context/LocaleContext';
import { cx } from '../../../shared/cx';
import { addDays, formatLocalDate } from '../../../shared/date';
import styles from './WeekPicker.module.css';

const ROWS = 6;

interface WeekCalendarProps {
  today: Date;
  selectedWeek: Date;
  onSelect: (monday: Date) => void;
}

const weekDays = (monday: Date) =>
  Array.from({ length: 7 }, (_, index) => addDays(monday, index));

/** Month grid where each Monday–Sunday row is one button. */
export function WeekCalendar({
  today,
  selectedWeek,
  onSelect,
}: WeekCalendarProps) {
  const { t, formatDate } = useI18n();
  const currentWeek = startOfWeek(today);
  const [month, setMonth] = useState(() => {
    // Open on the current month even when this week started in the previous one.
    const shown = selectedWeek < today ? today : selectedWeek;
    return new Date(shown.getFullYear(), shown.getMonth(), 1);
  });
  const weeksRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    weeksRef.current
      ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
      ?.focus({ preventScroll: true });
  }, []);

  const firstWeek = startOfWeek(month);
  const weeks = Array.from({ length: ROWS }, (_, index) =>
    addDays(firstWeek, index * 7),
  );
  const moveMonth = (offset: number) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + offset, 1));

  const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const rows = [
      ...event.currentTarget.querySelectorAll<HTMLButtonElement>(
        'button:not(:disabled)',
      ),
    ];
    const index = rows.indexOf(document.activeElement as HTMLButtonElement);
    rows[index + (event.key === 'ArrowDown' ? 1 : -1)]?.focus();
  };

  return (
    <div className={styles.calendar} role="dialog" aria-label={t('eventWeek')}>
      <div className={styles.monthBar}>
        <strong aria-live="polite">
          {formatDate(month, { month: 'long', year: 'numeric' })}
        </strong>
        <button
          type="button"
          aria-label={t('previousMonth')}
          disabled={month <= today && month.getMonth() === today.getMonth()}
          onClick={() => moveMonth(-1)}
        >
          ↑
        </button>
        <button
          type="button"
          aria-label={t('nextMonth')}
          onClick={() => moveMonth(1)}
        >
          ↓
        </button>
      </div>
      <div className={cx(styles.row, styles.weekdays)} aria-hidden="true">
        {weekDays(firstWeek).map((date) => (
          <span key={date.getDay()}>
            {formatDate(date, { weekday: 'narrow' })}
          </span>
        ))}
      </div>
      <div ref={weeksRef} onKeyDown={moveFocus}>
        {weeks.map((monday) => {
          const days = weekDays(monday);
          return (
            <button
              key={formatLocalDate(monday)}
              type="button"
              className={cx(styles.row, styles.week)}
              disabled={monday < currentWeek}
              aria-pressed={monday.getTime() === selectedWeek.getTime()}
              aria-label={[days[0], days[6]]
                .map((date) =>
                  formatDate(date, { day: 'numeric', month: 'long' }),
                )
                .join(' – ')}
              onClick={() => onSelect(monday)}
            >
              {days.map((date) => (
                <span
                  key={date.getDay()}
                  className={cx(
                    date.getMonth() !== month.getMonth() && styles.outside,
                    formatLocalDate(date) === formatLocalDate(today) &&
                      styles.today,
                  )}
                >
                  {date.getDate()}
                </span>
              ))}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className={styles.thisWeek}
        onClick={() => onSelect(currentWeek)}
      >
        {t('thisWeek')}
      </button>
    </div>
  );
}
