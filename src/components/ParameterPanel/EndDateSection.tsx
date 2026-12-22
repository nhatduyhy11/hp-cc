import { QUALIFIER_MAX_LEVEL } from '../../domain/calculations/eventSchedule';
import { useCalculator } from '../../context/CalculatorContext';
import { useI18n } from '../../context/LocaleContext';
import { parseLocalDate } from '../../shared/date';
import { GuideBadge } from '../Guide';
import { WeekPicker } from './WeekPicker/WeekPicker';
import { splitMinutes, type SectionProps } from './shared';
import shared from '../shared.module.css';
import styles from './EndDateSection.module.css';

/** Event week (or custom end date) plus the countdown to the final day. */
export function EndDateSection({ onChange, bindHint }: SectionProps) {
  const { config, result } = useCalculator();
  const { t, format, formatDate } = useI18n();
  const roundEnd = config.customEndDate ? null : parseLocalDate(config.endDate);
  const roundName = t(
    config.maxGuildLevel === QUALIFIER_MAX_LEVEL
      ? 'qualifierRound'
      : 'officialRound',
  );
  const remaining = splitMinutes(result.minutesRemaining);
  const [countdownBefore, countdownAfter] = t('timeUntilFinalDay20').split(
    '{time}',
  );

  const heading = (
    <span className={styles.endDateHeading}>
      <span className={styles.endDateLabel}>
        {t(config.customEndDate ? 'endDate' : 'eventWeek')}
        <GuideBadge field="endDate" />
      </span>
      <small className={styles.endsAt}>
        {roundEnd
          ? `${roundName} · 22:00 ${formatDate(roundEnd, {
              weekday: 'short',
              day: '2-digit',
              month: '2-digit',
            })}`
          : t('endsAt')}
      </small>
    </span>
  );

  return (
    <div className={styles.fieldStack}>
      {config.customEndDate ? (
        <label className={shared.field} {...bindHint('endDate')}>
          {heading}
          <input
            type="date"
            value={config.endDate}
            onChange={(event) => onChange({ endDate: event.target.value })}
          />
        </label>
      ) : (
        <div className={shared.field}>
          {heading}
          <WeekPicker
            onChange={(endDate) => onChange({ endDate })}
            bindHint={bindHint}
          />
        </div>
      )}
      <label className={styles.customToggle}>
        <input
          type="checkbox"
          checked={config.customEndDate}
          onChange={(event) =>
            onChange({ customEndDate: event.target.checked })
          }
        />
        <span>{t('customEndDate')}</span>
      </label>
      <div className={styles.timePanel}>
        <span>
          {countdownBefore}
          <span className={styles.finalDayTime}>{t('finalDay20')}</span>
          {countdownAfter}
        </span>
        <strong>
          {format(remaining.hours)} <small>{t('hours')}</small>{' '}
          {format(remaining.minutes)} <small>{t('minutes')}</small>{' '}
          <small>
            ({format(result.daysRemaining)} {t('days')})
          </small>
        </strong>
        <small>{t('finalHoursSafetyNote')}</small>
      </div>
    </div>
  );
}
