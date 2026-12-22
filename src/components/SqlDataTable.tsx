import { useId } from 'react';
import { Info } from 'lucide-react';
import type { QueryResult, SqlCell } from '../types/curriculum';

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

interface SqlDataTableProps {
  result: QueryResult;
  caption: string;
  maxHeight?: string;
}

export function SqlDataTable({
  result,
  caption,
  maxHeight,
}: SqlDataTableProps) {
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
      style={maxHeight ? { maxBlockSize: maxHeight } : undefined}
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
