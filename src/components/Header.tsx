import { useEffect, useRef } from 'react';
import {
  Database,
  Moon,
  PanelLeft,
  RotateCcw,
  Sun,
} from 'lucide-react';

interface HeaderProps {
  completedCount: number;
  totalCount: number;
  theme: 'dark' | 'light';
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onToggleTheme: () => void;
  onResetAllProgress: () => void;
}

export function Header({
  completedCount,
  totalCount,
  theme,
  sidebarOpen,
  onToggleSidebar,
  onToggleTheme,
  onResetAllProgress,
}: HeaderProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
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

  return (
    <>
      <header className="app-header">
        <div className="header-left">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleSidebar}
            aria-label={
              sidebarOpen ? 'Ocultar lista de módulos' : 'Mostrar lista de módulos'
            }
            aria-expanded={sidebarOpen}
            title={sidebarOpen ? 'Ocultar módulos' : 'Mostrar módulos'}
          >
            <PanelLeft size={18} />
          </button>

          <div className="brand">
            <span className="brand-icon" aria-hidden="true">
              <Database size={18} />
            </span>
            <div className="brand-text">
              <span className="brand-name">SQL Studio</span>
              <span className="brand-tag">SQLite interactivo</span>
            </div>
          </div>
        </div>

        <div className="header-center" aria-label="Progreso total del curso">
          <div className="progress-meta">
            <span className="progress-label">Progreso</span>
            <span className="progress-count">
              {completedCount} / {totalCount} ({progressPct}%)
            </span>
          </div>
          <div
            className="progress-track"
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
        </div>

        <div className="header-right">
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
          Se borrarán los {completedCount} ejercicios completados y todos los
          borradores de código guardados en este navegador. Esta acción no se
          puede deshacer.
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
