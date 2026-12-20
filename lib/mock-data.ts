import type { ActivityItem, Match, Player, RallyTrackState } from "./types";

export const INITIAL_PLAYERS: Player[] = [];
export const INITIAL_MATCHES: Match[] = [];
export const INITIAL_ACTIVITIES: ActivityItem[] = [];

export function createInitialState(): RallyTrackState {
  return {
    players: INITIAL_PLAYERS,
    matches: INITIAL_MATCHES,
    activities: INITIAL_ACTIVITIES,
  };
}
