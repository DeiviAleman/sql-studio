import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  Database,
  KeyRound,
  Link2,
  Rows3,
  Table2,
} from 'lucide-react';
import { DatasetSwitcher } from '../components/DatasetSwitcher';
import { SqlDataTable } from '../components/SqlDataTable';
import { getDatasetById } from '../data/datasets';
import { previewTable, runQuery } from '../engine/sqlEngine';
import { buildHash } from '../hooks/useHashRoute';
import type { DatasetId, QueryResult } from '../types/curriculum';

interface SchemaPageProps {
  datasetId: DatasetId;
  selectedTable: string;
  datasetProgress: Record<DatasetId, { completed: number; total: number }>;
  onSelectDataset: (datasetId: DatasetId) => void;
}

export function SchemaPage({
  datasetId,
  selectedTable,
  datasetProgress,
  onSelectDataset,
}: SchemaPageProps) {
  const dataset = getDatasetById(datasetId);
  const activeMeta =
    dataset.schemaMeta.find((t) => t.name === selectedTable) ??
    dataset.schemaMeta[0];

  const [rowCounts, setRowCounts] = useState<Record<string, number>>({});
  const [preview, setPreview] = useState<QueryResult | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setRowCounts({});
    (async () => {
      const counts: Record<string, number> = {};
      for (const table of dataset.schemaMeta) {
        try {
          const res = await runQuery(
            `SELECT COUNT(*) AS total FROM "${table.name}";`,
            dataset.id
          );
          counts[table.name] = Number(res.rows[0]?.[0] ?? 0);
        } catch {
          // Ignore individual count failure
        }
      }
      if (!cancelled) {
        setRowCounts(counts);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dataset.id, dataset.schemaMeta]);

  useEffect(() => {
    let cancelled = false;
    setLoadingPreview(true);
    setError(null);
    (async () => {
      try {
        const res = await previewTable(activeMeta.name, 100, dataset.id);
        if (!cancelled) {
          setPreview(res);
        }
      } catch (err) {
        if (!cancelled) {
          setPreview(null);
          setError(err instanceof Error ? err.message : String(err));
        }
      } finally {
        if (!cancelled) {
          setLoadingPreview(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeMeta.name, dataset.id]);

  return (
    <div className="page-scroll">
      <div className="page-container schema-page-container">
        <header className="schema-hero">
          <div className="schema-hero-top">
            <div>
              <span className="hero-eyebrow">
                <Database size={14} aria-hidden="true" />
                Modelo relacional · {dataset.name}
              </span>
              <h1 className="theory-page-title">Esquema de la Base de Datos</h1>
              <p className="theory-page-lead">
                {dataset.description} Selecciona cualquier tabla para
                inspeccionar sus columnas y sus 100 registros.
              </p>
            </div>
            <DatasetSwitcher
              activeDatasetId={dataset.id}
              datasetProgress={datasetProgress}
              onSelect={onSelectDataset}
            />
          </div>
          <div className="rel-strip" aria-label="Relaciones entre tablas">
            {dataset.relationships.map((rel, idx) => (
              <span key={idx} className="rel-pill">
                <code>{rel.from}</code>
                <ArrowRight size={11} aria-hidden="true" />
                <code>{rel.to}</code>
                <span className="rel-label">{rel.label}</span>
              </span>
            ))}
          </div>
        </header>

        <div className="schema-grid">
          <div className="schema-cards-col" aria-label="Lista de tablas">
            {dataset.schemaMeta.map((table) => {
              const isSelected = table.name === activeMeta.name;
              const count = rowCounts[table.name];
              return (
                <a
                  key={table.name}
                  href={buildHash({
                    page: 'esquema',
                    datasetId: dataset.id,
                    tableName: table.name,
                  })}
                  className={`schema-explorer-card ${
                    isSelected ? 'is-selected' : ''
                  }`}
                  aria-current={isSelected ? 'true' : undefined}
                >
                  <div className="schema-card-header">
                    <span className="schema-toggle">
                      <Table2 size={15} className="schema-table-icon" />
                      <span className="schema-table-name">{table.name}</span>
                    </span>
                    {count !== undefined && (
                      <span className="metric-pill">
                        {count} {count === 1 ? 'fila' : 'filas'}
                      </span>
                    )}
                  </div>
                  <p className="schema-table-desc">{table.description}</p>
                  <ul className="schema-columns">
                    {table.columns.map((col) => (
                      <li key={col.name} className="schema-col-row">
                        <span className="col-name-wrap">
                          <span className="col-name">{col.name}</span>
                          {col.pk && (
                            <span className="col-key pk" title="Llave primaria">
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
                </a>
              );
            })}
          </div>

          <section
            className="schema-preview-card"
            aria-label={`Vista previa de datos de ${activeMeta.name}`}
          >
            <div className="schema-preview-header">
              <div>
                <h2 className="schema-preview-title">
                  <Table2 size={17} className="schema-table-icon" />
                  <span>{activeMeta.name}</span>
                </h2>
                <p className="schema-preview-desc">{activeMeta.description}</p>
              </div>
              {preview && (
                <div className="results-metrics">
                  <span className="metric-pill">
                    <Rows3 size={13} />
                    {preview.rows.length}{' '}
                    {preview.rows.length === 1 ? 'fila' : 'filas'}
                  </span>
                  <span className="metric-pill">
                    <Clock size={13} />
                    {preview.executionMs} ms
                  </span>
                </div>
              )}
            </div>

            <div className="schema-sql-snippet">
              <code>SELECT * FROM {activeMeta.name} LIMIT 100;</code>
            </div>

            <div className="schema-preview-body">
              {error ? (
                <div className="sql-error-box" role="alert">
                  <AlertCircle size={18} />
                  <pre className="sql-error-detail">{error}</pre>
                </div>
              ) : loadingPreview && !preview ? (
                <div className="empty-state">
                  <p>Cargando filas de {activeMeta.name}...</p>
                </div>
              ) : preview ? (
                <SqlDataTable
                  result={preview}
                  caption={`Datos de la tabla ${activeMeta.name} (${dataset.shortName})`}
                  maxHeight="620px"
                />
              ) : null}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
