import { parseLocalDate } from '../shared/date';
import {
  maxGuildLevelForDate,
  resolveWeekRound,
} from './calculations/eventSchedule';
import type { CalculatorConfig, MaxGuildLevel, NumericField } from './types';

export function parseNumericDraft(raw: string): number | null {
  const value = raw.trim();
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value)) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  const normalized = Math.max(0, Math.floor(parsed));
  return Number.isSafeInteger(normalized) ? normalized : null;
}

export function normalizeNumericInput(raw: string): string {
  const parsed = parseNumericDraft(raw);
  return parsed === null ? raw.trim() : String(parsed);
}

/**
 * Applies blur-time rules to one field: normalizes its text, caps guild level
 * at the max, and caps HP backup at the recovery limit.
 */
export function normalizeConfigField(
  config: CalculatorConfig,
  field: NumericField,
): { config: CalculatorConfig; backupClamped: boolean } {
  const next = { ...config, [field]: normalizeNumericInput(config[field]) };
  let backupClamped = false;
  if (field === 'guildLevel') {
    const level = parseNumericDraft(next.guildLevel);
    if (level !== null)
      next.guildLevel = String(Math.min(level, next.maxGuildLevel));
  }
  if (field === 'hpBackup' || field === 'recoveryLimit') {
    const backup = parseNumericDraft(next.hpBackup);
    const limit = parseNumericDraft(next.recoveryLimit);
    if (backup !== null && limit !== null && backup > limit) {
      next.hpBackup = String(limit);
      backupClamped = true;
    }
  }
  return { config: next, backupClamped };
}

function capGuildLevel(guildLevel: string, max: MaxGuildLevel): string {
  const level = parseNumericDraft(guildLevel);
  return level !== null && level > max ? String(max) : guildLevel;
}

/**
 * Config to calculate and display right now. In week mode the end date and max
 * guild level follow the clock instead of the stored values.
 */
export function resolveSchedule(
  config: CalculatorConfig,
  now: Date,
): CalculatorConfig {
  if (config.customEndDate) return config;
  const round = resolveWeekRound(config.endDate, now);
  return {
    ...config,
    ...round,
    // Only cap after the round itself changed, so typing is still capped on blur.
    guildLevel:
      round.maxGuildLevel < config.maxGuildLevel
        ? capGuildLevel(config.guildLevel, round.maxGuildLevel)
        : config.guildLevel,
  };
}

/**
 * Completes a parameter edit made on a resolved config: picks the round for a
 * new week or date, and lowers the guild level when the max drops below it.
 */
export function applyParameterPatch(
  config: CalculatorConfig,
  patch: Partial<CalculatorConfig>,
  now = new Date(),
): Partial<CalculatorConfig> {
  const next = { ...patch };
  if (patch.endDate !== undefined || patch.customEndDate !== undefined) {
    const { customEndDate, endDate, maxGuildLevel } = { ...config, ...patch };
    if (customEndDate) {
      const date = parseLocalDate(endDate);
      next.endDate = endDate;
      next.maxGuildLevel =
        patch.maxGuildLevel ??
        (date ? maxGuildLevelForDate(date) : maxGuildLevel);
    } else {
      Object.assign(next, resolveWeekRound(endDate, now));
    }
  }
  if (next.maxGuildLevel !== undefined)
    next.guildLevel = capGuildLevel(
      next.guildLevel ?? config.guildLevel,
      next.maxGuildLevel,
    );
  return next;
}
