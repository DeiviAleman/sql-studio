import { useCallback, useEffect, useState } from 'react';
import { CURRICULUM, getModuleForExercise } from './data/curriculum';
import { useHashRoute } from './hooks/useHashRoute';
import { useProgress } from './hooks/useProgress';
import { Header } from './components/Header';
import { HomePage } from './pages/HomePage';
import { PracticePage } from './pages/PracticePage';
import { SchemaPage } from './pages/SchemaPage';
import { TheoryPage } from './pages/TheoryPage';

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

  const { route, navigate } = useHashRoute(state.currentExerciseId);
  const [pendingExampleSql, setPendingExampleSql] = useState<string | null>(
    null
  );

  // Sync last opened exercise into persisted state when visiting Practice
  useEffect(() => {
    if (route.page === 'practica' && route.exerciseId !== state.currentExerciseId) {
      setCurrentExerciseId(route.exerciseId);
    }
  }, [route, setCurrentExerciseId, state.currentExerciseId]);

  const activeModuleId =
    route.page === 'teoria'
      ? route.moduleId
      : route.page === 'practica'
      ? getModuleForExercise(route.exerciseId)?.id ?? CURRICULUM[0].id
      : getModuleForExercise(state.currentExerciseId)?.id ?? CURRICULUM[0].id;

  const handleOpenExampleInPractice = useCallback(
    (exerciseId: string, sql: string) => {
      setPendingExampleSql(sql);
      setCurrentExerciseId(exerciseId);
      navigate({ page: 'practica', exerciseId });
    },
    [navigate, setCurrentExerciseId]
  );

  const handleConsumePendingExample = useCallback(() => {
    setPendingExampleSql(null);
  }, []);

  const handleSelectExercise = useCallback(
    (exerciseId: string) => {
      setCurrentExerciseId(exerciseId);
      navigate({ page: 'practica', exerciseId });
    },
    [navigate, setCurrentExerciseId]
  );

  const handleResetAll = useCallback(() => {
    setPendingExampleSql(null);
    resetAllProgress();
  }, [resetAllProgress]);

  return (
    <div className="app-shell">
      <Header
        route={route}
        activeModuleId={activeModuleId}
        currentExerciseId={state.currentExerciseId}
        completedCount={completedCount}
        totalCount={totalCount}
        theme={state.theme}
        onToggleTheme={toggleTheme}
        onResetAllProgress={handleResetAll}
      />

      <main className="app-main">
        {route.page === 'ruta' && (
          <HomePage
            completedSet={completedSet}
            completedCount={completedCount}
            totalCount={totalCount}
            moduleProgress={moduleProgress}
            currentExerciseId={state.currentExerciseId}
          />
        )}

        {route.page === 'teoria' && (
          <TheoryPage
            moduleId={route.moduleId}
            completedSet={completedSet}
            moduleProgress={moduleProgress}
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
          <SchemaPage selectedTable={route.tableName} />
        )}
      </main>
    </div>
  );
}

export default App;
