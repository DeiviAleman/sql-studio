import { Database } from 'lucide-react';
import { DATASETS } from '../data/datasets';
import type { DatasetId } from '../types/curriculum';

interface DatasetSwitcherProps {
  activeDatasetId: DatasetId;
  datasetProgress?: Record<DatasetId, { completed: number; total: number }>;
  onSelect: (datasetId: DatasetId) => void;
  compact?: boolean;
}

export function DatasetSwitcher({
  activeDatasetId,
  datasetProgress,
  onSelect,
  compact = false,
}: DatasetSwitcherProps) {
  return (
    <div
      className={`dataset-switcher ${compact ? 'is-compact' : ''}`}
      role="group"
      aria-label="Seleccionar base de datos de práctica"
    >
      {!compact && (
        <span className="dataset-switcher-label">
          <Database size={13} aria-hidden="true" />
          BD:
        </span>
      )}
      <div className="dataset-switcher-pills">
        {DATASETS.map((ds) => {
          const active = ds.id === activeDatasetId;
          const prog = datasetProgress?.[ds.id];
          return (
            <button
              key={ds.id}
              type="button"
              className={`dataset-pill ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              onClick={() => onSelect(ds.id)}
              title={ds.description}
            >
              <span className="dataset-pill-name">{ds.shortName}</span>
              {prog && !compact && (
                <span className="dataset-pill-count">
                  {prog.completed}/{prog.total}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
