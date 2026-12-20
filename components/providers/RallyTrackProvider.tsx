"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  ActivityItem,
  Match,
  Player,
  PlayerStats,
  PlayingStyle,
  RallyTrackState,
} from "@/lib/types";
import { createInitialState } from "@/lib/mock-data";
import {
  clearStoredState,
  loadStateFromStorage,
  saveStateToStorage,
} from "@/lib/storage";
import { generateId } from "@/lib/utils";

interface NewPlayerInput {
  name: string;
  nickname?: string;
  avatarColor: string;
  handedness: "right" | "left";
  playingStyle: PlayingStyle;
}

interface NewMatchInput {
  title: string;
  venue: string;
  teamAIds: [string, string];
  teamBIds: [string, string];
}

interface RallyTrackContextValue {
  players: Player[];
  matches: Match[];
  activities: ActivityItem[];
  hydrated: boolean;
  playersById: Map<string, Player>;
  playerStatsList: PlayerStats[];
  getPlayerStats: (playerId: string) => PlayerStats | null;
  getMatchById: (matchId: string) => Match | undefined;
  addPlayer: (input: NewPlayerInput) => Player;
  updatePlayer: (id: string, input: Partial<NewPlayerInput>) => void;
  deletePlayer: (id: string) => { ok: boolean; reason?: string };
  createMatch: (input: NewMatchInput) => Match;
  updateMatch: (matchId: string, updater: (prev: Match) => Match) => void;
  deleteMatch: (matchId: string) => void;
  logActivity: (item: Omit<ActivityItem, "id" | "timestamp">) => void;
  resetDemoData: () => void;
}

const RallyTrackContext = createContext<RallyTrackContextValue | null>(null);

export function RallyTrackProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RallyTrackState>(() => createInitialState());
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted state from localStorage after mount to avoid SSR mismatch
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const stored = loadStateFromStorage();
      setState(stored);
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    saveStateToStorage(state);
  }, [state, hydrated]);

  const playersById = useMemo(() => {
    const map = new Map<string, Player>();
    for (const player of state.players) {
      map.set(player.id, player);
    }
    return map;
  }, [state.players]);

  const playerStatsList = useMemo<PlayerStats[]>(() => {
    return state.players.map((player) => {
      let matchesPlayed = 0;
      let wins = 0;
      let losses = 0;
      let totalPointsWonWithTeam = 0;

      for (const match of state.matches) {
        const inA = match.teamAIds.includes(player.id);
        const inB = match.teamBIds.includes(player.id);
        if (!inA && !inB) continue;

        if (match.status === "completed" && match.winner) {
          matchesPlayed += 1;
          const isWinner =
            (inA && match.winner === "A") || (inB && match.winner === "B");
          if (isWinner) wins += 1;
          else losses += 1;
        }

        for (const point of match.points) {
          if (
            (inA && point.winner === "A") ||
            (inB && point.winner === "B")
          ) {
            totalPointsWonWithTeam += 1;
          }
        }
      }

      const winRate =
        matchesPlayed > 0 ? Math.round((wins / matchesPlayed) * 100) : 0;

      return {
        player,
        matchesPlayed,
        wins,
        losses,
        winRate,
        totalPointsWonWithTeam,
      };
    });
  }, [state.players, state.matches]);

  const getPlayerStats = useCallback(
    (playerId: string): PlayerStats | null => {
      return playerStatsList.find((s) => s.player.id === playerId) ?? null;
    },
    [playerStatsList]
  );

  const getMatchById = useCallback(
    (matchId: string): Match | undefined => {
      return state.matches.find((m) => m.id === matchId);
    },
    [state.matches]
  );

  const logActivity = useCallback(
    (item: Omit<ActivityItem, "id" | "timestamp">) => {
      const entry: ActivityItem = {
        ...item,
        id: generateId("act"),
        timestamp: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        activities: [entry, ...prev.activities].slice(0, 20),
      }));
    },
    []
  );

  const addPlayer = useCallback((input: NewPlayerInput): Player => {
    const newPlayer: Player = {
      id: generateId("p"),
      name: input.name.trim(),
      nickname: input.nickname?.trim() || undefined,
      avatarColor: input.avatarColor,
      handedness: input.handedness,
      playingStyle: input.playingStyle,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      players: [newPlayer, ...prev.players],
      activities: [
        {
          id: generateId("act"),
          type: "player_added" as const,
          title: "New player added",
          description: `${newPlayer.name} (${newPlayer.playingStyle}) joined the roster.`,
          timestamp: newPlayer.createdAt,
        },
        ...prev.activities,
      ].slice(0, 20),
    }));

    return newPlayer;
  }, []);

  const updatePlayer = useCallback(
    (id: string, input: Partial<NewPlayerInput>) => {
      setState((prev) => ({
        ...prev,
        players: prev.players.map((player) =>
          player.id === id
            ? {
                ...player,
                ...input,
                name:
                  input.name !== undefined ? input.name.trim() : player.name,
                nickname:
                  input.nickname !== undefined
                    ? input.nickname.trim() || undefined
                    : player.nickname,
              }
            : player
        ),
      }));
    },
    []
  );

  const deletePlayer = useCallback(
    (id: string): { ok: boolean; reason?: string } => {
      const activeMatch = state.matches.find(
        (m) =>
          m.status !== "completed" &&
          (m.teamAIds.includes(id) || m.teamBIds.includes(id))
      );
      if (activeMatch) {
        return {
          ok: false,
          reason: `Cannot delete a player active in "${activeMatch.title}". Finish or delete that match first.`,
        };
      }
      setState((prev) => ({
        ...prev,
        players: prev.players.filter((player) => player.id !== id),
      }));
      return { ok: true };
    },
    [state.matches]
  );

  const createMatch = useCallback((input: NewMatchInput): Match => {
    const now = new Date().toISOString();
    const newMatch: Match = {
      id: generateId("match"),
      title: input.title.trim(),
      venue: input.venue.trim() || "Court 1",
      status: "live",
      teamAIds: input.teamAIds,
      teamBIds: input.teamBIds,
      currentGame: 1,
      scoreA: 0,
      scoreB: 0,
      gamesWonA: 0,
      gamesWonB: 0,
      completedGames: [],
      servingTeam: "A",
      sidesSwitched: false,
      winner: null,
      elapsedSec: 0,
      points: [],
      history: [],
      createdAt: now,
      updatedAt: now,
    };

    setState((prev) => {
      const nameOf = (pid: string) =>
        prev.players.find((p) => p.id === pid)?.name.split(" ")[0] ?? "Player";
      const labelA = `${nameOf(input.teamAIds[0])} / ${nameOf(input.teamAIds[1])}`;
      const labelB = `${nameOf(input.teamBIds[0])} / ${nameOf(input.teamBIds[1])}`;
      return {
        ...prev,
        matches: [newMatch, ...prev.matches],
        activities: [
          {
            id: generateId("act"),
            type: "match_started" as const,
            title: "Match started",
            description: `${labelA} vs ${labelB} — ${newMatch.title}`,
            timestamp: now,
            matchId: newMatch.id,
          },
          ...prev.activities,
        ].slice(0, 20),
      };
    });

    return newMatch;
  }, []);

  const updateMatch = useCallback(
    (matchId: string, updater: (prev: Match) => Match) => {
      setState((prev) => ({
        ...prev,
        matches: prev.matches.map((match) =>
          match.id === matchId ? updater(match) : match
        ),
      }));
    },
    []
  );

  const deleteMatch = useCallback((matchId: string) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.filter((m) => m.id !== matchId),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    clearStoredState();
    const fresh = createInitialState();
    setState(fresh);
    saveStateToStorage(fresh);
  }, []);

  const value = useMemo<RallyTrackContextValue>(
    () => ({
      players: state.players,
      matches: state.matches,
      activities: state.activities,
      hydrated,
      playersById,
      playerStatsList,
      getPlayerStats,
      getMatchById,
      addPlayer,
      updatePlayer,
      deletePlayer,
      createMatch,
      updateMatch,
      deleteMatch,
      logActivity,
      resetDemoData,
    }),
    [
      state.players,
      state.matches,
      state.activities,
      hydrated,
      playersById,
      playerStatsList,
      getPlayerStats,
      getMatchById,
      addPlayer,
      updatePlayer,
      deletePlayer,
      createMatch,
      updateMatch,
      deleteMatch,
      logActivity,
      resetDemoData,
    ]
  );

  return (
    <RallyTrackContext.Provider value={value}>
      {children}
    </RallyTrackContext.Provider>
  );
}

export function useRallyTrack(): RallyTrackContextValue {
  const ctx = useContext(RallyTrackContext);
  if (!ctx) {
    throw new Error("useRallyTrack must be used inside a RallyTrackProvider");
  }
  return ctx;
}
