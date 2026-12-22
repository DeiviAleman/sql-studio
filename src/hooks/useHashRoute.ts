import { useCallback, useEffect, useState } from 'react';
import {
  ALL_EXERCISES,
  CURRICULUM,
  getExerciseById,
  getModuleForExercise,
} from '../data/curriculum';
import { ALLOWED_TABLE_NAMES } from '../data/database';

export type AppRoute =
  | { page: 'ruta' }
  | { page: 'teoria'; moduleId: string }
  | { page: 'practica'; exerciseId: string }
  | { page: 'esquema'; tableName: string };

const VALID_MODULE_IDS = new Set(CURRICULUM.map((m) => m.id));
const VALID_EXERCISE_IDS = new Set(ALL_EXERCISES.map((ex) => ex.id));
const DEFAULT_TABLE_NAME = 'productos';

function getFallbackModuleId(fallbackExerciseId: string): string {
  return (
    getModuleForExercise(fallbackExerciseId)?.id ?? CURRICULUM[0].id
  );
}

export function parseHash(hash: string, fallbackExerciseId: string): AppRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned || cleaned === 'ruta') {
    return { page: 'ruta' };
  }

  const [section, param] = cleaned.split('/').map((part) => {
    try {
      return decodeURIComponent(part);
    } catch {
      return part;
    }
  });

  if (section === 'teoria') {
    const moduleId =
      param && VALID_MODULE_IDS.has(param)
        ? param
        : getFallbackModuleId(fallbackExerciseId);
    return { page: 'teoria', moduleId };
  }

  if (section === 'practica') {
    const safeFallback = VALID_EXERCISE_IDS.has(fallbackExerciseId)
      ? fallbackExerciseId
      : ALL_EXERCISES[0].id;
    const exerciseId =
      param && VALID_EXERCISE_IDS.has(param) ? param : safeFallback;
    return { page: 'practica', exerciseId };
  }

  if (section === 'esquema') {
    const tableName =
      param && ALLOWED_TABLE_NAMES.has(param) ? param : DEFAULT_TABLE_NAME;
    return { page: 'esquema', tableName };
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
      return `#/esquema/${encodeURIComponent(route.tableName)}`;
  }
}

function getDocumentTitle(route: AppRoute): string {
  switch (route.page) {
    case 'ruta':
      return 'SQL Studio — Ruta de aprendizaje';
    case 'teoria': {
      const mod = CURRICULUM.find((m) => m.id === route.moduleId);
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
    case 'esquema':
      return `Esquema: ${route.tableName} — SQL Studio`;
  }
}

export function useHashRoute(fallbackExerciseId: string) {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined'
      ? parseHash(window.location.hash, fallbackExerciseId)
      : { page: 'ruta' }
  );

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHash(window.location.hash, fallbackExerciseId));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [fallbackExerciseId]);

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
