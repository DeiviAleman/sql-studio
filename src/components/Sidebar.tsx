import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, Circle, X } from 'lucide-react';
import { MODULES, getExercisesForModuleAndDataset } from '../data/curriculum';
import { getDatasetById } from '../data/datasets';
import type { DatasetId, Difficulty } from '../types/curriculum';

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  basico: 'Básico',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
};

interface SidebarProps {
  open: boolean;
  datasetId: DatasetId;
  currentExerciseId: string;
  completedSet: Set<string>;
  moduleProgress: Record<string, { completed: number; total: number }>;
  onSelectExercise: (exerciseId: string) => void;
  onClose: () => void;
}

export function Sidebar({
  open,
  datasetId,
  currentExerciseId,
  completedSet,
  moduleProgress,
  onSelectExercise,
  onClose,
}: SidebarProps) {
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(MODULES.map((m) => [m.id, true]))
  );

  const dataset = getDatasetById(datasetId);

  const toggleModule = (moduleId: string) => {
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  if (!open) {
    return null;
  }

  return (
    <>
      <div
        className="sidebar-backdrop"
        aria-hidden="true"
        onClick={onClose}
      />
      <aside className="app-sidebar" aria-label="Currículo de módulos SQL">
        <div className="sidebar-header">
          <span className="sidebar-title">BD: {dataset.shortName}</span>
          <button
            type="button"
            className="icon-btn sidebar-close-btn"
            onClick={onClose}
            aria-label="Cerrar menú de módulos"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="sidebar-scroll">
          {MODULES.map((mod) => {
            const exercises = getExercisesForModuleAndDataset(mod.id, datasetId);
            const isExpanded = expandedModules[mod.id] ?? true;
            const prog = moduleProgress[mod.id] ?? {
              completed: 0,
              total: exercises.length,
            };
            const isDone = prog.completed === prog.total && prog.total > 0;

            return (
              <section key={mod.id} className="module-group">
                <button
                  type="button"
                  className="module-toggle"
                  onClick={() => toggleModule(mod.id)}
                  aria-expanded={isExpanded}
                >
                  <span className="module-toggle-left">
                    {isExpanded ? (
                      <ChevronDown size={15} className="module-chevron" />
                    ) : (
                      <ChevronRight size={15} className="module-chevron" />
                    )}
                    <span className="module-name">
                      <span className="module-num">{mod.number}.</span>{' '}
                      {mod.shortTitle}
                    </span>
                  </span>
                  <span
                    className={`module-count ${isDone ? 'is-complete' : ''}`}
                    title={`${prog.completed} de ${prog.total} resueltos`}
                  >
                    {prog.completed}/{prog.total}
                  </span>
                </button>

                <div className="module-badge-row">
                  <span className={`diff-badge diff-${mod.difficulty}`}>
                    {DIFFICULTY_LABEL[mod.difficulty]}
                  </span>
                </div>

                {isExpanded && (
                  <ul className="exercise-list">
                    {exercises.map((ex) => {
                      const active = ex.id === currentExerciseId;
                      const done = completedSet.has(ex.id);
                      return (
                        <li key={ex.id}>
                          <button
                            type="button"
                            className={`exercise-nav-item ${
                              active ? 'is-active' : ''
                            } ${done ? 'is-done' : ''}`}
                            aria-current={active ? 'page' : undefined}
                            onClick={() => {
                              onSelectExercise(ex.id);
                              if (
                                typeof window !== 'undefined' &&
                                window.innerWidth < 1024
                              ) {
                                onClose();
                              }
                            }}
                          >
                            {done ? (
                              <CheckCircle2
                                size={15}
                                className="ex-status-icon done"
                                aria-label="Completado"
                              />
                            ) : (
                              <Circle
                                size={14}
                                className="ex-status-icon pending"
                                aria-hidden="true"
                              />
                            )}
                            <span className="ex-nav-title">
                              <span className="ex-nav-num">{ex.order}.</span>{' '}
                              {ex.title}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
