import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Lightbulb,
  Play,
  Rows3,
} from 'lucide-react';
import { DatasetSwitcher } from '../components/DatasetSwitcher';
import { SqlDataTable } from '../components/SqlDataTable';
import {
  MODULES,
  getExercisesForModuleAndDataset,
  getTheorySectionsForModuleAndDataset,
} from '../data/curriculum';
import { getDatasetById } from '../data/datasets';
import { runQuery } from '../engine/sqlEngine';
import { buildHash } from '../hooks/useHashRoute';
import type { DatasetId, Difficulty, QueryResult } from '../types/curriculum';

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  basico: 'Básico',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
};

interface InlineResult {
  loading: boolean;
  result?: QueryResult;
  error?: string;
}

interface TheoryPageProps {
  moduleId: string;
  activeDatasetId: DatasetId;
  datasetProgress: Record<DatasetId, { completed: number; total: number }>;
  completedSet: Set<string>;
  moduleProgress: Record<string, { completed: number; total: number }>;
  onSelectDataset: (datasetId: DatasetId) => void;
  onOpenExampleInPractice: (exerciseId: string, sql: string) => void;
}

export function TheoryPage({
  moduleId,
  activeDatasetId,
  datasetProgress,
  completedSet,
  moduleProgress,
  onSelectDataset,
  onOpenExampleInPractice,
}: TheoryPageProps) {
  const modIndex = Math.max(
    0,
    MODULES.findIndex((m) => m.id === moduleId)
  );
  const mod = MODULES[modIndex];
  const prevMod = modIndex > 0 ? MODULES[modIndex - 1] : null;
  const nextMod = modIndex < MODULES.length - 1 ? MODULES[modIndex + 1] : null;

  const activeDataset = getDatasetById(activeDatasetId);
  const sections = getTheorySectionsForModuleAndDataset(mod.id, activeDatasetId);
  const modExercises = getExercisesForModuleAndDataset(mod.id, activeDatasetId);

  const [inlineResults, setInlineResults] = useState<
    Record<string, InlineResult>
  >({});

  useEffect(() => {
    setInlineResults({});
  }, [mod.id, activeDatasetId]);

  const handleRunInline = async (key: string, sql: string) => {
    setInlineResults((prev) => ({
      ...prev,
      [key]: { loading: true },
    }));
    try {
      const result = await runQuery(sql, activeDatasetId);
      setInlineResults((prev) => ({
        ...prev,
        [key]: { loading: false, result },
      }));
    } catch (err) {
      setInlineResults((prev) => ({
        ...prev,
        [key]: {
          loading: false,
          error: err instanceof Error ? err.message : String(err),
        },
      }));
    }
  };

  const firstExercise = modExercises[0];

  return (
    <div className="page-scroll">
      <div className="theory-layout">
        <aside className="theory-sidebar" aria-label="Módulos de teoría">
          <div className="theory-sidebar-title">Módulos</div>
          <nav className="theory-mod-list">
            {MODULES.map((item) => {
              const isActive = item.id === mod.id;
              const prog = moduleProgress[item.id] ?? {
                completed: 0,
                total: 0,
              };
              const isDone = prog.completed === prog.total && prog.total > 0;
              return (
                <a
                  key={item.id}
                  href={buildHash({ page: 'teoria', moduleId: item.id })}
                  className={`theory-mod-link ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="theory-mod-link-text">
                    <span className="module-num">{item.number}.</span>{' '}
                    {item.shortTitle}
                  </span>
                  <span
                    className={`module-count ${isDone ? 'is-complete' : ''}`}
                  >
                    {prog.completed}/{prog.total}
                  </span>
                </a>
              );
            })}
          </nav>
        </aside>

        <article className="theory-article">
          <header className="theory-article-header">
            <div className="exercise-meta-row">
              <span className="module-crumb">
                Módulo {mod.number} de {MODULES.length} · Ejemplos en{' '}
                {activeDataset.shortName}
              </span>
              <span className={`diff-badge diff-${mod.difficulty}`}>
                {DIFFICULTY_LABEL[mod.difficulty]}
              </span>
            </div>
            <h1 className="theory-page-title">{mod.title}</h1>
            <p className="theory-page-lead">{mod.summary}</p>
            <div className="theory-header-controls">
              <DatasetSwitcher
                activeDatasetId={activeDatasetId}
                datasetProgress={datasetProgress}
                onSelect={onSelectDataset}
              />
              {firstExercise && (
                <a
                  href={buildHash({
                    page: 'practica',
                    exerciseId: firstExercise.id,
                  })}
                  className="btn-primary btn-sm"
                >
                  <Code2 size={15} />
                  <span>Practicar en {activeDataset.shortName}</span>
                  <ArrowRight size={14} />
                </a>
              )}
            </div>
          </header>

          <div className="theory-sections-stack">
            {sections.map((section, sIdx) => (
              <section key={sIdx} className="theory-card-section">
                <h2 className="theory-subheading-lg">{section.title}</h2>
                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="theory-paragraph-lg">
                    {p}
                  </p>
                ))}
                {section.syntaxNote && (
                  <div className="syntax-box">
                    <div className="syntax-box-label">Sintaxis</div>
                    <pre className="code-block syntax-note">
                      <code>{section.syntaxNote}</code>
                    </pre>
                  </div>
                )}

                {section.keyPoints && section.keyPoints.length > 0 && (
                  <div className="theory-keypoints-box">
                    <div className="theory-box-title">
                      <BookmarkCheck size={15} aria-hidden="true" />
                      <span>Puntos clave</span>
                    </div>
                    <dl className="theory-keypoints-list">
                      {section.keyPoints.map((kp, kpIdx) => (
                        <div key={kpIdx} className="theory-keypoint-item">
                          <dt>{kp.label}</dt>
                          <dd>{kp.detail}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {section.commonMistakes &&
                  section.commonMistakes.length > 0 && (
                    <div className="theory-mistakes-box">
                      <div className="theory-box-title is-warning">
                        <AlertTriangle size={15} aria-hidden="true" />
                        <span>Errores frecuentes</span>
                      </div>
                      <ul className="theory-mistakes-list">
                        {section.commonMistakes.map((mistake, mIdx) => (
                          <li key={mIdx}>{mistake}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                {section.tip && (
                  <div className="theory-tip-box">
                    <Lightbulb
                      size={16}
                      className="theory-tip-icon"
                      aria-hidden="true"
                    />
                    <div>
                      <span className="theory-tip-label">Consejo práctico: </span>
                      <span>{section.tip}</span>
                    </div>
                  </div>
                )}

                {section.examples.length > 0 && (
                  <div className="theory-examples-grid">
                    {section.examplesSourceDataset && (
                      <div className="fallback-note">
                        Mostrando ejemplos de {section.examplesSourceDataset}.
                      </div>
                    )}
                    {section.examples.map((ex, eIdx) => {
                      const key = `${activeDatasetId}-${mod.id}-${sIdx}-${eIdx}`;
                      const state = inlineResults[key];

                      return (
                        <div key={key} className="example-card interactive">
                          <div className="example-card-header">
                            <div>
                              <div className="example-label">{ex.label}</div>
                              <div className="example-desc">
                                {ex.description}
                              </div>
                            </div>
                            <div className="example-actions">
                              <button
                                type="button"
                                className="btn-try-example"
                                onClick={() => void handleRunInline(key, ex.sql)}
                                disabled={state?.loading}
                              >
                                <Play size={12} />
                                <span>
                                  {state?.loading
                                    ? 'Ejecutando...'
                                    : 'Ejecutar aquí'}
                                </span>
                              </button>
                              {firstExercise && (
                                <button
                                  type="button"
                                  className="btn-secondary btn-xs"
                                  onClick={() =>
                                    onOpenExampleInPractice(
                                      firstExercise.id,
                                      ex.sql
                                    )
                                  }
                                >
                                  <Code2 size={12} />
                                  <span>Abrir en Práctica</span>
                                </button>
                              )}
                            </div>
                          </div>

                          <pre className="code-block compact">
                            <code>{ex.sql}</code>
                          </pre>

                          {state?.error && (
                            <div className="sql-error-box compact" role="alert">
                              <AlertCircle size={16} />
                              <pre className="sql-error-detail">
                                {state.error}
                              </pre>
                            </div>
                          )}

                          {state?.result && (
                            <div className="inline-result-box">
                              <div className="inline-result-meta">
                                <span className="metric-pill">
                                  <Rows3 size={12} />
                                  {state.result.columns.length === 0
                                    ? `${state.result.rowsModified ?? 0} afectadas`
                                    : `${state.result.rows.length} ${
                                        state.result.rows.length === 1
                                          ? 'fila'
                                          : 'filas'
                                      }`}
                                </span>
                                <span className="metric-pill">
                                  <Clock size={12} />
                                  {state.result.executionMs} ms
                                </span>
                              </div>
                              <SqlDataTable
                                result={state.result}
                                caption={`Resultado del ejemplo: ${ex.label}`}
                                maxHeight="280px"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            ))}
          </div>

          <section className="theory-exercises-box">
            <div className="theory-exercises-header">
              <h2 className="theory-subheading">
                Ejercicios de este módulo · {activeDataset.shortName}
              </h2>
              <span className="module-crumb">
                {modExercises.filter((e) => completedSet.has(e.id)).length} /{' '}
                {modExercises.length} resueltos
              </span>
            </div>
            <div className="theory-ex-grid">
              {modExercises.map((ex) => {
                const done = completedSet.has(ex.id);
                return (
                  <a
                    key={ex.id}
                    href={buildHash({ page: 'practica', exerciseId: ex.id })}
                    className={`theory-ex-card ${done ? 'is-done' : ''}`}
                  >
                    <div className="theory-ex-card-left">
                      {done ? (
                        <CheckCircle2
                          size={16}
                          className="ex-status-icon done"
                        />
                      ) : (
                        <Circle
                          size={15}
                          className="ex-status-icon pending"
                        />
                      )}
                      <div>
                        <div className="theory-ex-title">
                          {ex.order}. {ex.title}
                        </div>
                        <div className="theory-ex-note">
                          {ex.expectedNote}
                        </div>
                      </div>
                    </div>
                    <ArrowRight size={15} className="theory-ex-arrow" />
                  </a>
                );
              })}
            </div>
          </section>

          <footer className="theory-footer-nav">
            {prevMod ? (
              <a
                href={buildHash({ page: 'teoria', moduleId: prevMod.id })}
                className="btn-secondary"
              >
                <ArrowLeft size={15} />
                <span>
                  {prevMod.number}. {prevMod.shortTitle}
                </span>
              </a>
            ) : (
              <span />
            )}
            {nextMod ? (
              <a
                href={buildHash({ page: 'teoria', moduleId: nextMod.id })}
                className="btn-secondary"
              >
                <span>
                  {nextMod.number}. {nextMod.shortTitle}
                </span>
                <ArrowRight size={15} />
              </a>
            ) : (
              firstExercise && (
                <a
                  href={buildHash({
                    page: 'practica',
                    exerciseId: firstExercise.id,
                  })}
                  className="btn-primary btn-sm"
                >
                  <span>Ir a la práctica</span>
                  <ArrowRight size={15} />
                </a>
              )
            )}
          </footer>
        </article>
      </div>
    </div>
  );
}
