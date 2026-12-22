import { useCallback, useEffect, useRef, useState } from 'react';
import { startOfWeek } from '../../../domain/calculations/eventSchedule';
import { useCalculator } from '../../../context/CalculatorContext';
import { useI18n } from '../../../context/LocaleContext';
import { addDays, formatLocalDate, parseLocalDate } from '../../../shared/date';
import type { SectionProps } from '../shared';
import { WeekCalendar } from './WeekCalendar';
import styles from './WeekPicker.module.css';

interface WeekPickerProps {
  /** Receives the Monday of the chosen week. */
  onChange: (monday: string) => void;
  bindHint: SectionProps['bindHint'];
}

/** Date-input lookalike that opens a calendar where whole weeks are picked. */
export function WeekPicker({ onChange, bindHint }: WeekPickerProps) {
  const { config, now } = useCalculator();
  const { t, formatDate } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const currentWeek = startOfWeek(now);
  const selectedWeek = startOfWeek(parseLocalDate(config.endDate) ?? now);
  const range = [selectedWeek, addDays(selectedWeek, 6)]
    .map((date) => formatDate(date, { day: '2-digit', month: '2-digit' }))
    .join(' – ');
  const label =
    selectedWeek.getTime() === currentWeek.getTime()
      ? `${t('thisWeek')} (${range})`
      : range;

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, close]);

  return (
    <div
      ref={rootRef}
      className={styles.root}
      onBlur={(event) => {
        // Tabbing out closes the popup; losing focus to nothing does not.
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${t('eventWeek')}: ${label}`}
        onClick={() => setOpen((value) => !value)}
        {...bindHint('endDate')}
      >
        {label}
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path
            d="M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 1.5v3M10.5 1.5v3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
      </button>
      {open && (
        <WeekCalendar
          today={now}
          selectedWeek={selectedWeek}
          onSelect={(monday) => {
            onChange(formatLocalDate(monday));
            close();
          }}
        />
      )}
    </div>
  );
}
