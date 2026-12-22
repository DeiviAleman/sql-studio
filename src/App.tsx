import { useCallback, useEffect, useState } from 'react';
import {
  MODULES,
  getExerciseById,
  getExercisesForDataset,
  getModuleForExercise,
} from './data/curriculum';
import { getDatasetById } from './data/datasets';
import { useHashRoute } from './hooks/useHashRoute';
import { useProgress } from './hooks/useProgress';
import { Header } from './components/Header';
import { HomePage } from './pages/HomePage';
import { PracticePage } from './pages/PracticePage';
import { SchemaPage } from './pages/SchemaPage';
import { TheoryPage } from './pages/TheoryPage';
import type { DatasetId } from './types/curriculum';

export function App() {
  const {
    state,
    completedSet,
    completedCount,
    totalCount,
    totalCompletedCount,
    totalExerciseCount,
    datasetProgress,
    moduleProgress,
    markCompleted,
    saveDraft,
    resetDraft,
    setCurrentExerciseId,
    setActiveDatasetId,
    toggleTheme,
    resetAllProgress,
  } = useProgress();

  const { route, navigate } = useHashRoute(
    state.currentExerciseId,
    state.activeDatasetId
  );
  const [pendingExampleSql, setPendingExampleSql] = useState<string | null>(
    null
  );

  // Sync active dataset and current exercise when deep-linking
  useEffect(() => {
    if (route.page === 'practica') {
      const ex = getExerciseById(route.exerciseId);
      if (ex) {
        if (ex.id !== state.currentExerciseId) {
          setCurrentExerciseId(ex.id);
        }
        if (ex.datasetId !== state.activeDatasetId) {
          setActiveDatasetId(ex.datasetId);
        }
      }
    } else if (route.page === 'esquema') {
      if (route.datasetId !== state.activeDatasetId) {
        setActiveDatasetId(route.datasetId);
      }
    }
  }, [
    route,
    setActiveDatasetId,
    setCurrentExerciseId,
    state.activeDatasetId,
    state.currentExerciseId,
  ]);

  const activeModuleId =
    route.page === 'teoria'
      ? route.moduleId
      : route.page === 'practica'
      ? getModuleForExercise(route.exerciseId)?.id ?? MODULES[0].id
      : getModuleForExercise(state.currentExerciseId)?.id ?? MODULES[0].id;

  const handleSelectDataset = useCallback(
    (nextDatasetId: DatasetId) => {
      setActiveDatasetId(nextDatasetId);
      const currentEx = getExerciseById(state.currentExerciseId);
      if (!currentEx || currentEx.datasetId !== nextDatasetId) {
        const nextExList = getExercisesForDataset(nextDatasetId);
        const firstPending =
          nextExList.find((ex) => !completedSet.has(ex.id)) ?? nextExList[0];
        if (firstPending) {
          setCurrentExerciseId(firstPending.id);
        }
      }
      if (route.page === 'esquema') {
        const ds = getDatasetById(nextDatasetId);
        navigate({
          page: 'esquema',
          datasetId: nextDatasetId,
          tableName: ds.defaultTable,
        });
      }
    },
    [
      completedSet,
      navigate,
      route.page,
      setActiveDatasetId,
      setCurrentExerciseId,
      state.currentExerciseId,
    ]
  );

  const handleOpenExampleInPractice = useCallback(
    (exerciseId: string, sql: string) => {
      setPendingExampleSql(sql);
      const ex = getExerciseById(exerciseId);
      if (ex) {
        setActiveDatasetId(ex.datasetId);
      }
      setCurrentExerciseId(exerciseId);
      navigate({ page: 'practica', exerciseId });
    },
    [navigate, setActiveDatasetId, setCurrentExerciseId]
  );

  const handleConsumePendingExample = useCallback(() => {
    setPendingExampleSql(null);
  }, []);

  const handleSelectExercise = useCallback(
    (exerciseId: string) => {
      const ex = getExerciseById(exerciseId);
      if (ex) {
        setActiveDatasetId(ex.datasetId);
      }
      setCurrentExerciseId(exerciseId);
      navigate({ page: 'practica', exerciseId });
    },
    [navigate, setActiveDatasetId, setCurrentExerciseId]
  );

  const handleResetAll = useCallback(() => {
    setPendingExampleSql(null);
    resetAllProgress();
  }, [resetAllProgress]);

  return (
    <div className="app-shell">
      <Header
        route={route}
        activeDatasetId={state.activeDatasetId}
        activeModuleId={activeModuleId}
        currentExerciseId={state.currentExerciseId}
        completedCount={completedCount}
        totalCount={totalCount}
        totalCompletedCount={totalCompletedCount}
        totalExerciseCount={totalExerciseCount}
        theme={state.theme}
        onToggleTheme={toggleTheme}
        onResetAllProgress={handleResetAll}
      />

      <main className="app-main">
        {route.page === 'ruta' && (
          <HomePage
            activeDatasetId={state.activeDatasetId}
            datasetProgress={datasetProgress}
            completedSet={completedSet}
            completedCount={completedCount}
            totalCount={totalCount}
            totalCompletedCount={totalCompletedCount}
            totalExerciseCount={totalExerciseCount}
            moduleProgress={moduleProgress}
            onSelectDataset={handleSelectDataset}
          />
        )}

        {route.page === 'teoria' && (
          <TheoryPage
            moduleId={route.moduleId}
            activeDatasetId={state.activeDatasetId}
            datasetProgress={datasetProgress}
            completedSet={completedSet}
            moduleProgress={moduleProgress}
            onSelectDataset={handleSelectDataset}
            onOpenExampleInPractice={handleOpenExampleInPractice}
          />
        )}

        {route.page === 'practica' && (
          <PracticePage
            exerciseId={route.exerciseId}
            drafts={state.drafts}
            completedSet={completedSet}
            moduleProgress={moduleProgress}
            theme={state.theme}
            pendingExampleSql={pendingExampleSql}
            onConsumePendingExample={handleConsumePendingExample}
            onSaveDraft={saveDraft}
            onResetDraft={resetDraft}
            onMarkCompleted={markCompleted}
            onSelectExercise={handleSelectExercise}
          />
        )}

        {route.page === 'esquema' && (
          <SchemaPage
            datasetId={route.datasetId}
            selectedTable={route.tableName}
            datasetProgress={datasetProgress}
            onSelectDataset={handleSelectDataset}
          />
        )}
      </main>
    </div>
  );
}

export default App;
