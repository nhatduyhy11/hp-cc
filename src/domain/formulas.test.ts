import { describe, expect, it } from 'vitest';
import { translator } from '../i18n';
import type { ResultWithFormula, FormulaFormat } from './resultWithFormula';
import { calculate } from './calculator';
import { createDefaultFormValue } from './defaultFormValue';
import type { CalculatorConfig, Locale } from './types';

const now = new Date(2026, 9, 16, 16);
const config: CalculatorConfig = {
  ...createDefaultFormValue('formulas'),
  currentMerit: '100',
  currentHp: '200',
  hpBackup: '300',
  currentBottles: '10',
  maxHpReset: '1000',
  recoveryLimit: '38700',
  guildLevel: '26',
  maxGuildLevel: 27,
  endDate: '2026-10-18',
  recoveryRate: 320,
  buyPackage249: true,
  buyDailyDiamonds: true,
};
const plain: FormulaFormat = {
  formatNumber: (value) => (value === null ? '—' : String(value)),
  label: translator('en'),
};

describe('calculation formulas', () => {
  it('explains recovery, reset, bottles, discharge and guild bonus from the calculated inputs', () => {
    const result = calculate(config, now);
    expect(result.recoveryHp.value).toBe(998400);
    expect(result.recoveryHp.formatFormula(plain)).toBe(
      '(52 hours × 60 minutes/hours + 0 minutes) × 320 HP/minutes = 998400 HP',
    );
    expect(result.resetHp.formatFormula(plain)).toBe(
      '2 days × 1000 HP/days = 2000 HP',
    );
    expect(result.totalBottles.formatFormula(plain)).toBe(
      '10 + 2 × 510 [Daily] + 2 × (10 [free] + 200 [249]) = 1450 batteries',
    );
    expect(result.totalBottleHp.formatFormula(plain)).toBe(
      '1450 batteries × 500 HP = 725000 HP',
    );
    expect(result.hoursToFill.formatFormula(plain)).toBe(
      'Round down: (HP recovery limit − HP backup) ÷ (HP recovery / minute × 60)\n⌊(38700 − 300) ÷ (320 × 60)⌋ = 2 hours',
    );
    expect(result.dischargeHours.formatFormula(plain)).toBe(
      'Time remaining − Time to fill reserve + 2 hours\n52 − 2 + 2 = 52 hours',
    );
    expect(result.dischargeHp.formatFormula(plain)).toBe(
      'Time to discharge × 60 × HP recovery / minute\n52 hours × 60 minutes/hours × 320 HP/minutes = 998400 HP',
    );
    expect(result.extraMaxHp.value).toBe(46500);
    expect(result.extraMaxHp.formatFormula(plain)).toBe(
      '+46500 HP (93 batteries)',
    );
  });

  it('explains reset HP using the remaining count after 22:00', () => {
    const result = calculate(config, new Date(2026, 9, 16, 22));
    expect(result.resetHp.value).toBe(1000);
    expect(result.resetHp.formatFormula(plain)).toBe(
      '1 days × 1000 HP/days = 1000 HP',
    );
    expect(result.totalBottles.value).toBe(1450);
  });

  it('uses whole minutes for recovery while preserving rounded discharge hours', () => {
    const result = calculate(config, new Date(2026, 9, 16, 16, 30, 30));
    expect(result.minutesRemaining).toBe(3089);
    expect(result.recoveryHp.value).toBe(3089 * 320);
    expect(result.recoveryHp.formatFormula(plain)).toBe(
      '(51 hours × 60 minutes/hours + 29 minutes) × 320 HP/minutes = 988480 HP',
    );
    expect(result.dischargeHours.value).toBe(51);
    expect(result.projectedCurrent.value).toBe(1716080);
  });

  it('updates final-window HP and its formula after 20:00', () => {
    const result = calculate(config, new Date(2026, 9, 18, 20, 35));
    expect(result.finalWindowMinutes).toBe(85);
    expect(result.finalWindowRecoveryHp.value).toBe(27200);
    expect(result.finalWindowRecoveryHp.formatFormula(plain)).toBe(
      '(1 hours × 60 minutes/hours + 25 minutes) × 320 HP/minutes = 27200 HP',
    );
    expect(result.recoveryHp.value).toBe(0);
  });

  it.each([
    {
      buyPackage249: true,
      buyDailyDiamonds: true,
      bottles: 1450,
      total: 1726000,
      daily: 510,
      packageFormula: '(10 [free] + 200 [249])',
    },
    {
      buyPackage249: false,
      buyDailyDiamonds: true,
      bottles: 1050,
      total: 1526000,
      daily: 510,
      packageFormula: '10 [free]',
    },
    {
      buyPackage249: true,
      buyDailyDiamonds: false,
      bottles: 550,
      total: 1276000,
      daily: 60,
      packageFormula: '(10 [free] + 200 [249])',
    },
    {
      buyPackage249: false,
      buyDailyDiamonds: false,
      bottles: 150,
      total: 1076000,
      daily: 60,
      packageFormula: '10 [free]',
    },
  ] as const)(
    'explains the projection (package: $buyPackage249, daily: $buyDailyDiamonds)',
    ({
      buyPackage249,
      buyDailyDiamonds,
      bottles,
      total,
      daily,
      packageFormula,
    }) => {
      const result = calculate(
        { ...config, buyPackage249, buyDailyDiamonds },
        now,
      );
      expect(result.projectedCurrent.value).toBe(total);
      expect(result.projectedMax.value).toBe(total + 46500);
      expect(result.totalBottles.value).toBe(bottles);
      expect(result.totalBottles.formatFormula(plain)).toBe(
        `10 + 2 × ${daily} [Daily] + 2 × ${packageFormula} = ${bottles} batteries`,
      );
      const extra = total - 600;
      expect(result.projectedExtra.formatFormula(plain)).toBe(
        `${translator('en')('projectedExtraFormula')}\n${bottles * 500} + 2000 + 998400 = ${extra} HP`,
      );
      expect(result.projectedCurrent.formatFormula(plain)).toBe(
        `${translator('en')('currentLevelFormula')}\n100 + 200 + 300 + ${extra} = ${total} HP`,
      );
      expect(result.projectedMax.formatFormula(plain)).toBe(
        `${total} + 46500 HP (93 batteries) = ${total + 46500} HP`,
      );
    },
  );

  it.each(['', '-'])(
    'propagates missing or invalid input %j only to dependent calculations',
    (invalid) => {
      const result = calculate({ ...config, currentBottles: invalid }, now);
      expect(result.totalBottles.value).toBeNull();
      expect(result.totalBottles.formatFormula(plain)).toBe(
        '— + 2 × 510 [Daily] + 2 × (10 [free] + 200 [249]) = — batteries',
      );
      expect(result.totalBottleHp.formatFormula(plain)).toBe(
        '— batteries × 500 HP = — HP',
      );
      expect(result.projectedCurrent.value).toBeNull();
      expect(result.projectedCurrent.formatFormula(plain)).toContain('= — HP');
      expect(result.projectedMax.value).toBeNull();
      expect(result.recoveryHp.value).toBe(998400);
      expect(result.futureDailyBottles).toBe(1020);
      expect(result.extraMaxHp.value).toBe(46500);
    },
  );

  it('keeps missing time, reserve and guild inputs consistent with their explanations', () => {
    const missingTime = calculate({ ...config, endDate: '' }, now);
    expect(missingTime.recoveryHp.value).toBeNull();
    expect(missingTime.recoveryHp.formatFormula(plain)).toBe(
      '(— hours × 60 minutes/hours + — minutes) × 320 HP/minutes = — HP',
    );
    const missingReserve = calculate({ ...config, recoveryLimit: '' }, now);
    expect(missingReserve.hoursToFill.value).toBeNull();
    expect(missingReserve.dischargeHours.value).toBeNull();
    expect(missingReserve.dischargeHp.formatFormula(plain)).toContain('= — HP');
    expect(missingReserve.projectedCurrent.value).toBe(1726000);
    const overLimit = calculate({ ...config, recoveryLimit: '299' }, now);
    expect(overLimit.hoursToFill.value).toBeNull();
    expect(overLimit.dischargeHp.value).toBeNull();
    expect(overLimit.projectedCurrent.value).toBe(1726000);
    const missingGuild = calculate({ ...config, guildLevel: '' }, now);
    expect(missingGuild.extraMaxHp.formatFormula(plain)).toBe(
      '+— HP (— batteries)',
    );
    expect(missingGuild.projectedMax.value).toBeNull();
    expect(missingGuild.projectedCurrent.value).toBe(1726000);
  });

  it('preserves floor rounding and negative discharge values after the event ends', () => {
    const result = calculate(
      { ...config, recoveryLimit: '58000' },
      new Date(2026, 9, 18, 20),
    );
    expect(result.hoursToFill.value).toBe(3);
    expect(result.dischargeHours.value).toBe(-1);
    expect(result.dischargeHours.formatFormula(plain)).toContain(
      '0 − 3 + 2 = -1 hours',
    );
    expect(result.dischargeHp.value).toBe(-19200);
    expect(result.dischargeHp.formatFormula(plain)).toContain('= -19200 HP');
    expect(result.totalBottles.value).toBe(10);
    expect(result.projectedCurrent.value).toBe(5600);
  });

  it('formats one calculation snapshot in every supported language without recalculating', () => {
    const result = calculate(config, now);
    const locales: Record<Locale, string> = {
      vi: 'vi-VN',
      en: 'en-US',
      th: 'th-TH',
      id: 'id-ID',
      zh: 'zh-CN',
    };
    const calculations: ResultWithFormula[] = [
      result.recoveryHp,
      result.resetHp,
      result.totalBottleHp,
      result.projectedExtra,
      result.projectedCurrent,
      result.projectedMax,
    ];
    for (const [locale, numberLocale] of Object.entries(locales)) {
      const label = translator(locale as Locale);
      const nf = new Intl.NumberFormat(numberLocale);
      const context: FormulaFormat = {
        label,
        formatNumber: (value) => (value === null ? '—' : nf.format(value)),
      };
      for (const item of calculations) {
        expect(item.formatFormula(context)).toContain(
          `= ${context.formatNumber(item.value)} HP`,
        );
      }
      expect(result.recoveryHp.formatFormula(context)).toContain(
        label('hours'),
      );
      expect(result.totalBottles.formatFormula(context)).toContain(
        label('bottles'),
      );
      expect(result.totalBottles.formatFormula(context)).toContain(
        `[${label('dailySource')}]`,
      );
      expect(result.totalBottles.formatFormula(context)).toContain(
        `(10 [${label('freeSource')}] + 200 [249])`,
      );
      expect(result.projectedCurrent.formatFormula(context)).toContain(
        label('currentLevelFormula'),
      );
    }
  });
});
