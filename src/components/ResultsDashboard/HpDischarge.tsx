import type { ReactNode } from 'react';
import type { ResultWithFormula } from '../../domain/resultWithFormula';
import type { NumericField } from '../../domain/types';
import { parseNumericDraft } from '../../domain/validation';
import type { TranslationKey } from '../../i18n';
import { useCalculator } from '../../context/CalculatorContext';
import { useFormat, useTranslation } from '../../context/LocaleContext';
import { cx } from '../../shared/cx';
import { GuideBadge, useGuideFocusHint } from '../Guide';
import { FormulaTip } from './FormulaTip';
import shared from '../shared.module.css';
import styles from './HpDischarge.module.css';

export interface HpDischargeProps {
  onChange: (field: NumericField, value: string) => void;
  onBlur: (field: NumericField) => void;
}

/** Optional helper: how much reserve HP to spend so it does not overflow. */
export function HpDischarge({ onChange, onBlur }: HpDischargeProps) {
  const { config, result } = useCalculator();
  const t = useTranslation();
  const format = useFormat();
  const hint = useGuideFocusHint();

  const backup = parseNumericDraft(config.hpBackup);
  const limit = parseNumericDraft(config.recoveryLimit);
  const overLimit = backup !== null && limit !== null && backup > limit;
  const { hoursToFill, dischargeHours, dischargeHp } = result;
  const nothingToDischarge =
    dischargeHours.value !== null && dischargeHours.value <= 0;

  const amount = (value: number | null, unit: string): ReactNode => (
    <>
      {format(value)} <small>{unit}</small>
    </>
  );
  // Negative results stay visible in the formula tips.
  const rows: [TranslationKey, ResultWithFormula, ReactNode][] = [
    ['fillTime', hoursToFill, amount(hoursToFill.value, t('hours'))],
    [
      'dischargeTime',
      dischargeHours,
      nothingToDischarge
        ? t('noDischargeNeeded')
        : amount(dischargeHours.value, t('hours')),
    ],
    [
      'dischargeHp',
      dischargeHp,
      amount(nothingToDischarge ? 0 : dischargeHp.value, 'HP'),
    ],
  ];

  return (
    <section className={cx(shared.card, styles.dischargeCard)}>
      <div className={shared.sectionHeading}>
        <h2>
          {t('dischargeTitle')}{' '}
          <span className={styles.optional}>{t('optional')}</span>
        </h2>
        <span className={shared.sectionIndex}>04</span>
      </div>
      <label className={shared.field} {...hint.bind('recoveryLimit')}>
        <span>
          {t('recoveryLimit')}
          <GuideBadge field="recoveryLimit" />
        </span>
        <input
          inputMode="decimal"
          value={config.recoveryLimit}
          onChange={(event) => onChange('recoveryLimit', event.target.value)}
          onBlur={() => onBlur('recoveryLimit')}
          aria-label={t('recoveryLimit')}
          placeholder={t('inputHint')}
        />
      </label>
      <div role="status">
        {overLimit && <p className={styles.warning}>{t('backupOverLimit')}</p>}
      </div>
      <div className={styles.rows}>
        {rows.map(([labelKey, formula, value]) => (
          <div key={labelKey} data-tip-row>
            <span>
              {t(labelKey)} <FormulaTip result={formula} />
            </span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      {hint.popover}
    </section>
  );
}
