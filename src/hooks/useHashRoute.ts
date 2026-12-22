import { useCallback, useEffect, useState } from 'react';
import {
  ALL_EXERCISES,
  MODULES,
  getExerciseById,
  getModuleForExercise,
} from '../data/curriculum';
import {
  DEFAULT_DATASET_ID,
  getDatasetById,
  isValidDatasetId,
} from '../data/datasets';
import type { DatasetId } from '../types/curriculum';

export type AppRoute =
  | { page: 'ruta' }
  | { page: 'teoria'; moduleId: string }
  | { page: 'practica'; exerciseId: string }
  | { page: 'esquema'; datasetId: DatasetId; tableName: string };

const VALID_MODULE_IDS = new Set(MODULES.map((m) => m.id));
const VALID_EXERCISE_IDS = new Set(ALL_EXERCISES.map((ex) => ex.id));

function getFallbackModuleId(fallbackExerciseId: string): string {
  return getModuleForExercise(fallbackExerciseId)?.id ?? MODULES[0].id;
}

export function parseHash(
  hash: string,
  fallbackExerciseId: string,
  fallbackDatasetId: DatasetId = DEFAULT_DATASET_ID
): AppRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned || cleaned === 'ruta') {
    return { page: 'ruta' };
  }

  const parts = cleaned.split('/').map((part) => {
    try {
      return decodeURIComponent(part);
    } catch {
      return part;
    }
  });
  const [section, param1, param2] = parts;

  if (section === 'teoria') {
    const moduleId =
      param1 && VALID_MODULE_IDS.has(param1)
        ? param1
        : getFallbackModuleId(fallbackExerciseId);
    return { page: 'teoria', moduleId };
  }

  if (section === 'practica') {
    const safeFallback = VALID_EXERCISE_IDS.has(fallbackExerciseId)
      ? fallbackExerciseId
      : ALL_EXERCISES[0].id;
    const exerciseId =
      param1 && VALID_EXERCISE_IDS.has(param1) ? param1 : safeFallback;
    return { page: 'practica', exerciseId };
  }

  if (section === 'esquema') {
    const safeDatasetId = isValidDatasetId(fallbackDatasetId)
      ? fallbackDatasetId
      : DEFAULT_DATASET_ID;

    // New format: #/esquema/:datasetId/:tableName
    if (isValidDatasetId(param1)) {
      const ds = getDatasetById(param1);
      const tableName =
        param2 && ds.allowedTableNames.has(param2) ? param2 : ds.defaultTable;
      return { page: 'esquema', datasetId: param1, tableName };
    }

    // Backwards-compatible legacy format: #/esquema/:tableName
    const ds = getDatasetById(safeDatasetId);
    if (param1 && ds.allowedTableNames.has(param1)) {
      return { page: 'esquema', datasetId: safeDatasetId, tableName: param1 };
    }
    return {
      page: 'esquema',
      datasetId: safeDatasetId,
      tableName: ds.defaultTable,
    };
  }

  return { page: 'ruta' };
}

export function buildHash(route: AppRoute): string {
  switch (route.page) {
    case 'ruta':
      return '#/ruta';
    case 'teoria':
      return `#/teoria/${encodeURIComponent(route.moduleId)}`;
    case 'practica':
      return `#/practica/${encodeURIComponent(route.exerciseId)}`;
    case 'esquema':
      return `#/esquema/${encodeURIComponent(route.datasetId)}/${encodeURIComponent(route.tableName)}`;
  }
}

function getDocumentTitle(route: AppRoute): string {
  switch (route.page) {
    case 'ruta':
      return 'SQL Studio — Ruta de aprendizaje';
    case 'teoria': {
      const mod = MODULES.find((m) => m.id === route.moduleId);
      return mod
        ? `Teoría: ${mod.shortTitle} — SQL Studio`
        : 'Teoría — SQL Studio';
    }
    case 'practica': {
      const ex = getExerciseById(route.exerciseId);
      return ex
        ? `${ex.order}. ${ex.title} — SQL Studio`
        : 'Práctica — SQL Studio';
    }
    case 'esquema': {
      const ds = getDatasetById(route.datasetId);
      return `Esquema (${ds.shortName}): ${route.tableName} — SQL Studio`;
    }
  }
}

export function useHashRoute(
  fallbackExerciseId: string,
  fallbackDatasetId: DatasetId
) {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined'
      ? parseHash(window.location.hash, fallbackExerciseId, fallbackDatasetId)
      : { page: 'ruta' }
  );

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(
        parseHash(window.location.hash, fallbackExerciseId, fallbackDatasetId)
      );
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [fallbackExerciseId, fallbackDatasetId]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = getDocumentTitle(route);
    }
  }, [route]);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const targetHash = buildHash(nextRoute);
    if (typeof window !== 'undefined' && window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(nextRoute);
    }
  }, []);

  return { route, navigate };
}
