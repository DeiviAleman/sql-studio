import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Code2,
  Database,
  PlayCircle,
} from 'lucide-react';
import { ALL_EXERCISES, CURRICULUM, getModuleForExercise } from '../data/curriculum';
import { buildHash } from '../hooks/useHashRoute';
import type { Difficulty } from '../types/curriculum';

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  basico: 'Básico',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
};

interface HomePageProps {
  completedSet: Set<string>;
  completedCount: number;
  totalCount: number;
  moduleProgress: Record<string, { completed: number; total: number }>;
  currentExerciseId: string;
}

export function HomePage({
  completedSet,
  completedCount,
  totalCount,
  moduleProgress,
  currentExerciseId,
}: HomePageProps) {
  const progressPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const nextExercise =
    ALL_EXERCISES.find((ex) => !completedSet.has(ex.id)) ??
    ALL_EXERCISES.find((ex) => ex.id === currentExerciseId) ??
    ALL_EXERCISES[0];

  const nextModule = getModuleForExercise(nextExercise.id) ?? CURRICULUM[0];

  const levelStats = (['basico', 'intermedio', 'avanzado'] as Difficulty[]).map(
    (level) => {
      const items = ALL_EXERCISES.filter((ex) => ex.difficulty === level);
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
              SQLite real en tu navegador · 100% gratis
            </span>
            <h1 className="hero-title">
              Domina SQL paso a paso, desde <code className="inline-code">SELECT</code> hasta funciones de ventana
            </h1>
            <p className="hero-desc">
              Aprende teoría clara en español, explora una base de datos real de
              e-commerce y resuelve {totalCount} retos interactivos con validación
              automática e inmediata.
            </p>
            <div className="hero-actions">
              <a
                href={buildHash({ page: 'practica', exerciseId: nextExercise.id })}
                className="btn-primary btn-lg"
              >
                <PlayCircle size={17} />
                <span>
                  {completedCount === 0
                    ? 'Empezar ahora'
                    : completedCount === totalCount
                    ? 'Repasar ejercicios'
                    : 'Continuar práctica'}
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
              <span className="hero-progress-label">Tu progreso global</span>
              <span className="hero-progress-pct">{progressPct}%</span>
            </div>
            <div
              className="progress-track lg"
              role="progressbar"
              aria-valuenow={completedCount}
              aria-valuemin={0}
              aria-valuemax={totalCount}
              aria-label={`${completedCount} de ${totalCount} ejercicios completados`}
            >
              <div
                className="progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="hero-progress-sub">
              <strong>{completedCount}</strong> de <strong>{totalCount}</strong>{' '}
              ejercicios completados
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
                Ruta de aprendizaje
              </h2>
              <p className="section-subtitle">
                {CURRICULUM.length} módulos progresivos con teoría ejecutable y ejercicios
                prácticos. Puedes entrar en cualquier orden.
              </p>
            </div>
            <a
              href={buildHash({ page: 'esquema', tableName: 'productos' })}
              className="btn-link section-schema-link"
            >
              <Database size={14} />
              <span>Explorar esquema BD</span>
              <ArrowRight size={14} />
            </a>
          </div>

          <div className="module-grid">
            {CURRICULUM.map((mod) => {
              const prog = moduleProgress[mod.id] ?? {
                completed: 0,
                total: mod.exercises.length,
              };
              const modPct =
                prog.total > 0
                  ? Math.round((prog.completed / prog.total) * 100)
                  : 0;
              const isDone = prog.completed === prog.total && prog.total > 0;
              const targetEx =
                mod.exercises.find((ex) => !completedSet.has(ex.id)) ??
                mod.exercises[0];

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
                    {mod.exercises.map((ex) => {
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
