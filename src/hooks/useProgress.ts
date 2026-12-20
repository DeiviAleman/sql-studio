import { useCallback, useEffect, useMemo, useState } from 'react';
import { ALL_EXERCISES, CURRICULUM } from '../data/curriculum';
import type { ProgressState } from '../types/curriculum';

const STORAGE_KEY = 'sql-studio-progress-v1';
const DEFAULT_EXERCISE_ID = ALL_EXERCISES[0].id;

function createInitialState(): ProgressState {
  return {
    completedIds: [],
    drafts: {},
    currentExerciseId: DEFAULT_EXERCISE_ID,
    theme: 'dark',
  };
}

function loadState(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const validIds = new Set(ALL_EXERCISES.map((ex) => ex.id));
    const completedIds = Array.isArray(parsed.completedIds)
      ? parsed.completedIds.filter((id): id is string => validIds.has(id))
      : [];
    const drafts =
      parsed.drafts && typeof parsed.drafts === 'object' ? parsed.drafts : {};
    const currentExerciseId =
      typeof parsed.currentExerciseId === 'string' &&
      validIds.has(parsed.currentExerciseId)
        ? parsed.currentExerciseId
        : DEFAULT_EXERCISE_ID;
    const theme =
      parsed.theme === 'light' || parsed.theme === 'dark'
        ? parsed.theme
        : 'dark';
    return {
      completedIds,
      drafts,
      currentExerciseId,
      theme,
    };
  } catch {
    return createInitialState();
  }
}

function applyThemeToDocument(theme: 'dark' | 'light'): void {
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', theme);
  }
}

export function useProgress() {
  const [state, setState] = useState<ProgressState>(loadState);

  useEffect(() => {
    applyThemeToDocument(state.theme);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar si localStorage no está disponible (modo privado / cuota llena)
    }
  }, [state]);

  // Sync theme changes across tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const next = JSON.parse(e.newValue) as Partial<ProgressState>;
        if (next.theme === 'light' || next.theme === 'dark') {
          setState((prev) =>
            prev.theme === next.theme ? prev : { ...prev, theme: next.theme! }
          );
        }
      } catch {
        // Ignore malformed storage payload
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const completedSet = useMemo(
    () => new Set(state.completedIds),
    [state.completedIds]
  );

  const moduleProgress = useMemo(() => {
    const map: Record<string, { completed: number; total: number }> = {};
    for (const mod of CURRICULUM) {
      map[mod.id] = {
        completed: mod.exercises.filter((ex) => completedSet.has(ex.id)).length,
        total: mod.exercises.length,
      };
    }
    return map;
  }, [completedSet]);

  const markCompleted = useCallback((exerciseId: string) => {
    setState((prev) => {
      if (prev.completedIds.includes(exerciseId)) return prev;
      return {
        ...prev,
        completedIds: [...prev.completedIds, exerciseId],
      };
    });
  }, []);

  const saveDraft = useCallback((exerciseId: string, sql: string) => {
    setState((prev) => {
      if (prev.drafts[exerciseId] === sql) return prev;
      return {
        ...prev,
        drafts: {
          ...prev.drafts,
          [exerciseId]: sql,
        },
      };
    });
  }, []);

  const resetDraft = useCallback((exerciseId: string) => {
    setState((prev) => {
      if (!(exerciseId in prev.drafts)) return prev;
      const nextDrafts = { ...prev.drafts };
      delete nextDrafts[exerciseId];
      return {
        ...prev,
        drafts: nextDrafts,
      };
    });
  }, []);

  const setCurrentExerciseId = useCallback((exerciseId: string) => {
    setState((prev) =>
      prev.currentExerciseId === exerciseId
        ? prev
        : { ...prev, currentExerciseId: exerciseId }
    );
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const resetAllProgress = useCallback(() => {
    setState((prev) => ({
      ...createInitialState(),
      theme: prev.theme,
    }));
  }, []);

  return {
    state,
    completedSet,
    completedCount: state.completedIds.length,
    totalCount: ALL_EXERCISES.length,
    moduleProgress,
    markCompleted,
    saveDraft,
    resetDraft,
    setCurrentExerciseId,
    toggleTheme,
    resetAllProgress,
  };
}
