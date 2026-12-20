export type TeamId = "A" | "B";

export type MatchStatus = "live" | "paused" | "completed";

export type PlayingStyle =
  | "Aggressive Attacker"
  | "Net Specialist"
  | "All-Rounder"
  | "Defensive Tactician";

export interface Player {
  id: string;
  name: string;
  nickname?: string;
  avatarColor: string;
  handedness: "right" | "left";
  playingStyle: PlayingStyle;
  createdAt: string;
}

export interface CompletedGame {
  gameNumber: number;
  scoreA: number;
  scoreB: number;
  winner: TeamId;
  durationSec: number;
  pointsCount: number;
}

export interface PointEvent {
  id: string;
  gameNumber: number;
  pointNumber: number;
  winner: TeamId;
  scoreAfterA: number;
  scoreAfterB: number;
  servingTeam: TeamId;
  scoredAt: string;
}

export interface PointHistoryEntry {
  team: TeamId;
  prevScoreA: number;
  prevScoreB: number;
  prevCurrentGame: number;
  prevGamesWonA: number;
  prevGamesWonB: number;
  prevCompletedGames: CompletedGame[];
  prevServingTeam: TeamId;
  prevSidesSwitched: boolean;
  prevStatus: MatchStatus;
  prevWinner: TeamId | null;
  pointEventId?: string;
}

export interface Match {
  id: string;
  title: string;
  venue: string;
  status: MatchStatus;
  teamAIds: [string, string];
  teamBIds: [string, string];
  currentGame: number;
  scoreA: number;
  scoreB: number;
  gamesWonA: number;
  gamesWonB: number;
  completedGames: CompletedGame[];
  servingTeam: TeamId;
  sidesSwitched: boolean;
  winner: TeamId | null;
  elapsedSec: number;
  points: PointEvent[];
  history: PointHistoryEntry[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface ActivityItem {
  id: string;
  type: "match_started" | "match_completed" | "player_added" | "milestone";
  title: string;
  description: string;
  timestamp: string;
  matchId?: string;
}

export interface PlayerStats {
  player: Player;
  matchesPlayed: number;
  wins: number;
  losses: number;
  winRate: number;
  totalPointsWonWithTeam: number;
}

export interface RallyTrackState {
  players: Player[];
  matches: Match[];
  activities: ActivityItem[];
}
