import { sumOrNull } from '../../shared/math';
import { createResultWithFormula as resultWithFormula } from '../resultWithFormula';

interface ProjectionInputs {
  merit: number | null;
  currentHp: number | null;
  hpBackup: number | null;
  bottleHp: number | null;
  resetHp: number | null;
  recoveryHp: number | null;
  extraMaxHp: number | null;
  extraMaxBottles: number | null;
}

/** Projected event total: Merit + HP + backup + projected additions. */
export function calculateProjection({
  merit,
  currentHp,
  hpBackup,
  bottleHp,
  resetHp,
  recoveryHp,
  extraMaxHp,
  extraMaxBottles,
}: ProjectionInputs) {
  const extraTerms = [bottleHp, resetHp, recoveryHp];
  const projectedExtra = resultWithFormula(
    sumOrNull(...extraTerms),
    (value, { formatNumber: f, label: l }) =>
      `${l('projectedExtraFormula')}\n${extraTerms.map(f).join(' + ')} = ${f(value)} HP`,
  );

  const currentTerms = [merit, currentHp, hpBackup, projectedExtra.value];
  const currentValue = sumOrNull(...currentTerms);
  const projectedCurrent = resultWithFormula(
    currentValue,
    (value, { formatNumber: f, label: l }) =>
      `${l('currentLevelFormula')}\n${currentTerms.map(f).join(' + ')} = ${f(value)} HP`,
  );

  const projectedMax = resultWithFormula(
    sumOrNull(currentValue, extraMaxHp),
    (value, { formatNumber: f, label: l }) =>
      `${f(currentValue)} + ${f(extraMaxHp)} HP (${f(extraMaxBottles)} ${l('bottles')}) = ${f(value)} HP`,
  );

  return { projectedExtra, projectedCurrent, projectedMax };
}
