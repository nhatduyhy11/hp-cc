import {
  calculateBottleResources,
  HP_PER_BOTTLE,
} from './calculations/bottleResources';
import { calculateGuildBonus } from './calculations/guildBonus';
import { calculateHpDischarge } from './calculations/hpDischarge';
import type {
  CalculatorConfig,
  CalculatorResult,
  MaxGuildLevel,
  TargetGap,
} from './types';
import { parseNumericDraft } from './validation';
import {
  calculateEventTimeRemaining,
  calculateFinalWindowMinutes,
  calculateResetDaysRemaining,
} from './calculations/eventTime';
import {
  calculateRecoveryHp,
  calculateResetHp,
} from './calculations/hpRecovery';
import { calculateProjection } from './calculations/eventHpEstimation';

/** Each round has one milestone: the qualifier (27) 3.5M, the main round (40) 5M. */
const TARGET_HP: Record<MaxGuildLevel, number> = {
  27: 3_500_000,
  40: 5_000_000,
};

function targetGap(target: number, total: number | null): TargetGap {
  if (total === null) return { hp: null, bottles: null };
  const hp = Math.max(0, target - total);
  return { hp, bottles: Math.ceil(hp / HP_PER_BOTTLE) };
}

export function calculate(
  config: CalculatorConfig,
  now = new Date(),
): CalculatorResult {
  const merit = parseNumericDraft(config.currentMerit);
  const resetPerDay = parseNumericDraft(config.maxHpReset);
  const currentHp = parseNumericDraft(config.currentHp);
  const hpBackup = parseNumericDraft(config.hpBackup);
  const currentBottles = parseNumericDraft(config.currentBottles);
  const recoveryLimit = parseNumericDraft(config.recoveryLimit);
  const guildLevel = parseNumericDraft(config.guildLevel);
  const { daysRemaining, minutesRemaining, hoursRemaining } =
    calculateEventTimeRemaining(config.endDate, now);
  const finalWindowMinutes = calculateFinalWindowMinutes(config.endDate, now);
  const finalWindowRecoveryHp = calculateRecoveryHp(
    finalWindowMinutes,
    config.recoveryRate,
  );
  const recoveryHp = calculateRecoveryHp(minutesRemaining, config.recoveryRate);
  const resetsRemaining = calculateResetDaysRemaining(config.endDate, now);
  const resetHp = calculateResetHp(resetsRemaining, resetPerDay);

  const {
    dailyBottles,
    futureDailyBottles,
    futurePackageBottles,
    totalBottles,
    totalBottleHp,
  } = calculateBottleResources({
    currentBottles,
    daysRemaining,
    buyPackage249: config.buyPackage249,
    buyDailyDiamonds: config.buyDailyDiamonds,
  });
  const { extraMaxBottles, extraMaxHp } = calculateGuildBonus(
    guildLevel,
    config.maxGuildLevel,
  );

  const { hoursToFill, dischargeHours, dischargeHp } = calculateHpDischarge({
    hpBackup,
    recoveryLimit,
    recoveryRate: config.recoveryRate,
    hoursRemaining,
  });

  const { projectedExtra, projectedCurrent, projectedMax } =
    calculateProjection({
      merit,
      currentHp,
      hpBackup,
      bottleHp: totalBottleHp.value,
      resetHp: resetHp.value,
      recoveryHp: recoveryHp.value,
      extraMaxHp: extraMaxHp.value,
      extraMaxBottles,
    });
  const targetHp = TARGET_HP[config.maxGuildLevel];

  return {
    finalWindowMinutes,
    finalWindowRecoveryHp,
    daysRemaining,
    minutesRemaining,
    hoursRemaining,
    recoveryHp,
    resetHp,
    dailyBottles,
    futureDailyBottles,
    futurePackageBottles,
    totalBottles,
    totalBottleHp,
    extraMaxBottles,
    extraMaxHp,
    projectedExtra,
    projectedCurrent,
    projectedMax,
    hoursToFill,
    dischargeHours,
    dischargeHp,
    target: {
      hp: targetHp,
      current: targetGap(targetHp, projectedCurrent.value),
      max: targetGap(targetHp, projectedMax.value),
    },
  };
}
