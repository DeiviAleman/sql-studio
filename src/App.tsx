import { useCallback, useEffect, useState } from 'react';
import {
  ALL_EXERCISES,
  getExerciseById,
  getModuleForExercise,
} from './data/curriculum';
import { previewTable, runQuery } from './engine/sqlEngine';
import { evaluateExercise } from './engine/validator';
import { useProgress } from './hooks/useProgress';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { LeftPanel, type LeftTab } from './components/LeftPanel';
import { SqlEditor } from './components/SqlEditor';
import { ResultsPane } from './components/ResultsPane';
import type { QueryResult, ValidationResult } from './types/curriculum';

export function App() {
  const {
    state,
    completedSet,
    completedCount,
    totalCount,
    moduleProgress,
    markCompleted,
    saveDraft,
    resetDraft,
    setCurrentExerciseId,
    toggleTheme,
    resetAllProgress,
  } = useProgress();

  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [activeTab, setActiveTab] = useState<LeftTab>('ejercicio');
  const [editorValue, setEditorValue] = useState<string>('');
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [sqlError, setSqlError] = useState<string | null>(null);
  const [statusLabel, setStatusLabel] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const exercise =
    getExerciseById(state.currentExerciseId) ?? ALL_EXERCISES[0];
  const module = getModuleForExercise(exercise.id)!;
  const exerciseIndex = ALL_EXERCISES.findIndex((ex) => ex.id === exercise.id);

  // Sync editor & clear transient results whenever exercise changes
  useEffect(() => {
    const saved = state.drafts[exercise.id];
    setEditorValue(saved !== undefined ? saved : exercise.starterSql);
    setQueryResult(null);
    setValidation(null);
    setSqlError(null);
    setStatusLabel(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id]);

  const handleEditorChange = useCallback(
    (nextVal: string) => {
      setEditorValue(nextVal);
      saveDraft(exercise.id, nextVal);
    },
    [exercise.id, saveDraft]
  );

  const handleRun = useCallback(async (sqlText: string) => {
    setIsRunning(true);
    setValidation(null);
    setSqlError(null);
    setStatusLabel('Resultado de consulta');
    try {
      const res = await runQuery(sqlText);
      setQueryResult(res);
    } catch (err) {
      setQueryResult(null);
      setSqlError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsRunning(false);
    }
  }, []);

  const handleValidate = useCallback(
    async (sqlText: string) => {
      setIsRunning(true);
      setSqlError(null);
      setStatusLabel(
        exercise.kind === 'dml' ? 'Estado de tabla tras DML' : 'Tu resultado'
      );
      try {
        const res = await evaluateExercise(exercise, sqlText);
        setValidation(res);
        setQueryResult(res.userResult ?? null);
        if (res.error) {
          setSqlError(res.error);
        }
        if (res.passed) {
          markCompleted(exercise.id);
        }
      } catch (err) {
        setValidation(null);
        setQueryResult(null);
        setSqlError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsRunning(false);
      }
    },
    [exercise, markCompleted]
  );

  const handleTryExample = useCallback(
    (sqlText: string) => {
      setEditorValue(sqlText);
      saveDraft(exercise.id, sqlText);
      void handleRun(sqlText);
    },
    [exercise.id, handleRun, saveDraft]
  );

  const handleLoadSolution = useCallback(
    (sqlText: string) => {
      setEditorValue(sqlText);
      saveDraft(exercise.id, sqlText);
      setValidation(null);
      setSqlError(null);
    },
    [exercise.id, saveDraft]
  );

  const handlePreviewTable = useCallback(async (tableName: string) => {
    setIsRunning(true);
    setValidation(null);
    setSqlError(null);
    setStatusLabel(`Vista previa: ${tableName}`);
    try {
      const res = await previewTable(tableName, 20);
      setQueryResult(res);
    } catch (err) {
      setQueryResult(null);
      setSqlError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsRunning(false);
    }
  }, []);

  const handleResetDraft = useCallback(() => {
    resetDraft(exercise.id);
    setEditorValue(exercise.starterSql);
    setValidation(null);
    setSqlError(null);
    setQueryResult(null);
    setStatusLabel(null);
  }, [exercise.id, exercise.starterSql, resetDraft]);

  const handleSelectExercise = useCallback(
    (nextId: string) => {
      setCurrentExerciseId(nextId);
      setActiveTab('ejercicio');
    },
    [setCurrentExerciseId]
  );

  const handlePrevExercise = useCallback(() => {
    if (exerciseIndex > 0) {
      setCurrentExerciseId(ALL_EXERCISES[exerciseIndex - 1].id);
      setActiveTab('ejercicio');
    }
  }, [exerciseIndex, setCurrentExerciseId]);

  const handleNextExercise = useCallback(() => {
    if (exerciseIndex < ALL_EXERCISES.length - 1) {
      setCurrentExerciseId(ALL_EXERCISES[exerciseIndex + 1].id);
      setActiveTab('ejercicio');
    }
  }, [exerciseIndex, setCurrentExerciseId]);

  const handleCloseMobileSidebar = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, []);

  const handleResetAll = useCallback(() => {
    resetAllProgress();
    setEditorValue(ALL_EXERCISES[0].starterSql);
    setQueryResult(null);
    setValidation(null);
    setSqlError(null);
    setStatusLabel(null);
    setActiveTab('ejercicio');
  }, [resetAllProgress]);

  return (
    <div className="app-shell">
      <Header
        completedCount={completedCount}
        totalCount={totalCount}
        theme={state.theme}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onToggleTheme={toggleTheme}
        onResetAllProgress={handleResetAll}
      />

      <main className="app-workspace">
        <Sidebar
          open={sidebarOpen}
          currentExerciseId={exercise.id}
          completedSet={completedSet}
          moduleProgress={moduleProgress}
          onSelectExercise={handleSelectExercise}
          onCloseMobile={handleCloseMobileSidebar}
        />

        <div className="split-workspace">
          <LeftPanel
            activeTab={activeTab}
            onTabChange={setActiveTab}
            module={module}
            exercise={exercise}
            exerciseIndex={exerciseIndex}
            totalExercises={ALL_EXERCISES.length}
            isCompleted={completedSet.has(exercise.id)}
            onPrevExercise={handlePrevExercise}
            onNextExercise={handleNextExercise}
            onTryExample={handleTryExample}
            onLoadSolution={handleLoadSolution}
            onPreviewTable={handlePreviewTable}
          />

          <div className="right-panel">
            <SqlEditor
              value={editorValue}
              theme={state.theme}
              isRunning={isRunning}
              onChange={handleEditorChange}
              onRun={handleRun}
              onValidate={handleValidate}
              onResetDraft={handleResetDraft}
            />

            <ResultsPane
              queryResult={queryResult}
              validation={validation}
              error={sqlError}
              statusLabel={statusLabel}
              hasNextExercise={exerciseIndex < ALL_EXERCISES.length - 1}
              onNextExercise={handleNextExercise}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
export default App;
