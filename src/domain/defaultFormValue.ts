import type { CalculatorConfig } from './types';

export const DEFAULT_END_DATE = '2026-10-18';
export const RECOVERY_RATE_OPTIONS = [
  240, 250, 260, 270, 280, 290, 300, 310, 320,
] as const;

export function createDefaultFormValue(
  id: string = crypto.randomUUID(),
): CalculatorConfig {
  return {
    id,
    name: '',
    currentMerit: '965686',
    maxHpReset: '237478',
    currentHp: '114790',
    hpBackup: '324118',
    currentBottles: '5300',
    recoveryLimit: '949912',
    guildLevel: '40',
    maxGuildLevel: 40,
    customEndDate: false,
    endDate: DEFAULT_END_DATE,
    recoveryRate: 320,
    buyPackage249: true,
    buyDailyDiamonds: true,
  };
}

/** Starter profiles shown when nothing is saved yet. */
export function createDefaultProfiles(): CalculatorConfig[] {
  return [
    // {
    //   ...createDefaultFormValue(),
    //   name: 'Vòng Loại',
    //   endDate: '2026-11-04',
    //   guildLevel: '27',
    //   maxGuildLevel: 27,
    // },
    {
      ...createDefaultFormValue(),
      name: 'Vòng Chính',
      endDate: '2026-11-08',
      guildLevel: '27',
      currentMerit: '0',
      hpBackup: '180955',
      currentBottles: '3239',
      currentHp: '243500',
      maxHpReset: '243588',
      recoveryLimit: '974352',
    },
  ];
}
