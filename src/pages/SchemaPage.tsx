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
import { SqlDataTable } from '../components/SqlDataTable';
import { DATABASE_SCHEMA_META } from '../data/database';
import { previewTable, runQuery } from '../engine/sqlEngine';
import { buildHash } from '../hooks/useHashRoute';
import type { QueryResult } from '../types/curriculum';

const RELATIONSHIPS = [
  { from: 'productos', to: 'categorias', label: 'categoria_id → id' },
  { from: 'pedidos', to: 'clientes', label: 'cliente_id → id' },
  { from: 'detalle_pedidos', to: 'pedidos', label: 'pedido_id → id' },
  { from: 'detalle_pedidos', to: 'productos', label: 'producto_id → id' },
  { from: 'resenas', to: 'productos', label: 'producto_id → id' },
  { from: 'empleados', to: 'empleados', label: 'jefe_id → id (Self)' },
];

interface SchemaPageProps {
  selectedTable: string;
}

export function SchemaPage({ selectedTable }: SchemaPageProps) {
  const activeMeta =
    DATABASE_SCHEMA_META.find((t) => t.name === selectedTable) ??
    DATABASE_SCHEMA_META[1];

  const [rowCounts, setRowCounts] = useState<Record<string, number>>({});
  const [preview, setPreview] = useState<QueryResult | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const counts: Record<string, number> = {};
      for (const table of DATABASE_SCHEMA_META) {
        try {
          const res = await runQuery(
            `SELECT COUNT(*) AS total FROM "${table.name}";`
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
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoadingPreview(true);
    setError(null);
    (async () => {
      try {
        const res = await previewTable(activeMeta.name, 50);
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
  }, [activeMeta.name]);

  return (
    <div className="page-scroll">
      <div className="page-container schema-page-container">
        <header className="schema-hero">
          <div>
            <span className="hero-eyebrow">
              <Database size={14} aria-hidden="true" />
              Modelo relacional · SQLite
            </span>
            <h1 className="theory-page-title">Esquema de la Base de Datos</h1>
            <p className="theory-page-lead">
              Base de datos unificada de E-commerce y Empresa con{' '}
              <strong>{DATABASE_SCHEMA_META.length} tablas</strong> conectadas
              mediante llaves primarias y foráneas. Selecciona cualquier tabla
              para inspeccionar sus columnas y datos reales.
            </p>
          </div>
          <div className="rel-strip" aria-label="Relaciones entre tablas">
            {RELATIONSHIPS.map((rel, idx) => (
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
            {DATABASE_SCHEMA_META.map((table) => {
              const isSelected = table.name === activeMeta.name;
              const count = rowCounts[table.name];
              return (
                <a
                  key={table.name}
                  href={buildHash({ page: 'esquema', tableName: table.name })}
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
              <code>SELECT * FROM {activeMeta.name} LIMIT 50;</code>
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
                  caption={`Datos de la tabla ${activeMeta.name}`}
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
