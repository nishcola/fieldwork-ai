import { useEffect, useSyncExternalStore } from 'react';
import { freshProgress, sanitizeProgress, migrateProgress, STORAGE_KEY, LEGACY_KEY, type Progress } from './progress';

type Snapshot = { progress: Progress; persistent: boolean };
const empty: Snapshot = { progress: freshProgress(), persistent: true };
let state: Snapshot = empty;
let initialized = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(listener => listener());
function read(): Progress {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) return sanitizeProgress(JSON.parse(raw));
  const legacy = localStorage.getItem(LEGACY_KEY);
  return legacy ? migrateProgress(JSON.parse(legacy)) : freshProgress();
}
function initialize() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  try {
    const progress = read();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    state = { progress, persistent: true };
  } catch {
    state = { progress: freshProgress(), persistent: false };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress)); state = { ...state, persistent: true }; } catch { /* Session state remains usable. */ }
  }
  window.addEventListener('storage', event => {
    if (event.key !== STORAGE_KEY) return;
    try { state = { progress: event.newValue ? sanitizeProgress(JSON.parse(event.newValue)) : freshProgress(), persistent: true }; emit(); } catch { /* Ignore malformed external writes. */ }
  });
  emit();
}
export function updateProgress(update: (progress: Progress) => Progress) {
  initialize();
  let progress = state.progress;
  if (state.persistent) { try { progress = read(); } catch { /* Use the current session record. */ } }
  const next = update(progress);
  let persistent = state.persistent;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); persistent = true; } catch { persistent = false; }
  state = { progress: next, persistent }; emit();
}
export const resetProgress = () => { updateProgress(() => freshProgress()); try { localStorage.removeItem(LEGACY_KEY); } catch { /* Session reset remains usable. */ } };
export function useProgress() {
  useEffect(initialize, []);
  return useSyncExternalStore(listener => { listeners.add(listener); return () => { listeners.delete(listener); }; }, () => state, () => empty);
}
