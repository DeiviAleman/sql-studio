import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Lightbulb,
  Link2,
  Play,
  Table2,
  Target,
} from 'lucide-react';
import { DATABASE_SCHEMA_META } from '../data/database';
import type {
  CurriculumModule,
  Difficulty,
  Exercise,
} from '../types/curriculum';

export type LeftTab = 'ejercicio' | 'teoria' | 'esquema';

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  basico: 'Básico',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
};

interface LeftPanelProps {
  activeTab: LeftTab;
  onTabChange: (tab: LeftTab) => void;
  module: CurriculumModule;
  exercise: Exercise;
  exerciseIndex: number;
  totalExercises: number;
  isCompleted: boolean;
  onPrevExercise: () => void;
  onNextExercise: () => void;
  onTryExample: (sql: string) => void;
  onLoadSolution: (sql: string) => void;
  onPreviewTable: (tableName: string) => void;
}

export function LeftPanel({
  activeTab,
  onTabChange,
  module,
  exercise,
  exerciseIndex,
  totalExercises,
  isCompleted,
  onPrevExercise,
  onNextExercise,
  onTryExample,
  onLoadSolution,
  onPreviewTable,
}: LeftPanelProps) {
  const [hintsShown, setHintsShown] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setHintsShown(0);
    setShowSolution(false);
    const relevant: Record<string, boolean> = {};
    for (const t of exercise.relevantTables) {
      relevant[t] = true;
    }
    setExpandedTables(relevant);
  }, [exercise.id, exercise.relevantTables]);

  const toggleTable = (name: string) => {
    setExpandedTables((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const sortedTables = [...DATABASE_SCHEMA_META].sort((a, b) => {
    const aRel = exercise.relevantTables.includes(a.name) ? 0 : 1;
    const bRel = exercise.relevantTables.includes(b.name) ? 0 : 1;
    return aRel - bRel;
  });

  return (
    <section className="left-panel" aria-label="Instrucciones, teoría y esquema">
      <div className="panel-tabs" role="tablist" aria-label="Secciones de estudio">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'ejercicio'}
          className={`panel-tab ${activeTab === 'ejercicio' ? 'is-active' : ''}`}
          onClick={() => onTabChange('ejercicio')}
        >
          <Target size={15} />
          <span>Ejercicio</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'teoria'}
          className={`panel-tab ${activeTab === 'teoria' ? 'is-active' : ''}`}
          onClick={() => onTabChange('teoria')}
        >
          <BookOpen size={15} />
          <span>Teoría</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'esquema'}
          className={`panel-tab ${activeTab === 'esquema' ? 'is-active' : ''}`}
          onClick={() => onTabChange('esquema')}
        >
          <Database size={15} />
          <span>Esquema BD</span>
        </button>
      </div>

      <div className="left-panel-scroll" role="tabpanel">
        {activeTab === 'ejercicio' && (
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
              <span className="section-mini-label">Tablas sugeridas</span>
              <div className="table-chips">
                {exercise.relevantTables.map((tableName) => (
                  <button
                    key={tableName}
                    type="button"
                    className="table-chip"
                    onClick={() => onPreviewTable(tableName)}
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
                    onClick={() => onLoadSolution(exercise.solutionSql)}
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
        )}

        {activeTab === 'teoria' && (
          <div className="study-content">
            <div className="exercise-meta-row">
              <span className="module-crumb">
                Módulo {module.number} · Teoría
              </span>
              <span className={`diff-badge diff-${module.difficulty}`}>
                {DIFFICULTY_LABEL[module.difficulty]}
              </span>
            </div>

            <h1 className="exercise-heading">{module.title}</h1>
            <p className="theory-summary">{module.summary}</p>

            {module.theory.map((section, sIdx) => (
              <article key={sIdx} className="theory-section">
                <h2 className="theory-subheading">{section.title}</h2>
                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="theory-paragraph">
                    {p}
                  </p>
                ))}
                {section.syntaxNote && (
                  <pre className="code-block syntax-note">
                    <code>{section.syntaxNote}</code>
                  </pre>
                )}

                {section.examples.length > 0 && (
                  <div className="theory-examples">
                    {section.examples.map((ex, eIdx) => (
                      <div key={eIdx} className="example-card">
                        <div className="example-card-header">
                          <div>
                            <div className="example-label">{ex.label}</div>
                            <div className="example-desc">{ex.description}</div>
                          </div>
                          <button
                            type="button"
                            className="btn-try-example"
                            onClick={() => onTryExample(ex.sql)}
                          >
                            <Play size={12} />
                            Probar
                          </button>
                        </div>
                        <pre className="code-block compact">
                          <code>{ex.sql}</code>
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {activeTab === 'esquema' && (
          <div className="study-content">
            <h1 className="exercise-heading">Esquema de la Base de Datos</h1>
            <p className="theory-summary">
              Base de datos unificada de E-commerce y Empresa (SQLite). Las
              tablas usadas en el ejercicio actual aparecen destacadas arriba.
            </p>

            <div className="schema-list">
              {sortedTables.map((table) => {
                const isRelevant = exercise.relevantTables.includes(table.name);
                const isOpen = expandedTables[table.name] ?? false;

                return (
                  <div
                    key={table.name}
                    className={`schema-card ${isRelevant ? 'is-relevant' : ''}`}
                  >
                    <div className="schema-card-header">
                      <button
                        type="button"
                        className="schema-toggle"
                        onClick={() => toggleTable(table.name)}
                        aria-expanded={isOpen}
                      >
                        <Table2 size={15} className="schema-table-icon" />
                        <span className="schema-table-name">{table.name}</span>
                        {isRelevant && (
                          <span className="relevant-pill">En uso</span>
                        )}
                      </button>
                      <button
                        type="button"
                        className="btn-preview-table"
                        onClick={() => onPreviewTable(table.name)}
                      >
                        Ver datos
                      </button>
                    </div>
                    <p className="schema-table-desc">{table.description}</p>

                    {isOpen && (
                      <ul className="schema-columns">
                        {table.columns.map((col) => (
                          <li key={col.name} className="schema-col-row">
                            <span className="col-name-wrap">
                              <span className="col-name">{col.name}</span>
                              {col.pk && (
                                <span
                                  className="col-key pk"
                                  title="Llave primaria"
                                >
                                  <KeyRound size={11} />
                                  PK
                                </span>
                              )}
                              {col.fk && (
                                <span
                                  className="col-key fk"
                                  title={`Referencia a ${col.fk}`}
                                >
                                  <Link2 size={11} />
                                  FK → {col.fk}
                                </span>
                              )}
                            </span>
                            <span className="col-type">
                              {col.type}
                              {col.nullable ? '?' : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <footer className="left-panel-footer">
        <button
          type="button"
          className="btn-secondary nav-btn"
          onClick={onPrevExercise}
          disabled={exerciseIndex === 0}
        >
          <ChevronLeft size={16} />
          Anterior
        </button>
        <span className="exercise-counter">
          {exerciseIndex + 1} / {totalExercises}
        </span>
        <button
          type="button"
          className="btn-secondary nav-btn"
          onClick={onNextExercise}
          disabled={exerciseIndex === totalExercises - 1}
        >
          Siguiente
          <ChevronRight size={16} />
        </button>
      </footer>
    </section>
  );
}
