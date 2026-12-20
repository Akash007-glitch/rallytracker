import type { RallyTrackState } from "./types";
import { createInitialState } from "./mock-data";

export const STORAGE_KEY = "rallytrack_state_v3";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function loadStateFromStorage(): RallyTrackState {
  if (typeof window === "undefined") {
    return createInitialState();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed: unknown = JSON.parse(raw);
    if (
      isRecord(parsed) &&
      Array.isArray(parsed.players) &&
      Array.isArray(parsed.matches) &&
      Array.isArray(parsed.activities)
    ) {
      return parsed as unknown as RallyTrackState;
    }
    return createInitialState();
  } catch {
    return createInitialState();
  }
}

export function saveStateToStorage(state: RallyTrackState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function clearStoredState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
