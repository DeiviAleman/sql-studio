import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Lightbulb,
  PanelLeft,
  Table2,
} from 'lucide-react';
import { ResultsPane } from '../components/ResultsPane';
import { Sidebar } from '../components/Sidebar';
import { SqlEditor } from '../components/SqlEditor';
import {
  ALL_EXERCISES,
  getExerciseById,
  getModuleForExercise,
} from '../data/curriculum';
import { previewTable, runQuery } from '../engine/sqlEngine';
import { evaluateExercise } from '../engine/validator';
import { buildHash } from '../hooks/useHashRoute';
import type {
  Difficulty,
  QueryResult,
  ValidationResult,
} from '../types/curriculum';

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  basico: 'Básico',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
};

interface PracticePageProps {
  exerciseId: string;
  drafts: Record<string, string>;
  completedSet: Set<string>;
  moduleProgress: Record<string, { completed: number; total: number }>;
  theme: 'dark' | 'light';
  pendingExampleSql: string | null;
  onConsumePendingExample: () => void;
  onSaveDraft: (exerciseId: string, sql: string) => void;
  onResetDraft: (exerciseId: string) => void;
  onMarkCompleted: (exerciseId: string) => void;
  onSelectExercise: (exerciseId: string) => void;
}

export function PracticePage({
  exerciseId,
  drafts,
  completedSet,
  moduleProgress,
  theme,
  pendingExampleSql,
  onConsumePendingExample,
  onSaveDraft,
  onResetDraft,
  onMarkCompleted,
  onSelectExercise,
}: PracticePageProps) {
  const exercise = getExerciseById(exerciseId) ?? ALL_EXERCISES[0];
  const module = getModuleForExercise(exercise.id)!;
  const exerciseIndex = ALL_EXERCISES.findIndex((ex) => ex.id === exercise.id);

  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1280 : false
  );
  const [hintsShown, setHintsShown] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  const [editorValue, setEditorValue] = useState<string>(
    () => drafts[exercise.id] ?? exercise.starterSql
  );
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [sqlError, setSqlError] = useState<string | null>(null);
  const [statusLabel, setStatusLabel] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);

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

  // Sync editor and reset transient state when changing exercise
  useEffect(() => {
    setHintsShown(0);
    setShowSolution(false);

    if (pendingExampleSql) {
      setEditorValue(pendingExampleSql);
      onSaveDraft(exercise.id, pendingExampleSql);
      onConsumePendingExample();
      void handleRun(pendingExampleSql);
      return;
    }

    const saved = drafts[exercise.id];
    setEditorValue(saved !== undefined ? saved : exercise.starterSql);
    setQueryResult(null);
    setValidation(null);
    setSqlError(null);
    setStatusLabel(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id, pendingExampleSql]);

  const handleEditorChange = useCallback(
    (nextVal: string) => {
      setEditorValue(nextVal);
      onSaveDraft(exercise.id, nextVal);
    },
    [exercise.id, onSaveDraft]
  );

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
          onMarkCompleted(exercise.id);
        }
      } catch (err) {
        setValidation(null);
        setQueryResult(null);
        setSqlError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsRunning(false);
      }
    },
    [exercise, onMarkCompleted]
  );

  const handleLoadSolution = useCallback(() => {
    setEditorValue(exercise.solutionSql);
    onSaveDraft(exercise.id, exercise.solutionSql);
    setValidation(null);
    setSqlError(null);
  }, [exercise.id, exercise.solutionSql, onSaveDraft]);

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
    onResetDraft(exercise.id);
    setEditorValue(exercise.starterSql);
    setValidation(null);
    setSqlError(null);
    setQueryResult(null);
    setStatusLabel(null);
  }, [exercise.id, exercise.starterSql, onResetDraft]);

  const handlePrevExercise = useCallback(() => {
    if (exerciseIndex > 0) {
      onSelectExercise(ALL_EXERCISES[exerciseIndex - 1].id);
    }
  }, [exerciseIndex, onSelectExercise]);

  const handleNextExercise = useCallback(() => {
    if (exerciseIndex < ALL_EXERCISES.length - 1) {
      onSelectExercise(ALL_EXERCISES[exerciseIndex + 1].id);
    }
  }, [exerciseIndex, onSelectExercise]);

  const isCompleted = completedSet.has(exercise.id);
  const firstTable = exercise.relevantTables[0] ?? 'productos';

  return (
    <div className="practice-shell">
      <Sidebar
        open={sidebarOpen}
        currentExerciseId={exercise.id}
        completedSet={completedSet}
        moduleProgress={moduleProgress}
        onSelectExercise={onSelectExercise}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="split-workspace">
        <section
          className="left-panel"
          aria-label="Enunciado y pistas del ejercicio"
        >
          <div className="practice-panel-bar">
            <button
              type="button"
              className="btn-secondary btn-xs"
              onClick={() => setSidebarOpen((o) => !o)}
              aria-expanded={sidebarOpen}
              title={
                sidebarOpen
                  ? 'Ocultar lista de ejercicios'
                  : 'Mostrar lista de ejercicios'
              }
            >
              <PanelLeft size={14} />
              <span>{sidebarOpen ? 'Ocultar lista' : 'Ejercicios'}</span>
            </button>

            <a
              href={buildHash({ page: 'teoria', moduleId: module.id })}
              className="btn-link practice-theory-link"
            >
              <BookOpen size={14} />
              <span>Teoría del módulo</span>
            </a>
          </div>

          <div className="left-panel-scroll">
            <div className="study-content">
              <div className="exercise-meta-row">
                <span className="module-crumb">
                  Módulo {module.number} · {module.shortTitle}
                </span>
                <div className="meta-badges">
                  <span className={`diff-badge diff-${exercise.difficulty}`}>
                    {DIFFICULTY_LABEL[exercise.difficulty]}
                  </span>
                  {exercise.kind === 'dml' && (
                    <span className="kind-badge">DML</span>
                  )}
                  {isCompleted && (
                    <span className="solved-badge">
                      <CheckCircle2 size={13} />
                      Resuelto
                    </span>
                  )}
                </div>
              </div>

              <h1 className="exercise-heading">
                {exercise.order}. {exercise.title}
              </h1>

              <p className="exercise-prompt">{exercise.prompt}</p>

              <div className="callout callout-info">
                <div className="callout-label">Resultado esperado</div>
                <div className="callout-text">{exercise.expectedNote}</div>
              </div>

              <div className="relevant-tables">
                <div className="relevant-tables-header">
                  <span className="section-mini-label">
                    Tablas sugeridas (clic para previsualizar)
                  </span>
                  <a
                    href={buildHash({ page: 'esquema', tableName: firstTable })}
                    className="btn-link schema-inline-link"
                  >
                    <span>Ver esquema</span>
                    <ArrowRight size={12} />
                  </a>
                </div>
                <div className="table-chips">
                  {exercise.relevantTables.map((tableName) => (
                    <button
                      key={tableName}
                      type="button"
                      className="table-chip"
                      onClick={() => void handlePreviewTable(tableName)}
                      title={`Ver muestra de datos de ${tableName}`}
                    >
                      <Table2 size={13} />
                      {tableName}
                    </button>
                  ))}
                </div>
              </div>

              {exercise.hints.length > 0 && (
                <div className="assist-block">
                  <div className="assist-header">
                    <span className="assist-title">
                      <Lightbulb size={15} />
                      Pistas ({hintsShown}/{exercise.hints.length})
                    </span>
                    {hintsShown < exercise.hints.length && (
                      <button
                        type="button"
                        className="btn-link"
                        onClick={() => setHintsShown((h) => h + 1)}
                      >
                        Mostrar pista {hintsShown + 1}
                      </button>
                    )}
                  </div>
                  {hintsShown > 0 && (
                    <ol className="hints-list">
                      {exercise.hints.slice(0, hintsShown).map((hint, idx) => (
                        <li key={idx}>{hint}</li>
                      ))}
                    </ol>
                  )}
                </div>
              )}

              <div className="assist-block">
                <div className="assist-header">
                  <button
                    type="button"
                    className="btn-solution-toggle"
                    onClick={() => setShowSolution((s) => !s)}
                    aria-expanded={showSolution}
                  >
                    {showSolution ? <EyeOff size={15} /> : <Eye size={15} />}
                    <span>
                      {showSolution ? 'Ocultar solución' : 'Ver solución'}
                    </span>
                  </button>
                  {showSolution && (
                    <button
                      type="button"
                      className="btn-link"
                      onClick={handleLoadSolution}
                    >
                      Cargar en el editor
                    </button>
                  )}
                </div>
                {showSolution && (
                  <pre className="code-block">
                    <code>{exercise.solutionSql}</code>
                  </pre>
                )}
              </div>
            </div>
          </div>

          <footer className="left-panel-footer">
            <button
              type="button"
              className="btn-secondary nav-btn"
              onClick={handlePrevExercise}
              disabled={exerciseIndex === 0}
            >
              <ChevronLeft size={16} />
              Anterior
            </button>
            <span className="exercise-counter">
              {exerciseIndex + 1} / {ALL_EXERCISES.length}
            </span>
            <button
              type="button"
              className="btn-secondary nav-btn"
              onClick={handleNextExercise}
              disabled={exerciseIndex === ALL_EXERCISES.length - 1}
            >
              Siguiente
              <ChevronRight size={16} />
            </button>
          </footer>
        </section>

        <div className="right-panel">
          <SqlEditor
            value={editorValue}
            theme={theme}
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
    </div>
  );
}
