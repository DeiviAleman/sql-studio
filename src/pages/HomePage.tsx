import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Code2,
  Database,
  PlayCircle,
} from 'lucide-react';
import { DatasetSwitcher } from '../components/DatasetSwitcher';
import {
  MODULES,
  getExercisesForDataset,
  getExercisesForModuleAndDataset,
  getModuleForExercise,
} from '../data/curriculum';
import { getDatasetById } from '../data/datasets';
import { buildHash } from '../hooks/useHashRoute';
import type { DatasetId, Difficulty } from '../types/curriculum';

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  basico: 'Básico',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
};

interface HomePageProps {
  activeDatasetId: DatasetId;
  datasetProgress: Record<DatasetId, { completed: number; total: number }>;
  completedSet: Set<string>;
  completedCount: number;
  totalCount: number;
  totalCompletedCount: number;
  totalExerciseCount: number;
  moduleProgress: Record<string, { completed: number; total: number }>;
  onSelectDataset: (datasetId: DatasetId) => void;
}

export function HomePage({
  activeDatasetId,
  datasetProgress,
  completedSet,
  completedCount,
  totalCount,
  totalCompletedCount,
  totalExerciseCount,
  moduleProgress,
  onSelectDataset,
}: HomePageProps) {
  const activeDataset = getDatasetById(activeDatasetId);
  const datasetExercises = getExercisesForDataset(activeDatasetId);
  const progressPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const nextExercise =
    datasetExercises.find((ex) => !completedSet.has(ex.id)) ??
    datasetExercises[0];
  const nextModule = getModuleForExercise(nextExercise.id) ?? MODULES[0];

  const levelStats = (['basico', 'intermedio', 'avanzado'] as Difficulty[]).map(
    (level) => {
      const items = datasetExercises.filter((ex) => ex.difficulty === level);
      const done = items.filter((ex) => completedSet.has(ex.id)).length;
      return { level, done, total: items.length };
    }
  );

  return (
    <div className="page-scroll">
      <div className="page-container">
        <section className="home-hero">
          <div className="hero-content">
            <span className="hero-eyebrow">
              <Database size={14} aria-hidden="true" />
              3 bases de datos reales · 100 filas por tabla
            </span>
            <h1 className="hero-title">
              Domina SQL paso a paso, desde{' '}
              <code className="inline-code">SELECT</code> hasta entrevistas
              técnicas
            </h1>
            <p className="hero-desc">
              Elige entre <strong>E-commerce</strong>, <strong>Streaming</strong>{' '}
              u <strong>Hospital</strong> y practica los mismos {MODULES.length}{' '}
              módulos progresivos con teoría ejecutable y {totalExerciseCount}{' '}
              ejercicios validados en tu navegador.
            </p>
            <div className="hero-actions">
              <a
                href={buildHash({
                  page: 'practica',
                  exerciseId: nextExercise.id,
                })}
                className="btn-primary btn-lg"
              >
                <PlayCircle size={17} />
                <span>
                  {completedCount === 0
                    ? `Empezar en ${activeDataset.shortName}`
                    : completedCount === totalCount
                    ? 'Repasar ejercicios'
                    : `Continuar en ${activeDataset.shortName}`}
                </span>
              </a>
              <a
                href={buildHash({ page: 'teoria', moduleId: nextModule.id })}
                className="btn-secondary btn-lg"
              >
                <BookOpen size={16} />
                <span>Ir a la teoría</span>
              </a>
            </div>
          </div>

          <div className="hero-progress-card">
            <div className="hero-progress-header">
              <span className="hero-progress-label">
                Progreso en {activeDataset.shortName}
              </span>
              <span className="hero-progress-pct">{progressPct}%</span>
            </div>
            <div
              className="progress-track lg"
              role="progressbar"
              aria-valuenow={completedCount}
              aria-valuemin={0}
              aria-valuemax={totalCount}
              aria-label={`${completedCount} de ${totalCount} ejercicios completados en ${activeDataset.shortName}`}
            >
              <div
                className="progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="hero-progress-sub">
              <strong>{completedCount}</strong> de <strong>{totalCount}</strong>{' '}
              en esta BD · Global:{' '}
              <strong>
                {totalCompletedCount} / {totalExerciseCount}
              </strong>
            </p>

            <div className="level-stats">
              {levelStats.map(({ level, done, total }) => (
                <div key={level} className="level-stat-item">
                  <span className={`diff-badge diff-${level}`}>
                    {DIFFICULTY_LABEL[level]}
                  </span>
                  <span className="level-stat-val">
                    {done} / {total}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="modules-section" aria-labelledby="modules-heading">
          <div className="section-header-row">
            <div>
              <h2 id="modules-heading" className="section-title">
                Ruta de aprendizaje · {activeDataset.name}
              </h2>
              <p className="section-subtitle">
                {activeDataset.description}
              </p>
            </div>
            <a
              href={buildHash({
                page: 'esquema',
                datasetId: activeDatasetId,
                tableName: activeDataset.defaultTable,
              })}
              className="btn-link section-schema-link"
            >
              <Database size={14} />
              <span>Explorar esquema ({activeDataset.badge})</span>
              <ArrowRight size={14} />
            </a>
          </div>

          <div className="dataset-switcher-row">
            <DatasetSwitcher
              activeDatasetId={activeDatasetId}
              datasetProgress={datasetProgress}
              onSelect={onSelectDataset}
            />
          </div>

          <div className="module-grid">
            {MODULES.map((mod) => {
              const modExercises = getExercisesForModuleAndDataset(
                mod.id,
                activeDatasetId
              );
              const prog = moduleProgress[mod.id] ?? {
                completed: 0,
                total: modExercises.length,
              };
              const modPct =
                prog.total > 0
                  ? Math.round((prog.completed / prog.total) * 100)
                  : 0;
              const isDone = prog.completed === prog.total && prog.total > 0;
              const targetEx =
                modExercises.find((ex) => !completedSet.has(ex.id)) ??
                modExercises[0];

              return (
                <article
                  key={mod.id}
                  className={`module-card ${isDone ? 'is-complete' : ''}`}
                >
                  <div className="module-card-top">
                    <span className="module-card-num">
                      Módulo {mod.number}
                    </span>
                    <div className="module-card-badges">
                      <span className={`diff-badge diff-${mod.difficulty}`}>
                        {DIFFICULTY_LABEL[mod.difficulty]}
                      </span>
                      <span
                        className={`module-count ${
                          isDone ? 'is-complete' : ''
                        }`}
                      >
                        {prog.completed}/{prog.total}
                      </span>
                    </div>
                  </div>

                  <h3 className="module-card-title">{mod.title}</h3>
                  <p className="module-card-summary">{mod.summary}</p>

                  <div className="progress-track mini" aria-hidden="true">
                    <div
                      className="progress-fill"
                      style={{ width: `${modPct}%` }}
                    />
                  </div>

                  <ul className="module-card-exercises">
                    {modExercises.map((ex) => {
                      const done = completedSet.has(ex.id);
                      return (
                        <li key={ex.id}>
                          <a
                            href={buildHash({
                              page: 'practica',
                              exerciseId: ex.id,
                            })}
                            className={`module-ex-link ${done ? 'is-done' : ''}`}
                          >
                            {done ? (
                              <CheckCircle2
                                size={14}
                                className="ex-status-icon done"
                                aria-label="Completado"
                              />
                            ) : (
                              <Circle
                                size={13}
                                className="ex-status-icon pending"
                                aria-hidden="true"
                              />
                            )}
                            <span>
                              {ex.order}. {ex.title}
                            </span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="module-card-footer">
                    <a
                      href={buildHash({ page: 'teoria', moduleId: mod.id })}
                      className="btn-secondary btn-sm"
                    >
                      <BookOpen size={14} />
                      <span>Leer teoría</span>
                    </a>
                    {targetEx && (
                      <a
                        href={buildHash({
                          page: 'practica',
                          exerciseId: targetEx.id,
                        })}
                        className="btn-primary btn-sm"
                      >
                        <Code2 size={14} />
                        <span>{isDone ? 'Repasar' : 'Practicar'}</span>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
