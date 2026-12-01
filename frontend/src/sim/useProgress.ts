import { useState } from 'react';

const STORAGE_KEY = 'skybreach-progress';

function loadProgress(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function saveProgress(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // storage blocked (private mode, kiosk browser) - progress just won't persist
  }
}

export function useProgress() {
  const [completed, setCompleted] = useState<string[]>(loadProgress);

  const markComplete = (scenarioId: string) => {
    setCompleted((prev) => {
      if (prev.includes(scenarioId)) return prev;
      const next = [...prev, scenarioId];
      saveProgress(next);
      return next;
    });
  };

  const resetProgress = () => {
    saveProgress([]);
    setCompleted([]);
  };

  return { completed, markComplete, resetProgress };
}