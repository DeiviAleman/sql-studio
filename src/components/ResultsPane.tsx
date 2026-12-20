import { useEffect, useId, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  Rows3,
  Table2,
} from 'lucide-react';
import type {
  QueryResult,
  SqlCell,
  ValidationResult,
} from '../types/curriculum';

interface ResultsPaneProps {
  queryResult: QueryResult | null;
  validation: ValidationResult | null;
  error: string | null;
  statusLabel: string | null;
  hasNextExercise: boolean;
  onNextExercise: () => void;
}

function renderCellValue(cell: SqlCell): { text: string; className: string } {
  if (cell === null || cell === undefined) {
    return { text: 'NULL', className: 'cell-null' };
  }
  if (typeof cell === 'number') {
    return { text: String(cell), className: 'cell-number' };
  }
  if (cell instanceof Uint8Array) {
    return { text: `[BLOB ${cell.byteLength}B]`, className: 'cell-blob' };
  }
  return { text: String(cell), className: '' };
}

function DataTable({
  result,
  caption,
}: {
  result: QueryResult;
  caption: string;
}) {
  const captionId = useId();

  if (result.columns.length === 0) {
    return (
      <div className="empty-state">
        <Info size={20} />
        <p>
          Sentencia ejecutada correctamente.
          {typeof result.rowsModified === 'number' && (
            <>
              {' '}
              Filas afectadas: <strong>{result.rowsModified}</strong>.
            </>
          )}
        </p>
      </div>
    );
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby={captionId}
      className="table-wrapper"
    >
      <table className="sql-table">
        <caption id={captionId} className="sr-only">
          {caption}
        </caption>
        <thead>
          <tr>
            {result.columns.map((col, idx) => (
              <th key={`${col}-${idx}`} scope="col">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rows.length === 0 ? (
            <tr>
              <td
                colSpan={result.columns.length}
                className="empty-table-row"
              >
                0 filas devueltas.
              </td>
            </tr>
          ) : (
            result.rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) => {
                  const formatted = renderCellValue(cell);
                  return (
                    <td key={cIdx} className={formatted.className}>
                      {formatted.className === 'cell-null' ? (
                        <span className="null-pill">NULL</span>
                      ) : (
                        formatted.text
                      )}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function ResultsPane({
  queryResult,
  validation,
  error,
  statusLabel,
  hasNextExercise,
  onNextExercise,
}: ResultsPaneProps) {
  const [resultTab, setResultTab] = useState<'user' | 'expected'>('user');

  useEffect(() => {
    setResultTab('user');
  }, [validation, queryResult, error]);

  const showExpectedTab = Boolean(
    validation && !validation.passed && validation.expectedResult
  );
  const displayedResult =
    resultTab === 'expected' && validation?.expectedResult
      ? validation.expectedResult
      : validation?.userResult ?? queryResult;

  return (
    <section className="results-pane" aria-label="Resultados y validación SQL">
      <div className="results-header">
        <div className="results-tabs" role="tablist" aria-label="Vistas de resultado">
          <button
            type="button"
            role="tab"
            aria-selected={resultTab === 'user'}
            className={`results-tab ${resultTab === 'user' ? 'is-active' : ''}`}
            onClick={() => setResultTab('user')}
          >
            <Table2 size={14} />
            <span>{statusLabel ?? 'Tu resultado'}</span>
          </button>
          {showExpectedTab && (
            <button
              type="button"
              role="tab"
              aria-selected={resultTab === 'expected'}
              className={`results-tab ${
                resultTab === 'expected' ? 'is-active' : ''
              }`}
              onClick={() => setResultTab('expected')}
            >
              <CheckCircle2 size={14} />
              <span>Resultado esperado</span>
            </button>
          )}
        </div>

        {displayedResult && (
          <div className="results-metrics">
            <span className="metric-pill">
              <Rows3 size={13} />
              {displayedResult.columns.length === 0
                ? `${displayedResult.rowsModified ?? 0} afectadas`
                : `${displayedResult.rows.length} ${
                    displayedResult.rows.length === 1 ? 'fila' : 'filas'
                  }`}
            </span>
            {displayedResult.executionMs > 0 && resultTab === 'user' && (
              <span className="metric-pill">
                <Clock size={13} />
                {displayedResult.executionMs} ms
              </span>
            )}
          </div>
        )}
      </div>

      {validation && (
        <div
          className={`validation-banner ${
            validation.passed ? 'is-pass' : 'is-fail'
          }`}
          role="status"
          aria-live="polite"
        >
          <div className="validation-banner-text">
            {validation.passed ? (
              <CheckCircle2 size={18} className="banner-icon" />
            ) : (
              <AlertCircle size={18} className="banner-icon" />
            )}
            <span>{validation.message}</span>
          </div>
          {validation.passed && hasNextExercise && (
            <button
              type="button"
              className="btn-next-ex"
              onClick={onNextExercise}
            >
              Siguiente ejercicio
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      )}

      <div className="results-body">
        {error ? (
          <div className="sql-error-box" role="alert">
            <AlertCircle size={18} />
            <div>
              <div className="sql-error-title">Error en SQLite</div>
              <pre className="sql-error-detail">{error}</pre>
            </div>
          </div>
        ) : displayedResult ? (
          <DataTable
            result={displayedResult}
            caption={
              resultTab === 'expected'
                ? 'Tabla de resultado esperado del ejercicio'
                : statusLabel ?? 'Tabla de resultados de tu consulta SQL'
            }
          />
        ) : (
          <div className="empty-state">
            <Table2 size={24} className="empty-icon" />
            <p>
              Escribe tu consulta SQL arriba y pulsa <strong>Ejecutar</strong>{' '}
              para explorar los datos o <strong>Comprobar</strong> para validar
              tu solución.
            </p>
            <p className="empty-shortcuts">
              Atajos: <kbd>Ctrl</kbd> + <kbd>Enter</kbd> ejecutar ·{' '}
              <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Enter</kbd> comprobar
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
