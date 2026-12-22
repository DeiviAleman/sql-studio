import { useEffect, useRef } from 'react';
import {
  BookOpen,
  Code2,
  Database,
  Map,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { getDatasetById } from '../data/datasets';
import { buildHash, type AppRoute } from '../hooks/useHashRoute';
import type { DatasetId } from '../types/curriculum';

interface HeaderProps {
  route: AppRoute;
  activeDatasetId: DatasetId;
  activeModuleId: string;
  currentExerciseId: string;
  completedCount: number;
  totalCount: number;
  totalCompletedCount: number;
  totalExerciseCount: number;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onResetAllProgress: () => void;
}

export function Header({
  route,
  activeDatasetId,
  activeModuleId,
  currentExerciseId,
  completedCount,
  totalCount,
  totalCompletedCount,
  totalExerciseCount,
  theme,
  onToggleTheme,
  onResetAllProgress,
}: HeaderProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dataset = getDatasetById(activeDatasetId);
  const progressPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      const action = dialog.returnValue;
      dialog.returnValue = '';
      if (action === 'confirm') {
        onResetAllProgress();
      }
    };

    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onResetAllProgress]);

  const openResetDialog = () => {
    dialogRef.current?.showModal();
  };

  const navItems: {
    page: AppRoute['page'];
    label: string;
    href: string;
    icon: typeof Map;
  }[] = [
    {
      page: 'ruta',
      label: 'Ruta',
      href: buildHash({ page: 'ruta' }),
      icon: Map,
    },
    {
      page: 'teoria',
      label: 'Teoría',
      href: buildHash({ page: 'teoria', moduleId: activeModuleId }),
      icon: BookOpen,
    },
    {
      page: 'practica',
      label: 'Práctica',
      href: buildHash({ page: 'practica', exerciseId: currentExerciseId }),
      icon: Code2,
    },
    {
      page: 'esquema',
      label: 'Esquema BD',
      href: buildHash({
        page: 'esquema',
        datasetId: route.page === 'esquema' ? route.datasetId : activeDatasetId,
        tableName:
          route.page === 'esquema' ? route.tableName : dataset.defaultTable,
      }),
      icon: Database,
    },
  ];

  return (
    <>
      <header className="app-header">
        <div className="header-brand-group">
          <a href={buildHash({ page: 'ruta' })} className="brand">
            <span className="brand-icon" aria-hidden="true">
              <Database size={18} />
            </span>
            <div className="brand-text">
              <span className="brand-name">SQL Studio</span>
              <span className="brand-tag">SQLite interactivo</span>
            </div>
          </a>
        </div>

        <nav className="main-nav" aria-label="Secciones principales">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = route.page === item.page;
            return (
              <a
                key={item.page}
                href={item.href}
                className={`main-nav-link ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="header-right">
          <div
            className="header-progress-chip"
            aria-label={`${completedCount} de ${totalCount} ejercicios completados en ${dataset.shortName}`}
            title={`${dataset.shortName}: ${completedCount}/${totalCount} (${progressPct}%) · Global: ${totalCompletedCount}/${totalExerciseCount}`}
          >
            <span className="header-progress-text">
              {completedCount}/{totalCount}
            </span>
            <div
              className="progress-track compact"
              role="progressbar"
              aria-valuenow={completedCount}
              aria-valuemin={0}
              aria-valuemax={totalCount}
            >
              <div
                className="progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
            }
            title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            type="button"
            className="btn-ghost-danger"
            onClick={openResetDialog}
            title="Reiniciar todo el progreso y borradores"
          >
            <RotateCcw size={15} />
            <span className="btn-label-desktop">Reiniciar</span>
          </button>
        </div>
      </header>

      <dialog
        ref={dialogRef}
        className="confirm-dialog"
        aria-labelledby="reset-dialog-title"
      >
        <h1 id="reset-dialog-title" className="dialog-title">
          ¿Reiniciar todo el progreso?
        </h1>
        <p className="dialog-body">
          Se borrarán los {totalCompletedCount} ejercicios completados (en las 3
          bases de datos) y todos los borradores de código guardados en este
          navegador. Esta acción no se puede deshacer.
        </p>
        <form method="dialog" className="dialog-actions">
          <button
            type="submit"
            value="cancel"
            className="btn-secondary"
            autoFocus
          >
            Cancelar
          </button>
          <button type="submit" value="confirm" className="btn-danger">
            Sí, reiniciar todo
          </button>
        </form>
      </dialog>
    </>
  );
}
