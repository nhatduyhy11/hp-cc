import type { CalculatorConfig, NumericField } from '../domain/types';
import {
  applyParameterPatch,
  normalizeField as normalizeValue,
} from '../domain/validation';

/** Routes form edits into the shared config. */
export function useCalculatorInputHandlers(
  config: CalculatorConfig,
  updateConfig: (patch: Partial<CalculatorConfig>) => void,
) {
  const handleNumericChange = (field: NumericField, value: string) =>
    updateConfig({ [field]: value });

  const normalizeField = (field: NumericField) =>
    updateConfig({ [field]: normalizeValue(config, field) });

  const handleParameterChange = (patch: Partial<CalculatorConfig>) =>
    updateConfig(applyParameterPatch(config, patch));

  return {
    handleNumericChange,
    handleParameterChange,
    normalizeField,
  };
}
