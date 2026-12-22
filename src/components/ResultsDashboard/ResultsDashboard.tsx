import { EventEstimation } from './EventEstimation/EventEstimation';
import { HpDischarge, type HpDischargeProps } from './HpDischarge';
import { TargetProgress } from './TargetProgress';
import styles from './ResultsDashboard.module.css';

export function ResultsDashboard({ onChange, onBlur }: HpDischargeProps) {
  return (
    <div className={styles.resultsStack}>
      <EventEstimation />
      <div className={styles.bottomRow}>
        <TargetProgress />
        <HpDischarge onChange={onChange} onBlur={onBlur} />
      </div>
    </div>
  );
}
