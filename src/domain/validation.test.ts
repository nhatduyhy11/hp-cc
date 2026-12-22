import { describe, expect, it } from 'vitest';
import { createDefaultFormValue } from './defaultFormValue';
import {
  applyParameterPatch,
  normalizeField,
  resolveSchedule,
} from './validation';

const createTestConfig = () => ({
  ...createDefaultFormValue('test'),
  hpBackup: '100',
  recoveryLimit: '500',
  guildLevel: '20',
  maxGuildLevel: 27 as const,
});

describe('normalizeField', () => {
  it('normalizes the field text', () => {
    const config = { ...createTestConfig(), currentHp: ' 12.7 ' };
    expect(normalizeField(config, 'currentHp')).toBe('12');
  });

  it('caps guild level at the max guild level', () => {
    const config = { ...createTestConfig(), guildLevel: '35' };
    expect(normalizeField(config, 'guildLevel')).toBe('27');
  });

  it('keeps an HP backup above the recovery limit', () => {
    const config = { ...createTestConfig(), hpBackup: '900' };
    expect(normalizeField(config, 'hpBackup')).toBe('900');
  });
});

describe('applyParameterPatch', () => {
  it('lowers guild level when the max drops below it', () => {
    const config = {
      ...createTestConfig(),
      maxGuildLevel: 40 as const,
      guildLevel: '35',
    };
    expect(applyParameterPatch(config, { maxGuildLevel: 27 })).toEqual({
      maxGuildLevel: 27,
      guildLevel: '27',
    });
  });

  it('auto-selects the max level for a custom date but keeps it overridable', () => {
    const config = { ...createTestConfig(), customEndDate: true };
    expect(applyParameterPatch(config, { endDate: '2026-12-27' })).toEqual({
      endDate: '2026-12-27',
      maxGuildLevel: 40,
      guildLevel: '20',
    });
    expect(applyParameterPatch(config, { maxGuildLevel: 40 })).toEqual({
      maxGuildLevel: 40,
      guildLevel: '20',
    });
  });

  it('keeps the max level while a custom date is cleared', () => {
    const config = { ...createTestConfig(), customEndDate: true };
    expect(applyParameterPatch(config, { endDate: '' }).maxGuildLevel).toBe(27);
  });

  it('keeps the shown round when switching to a custom date and back', () => {
    const now = new Date(2026, 11, 24);
    const shown = resolveSchedule(createTestConfig(), now);
    const round = { endDate: '2026-12-27', maxGuildLevel: 40 };
    const custom = applyParameterPatch(shown, { customEndDate: true }, now);
    expect(custom).toMatchObject({ customEndDate: true, ...round });
    expect(
      applyParameterPatch(
        { ...shown, ...custom },
        { customEndDate: false },
        now,
      ),
    ).toMatchObject({ customEndDate: false, ...round });
  });

  it('passes other patches through unchanged', () => {
    expect(
      applyParameterPatch(createTestConfig(), { recoveryRate: 300 }),
    ).toEqual({
      recoveryRate: 300,
    });
  });
});

describe('resolveSchedule', () => {
  const now = new Date(2026, 11, 22);

  it('follows the clock and caps a level left over from the main round', () => {
    const config = {
      ...createTestConfig(),
      endDate: '2026-12-20',
      maxGuildLevel: 40 as const,
      guildLevel: '35',
    };
    expect(resolveSchedule(config, now)).toEqual({
      ...config,
      endDate: '2026-12-23',
      maxGuildLevel: 27,
      guildLevel: '27',
    });
  });

  it('leaves a custom date untouched', () => {
    const config = { ...createTestConfig(), customEndDate: true };
    expect(resolveSchedule(config, now)).toBe(config);
  });
});
