import { useCalculator } from '../../context/CalculatorContext';
import { useFormat, useTranslation } from '../../context/LocaleContext';
import { cx } from '../../shared/cx';
import shared from '../shared.module.css';
import styles from './TargetProgress.module.css';

/** HP and bottles still missing for the current round's milestone. */
export function TargetProgress() {
  const { config, result } = useCalculator();
  const { target } = result;
  const t = useTranslation();
  const format = useFormat();
  return (
    <section className={cx(shared.card, styles.targetsCard)}>
      <div className={shared.sectionHeading}>
        <h2>{t('targets')}</h2>
        <span className={shared.sectionIndex}>03</span>
      </div>
      <article className={styles.targetBlock}>
        <div className={styles.targetTitle}>
          <span>{t('target')}</span>
          <strong>{target.hp / 1_000_000}M</strong>
        </div>
        <div className={styles.targetColumns}>
          {(['current', 'max'] as const).map((level) => (
            <div key={level}>
              <h3>
                {level === 'current'
                  ? `${t('currentLevel')} (${config.guildLevel})`
                  : `${t('guildMax')} (${config.maxGuildLevel})`}
              </h3>
              <p>
                <span>{t('missingHp')}</span>
                <strong>{format(target[level].hp)}</strong>
              </p>
              <p>
                <span>{t('missingBottles')}</span>
                <strong>{format(target[level].bottles)}</strong>
              </p>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}
