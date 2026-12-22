import type { ResultWithFormula } from '../../../domain/resultWithFormula';
import type { TranslationKey } from '../../../i18n';
import { useCalculator } from '../../../context/CalculatorContext';
import { useFormat, useTranslation } from '../../../context/LocaleContext';
import { FormulaTip } from '../FormulaTip';
import styles from './ProjectionCards.module.css';

/** The two headline projections: HP at the current level and at guild max. */
export function ProjectionCards() {
  const { result } = useCalculator();
  const t = useTranslation();
  const format = useFormat();
  const cards: [TranslationKey, ResultWithFormula][] = [
    ['currentLevel', result.projectedCurrent],
    ['guildMax', result.projectedMax],
  ];

  return (
    <div className={styles.projectionGrid}>
      {cards.map(([labelKey, projection]) => (
        <div key={labelKey} className={styles.projection} data-tip-row>
          <span>
            {t(labelKey)} <FormulaTip result={projection} />
          </span>
          <div className={styles.projectionValue}>
            <strong>{format(projection.value)}</strong>
            <small>HP</small>
          </div>
        </div>
      ))}
    </div>
  );
}
