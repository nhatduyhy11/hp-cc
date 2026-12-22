import { useMemo, useState } from 'react';
import { AccountInputs } from './components/AccountInputs';
import { Header } from './components/Header';
import { ParameterPanel } from './components/ParameterPanel';
import { ResultsDashboard } from './components/ResultsDashboard';
import { useCalculatorProfiles } from './hooks/useCalculatorProfiles';
import { useCalculatorInputHandlers } from './hooks/useCalculatorInputHandlers';
import { calculate } from './domain/calculator';
import { resolveSchedule } from './domain/validation';
import { useNow } from './hooks/useNow';
import { CalculatorProvider } from './context/CalculatorContext';
import { cx } from './shared/cx';
import styles from './App.module.css';

export default function App() {
  const [collapsed, setCollapsed] = useState(false);

  const {
    profiles,
    activeId,
    activeConfig: storedConfig,
    saveStatus,
    updateActive,
    saveCurrentProfile,
    selectProfile,
    addProfile,
    renameProfile,
    deleteProfile,
  } = useCalculatorProfiles();
  const now = useNow();
  const activeConfig = useMemo(
    () => resolveSchedule(storedConfig, now),
    [storedConfig, now],
  );
  const { handleNumericChange, handleParameterChange, normalizeField } =
    useCalculatorInputHandlers(activeConfig, updateActive);

  const result = useMemo(
    () => calculate(activeConfig, now),
    [activeConfig, now],
  );

  return (
    <CalculatorProvider config={activeConfig} result={result} now={now}>
      <div className={styles.appShell}>
        <Header
          profiles={profiles}
          activeId={activeId}
          saveStatus={saveStatus}
          onRename={renameProfile}
          onSave={saveCurrentProfile}
          onSelect={selectProfile}
          onAdd={addProfile}
          onDelete={deleteProfile}
        />
        <main className={cx(styles.workspace, collapsed && styles.isCollapsed)}>
          <ParameterPanel
            collapsed={collapsed}
            onToggle={() => setCollapsed((value) => !value)}
            onChange={handleParameterChange}
            onGuildBlur={() => normalizeField('guildLevel')}
          />
          <div className={styles.mainColumn}>
            <AccountInputs
              onChange={handleNumericChange}
              onBlur={normalizeField}
            />
            <ResultsDashboard
              onChange={handleNumericChange}
              onBlur={normalizeField}
            />
          </div>
        </main>
      </div>
    </CalculatorProvider>
  );
}
