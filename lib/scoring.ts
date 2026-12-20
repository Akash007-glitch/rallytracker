import type {
  CompletedGame,
  Match,
  PointEvent,
  PointHistoryEntry,
  TeamId,
} from "./types";

export const BADMINTON_RULES = {
  targetPoints: 21,
  minLead: 2,
  capPoints: 30,
  gamesToWinMatch: 2,
  maxGames: 3,
} as const;

export function getGameWinner(scoreA: number, scoreB: number): TeamId | null {
  if (scoreA >= BADMINTON_RULES.capPoints && scoreA > scoreB) return "A";
  if (scoreB >= BADMINTON_RULES.capPoints && scoreB > scoreA) return "B";

  if (
    scoreA >= BADMINTON_RULES.targetPoints &&
    scoreA - scoreB >= BADMINTON_RULES.minLead
  ) {
    return "A";
  }
  if (
    scoreB >= BADMINTON_RULES.targetPoints &&
    scoreB - scoreA >= BADMINTON_RULES.minLead
  ) {
    return "B";
  }

  return null;
}

export function isGamePoint(scoreA: number, scoreB: number): TeamId | null {
  if (getGameWinner(scoreA, scoreB) !== null) return null;
  if (getGameWinner(scoreA + 1, scoreB) === "A") return "A";
  if (getGameWinner(scoreA, scoreB + 1) === "B") return "B";
  return null;
}

export function isMatchPoint(match: Match): TeamId | null {
  const gp = isGamePoint(match.scoreA, match.scoreB);
  if (!gp) return null;
  if (gp === "A" && match.gamesWonA === BADMINTON_RULES.gamesToWinMatch - 1) {
    return "A";
  }
  if (gp === "B" && match.gamesWonB === BADMINTON_RULES.gamesToWinMatch - 1) {
    return "B";
  }
  return null;
}

export interface ScorePointResult {
  match: Match;
  gameJustEnded: CompletedGame | null;
  matchJustEnded: boolean;
  sidesSwitchedNow: boolean;
}

export function applyPointToMatch(
  match: Match,
  scoringTeam: TeamId,
  options?: { pointEventId?: string; nowIso?: string }
): ScorePointResult {
  if (match.status === "completed") {
    return {
      match,
      gameJustEnded: null,
      matchJustEnded: false,
      sidesSwitchedNow: false,
    };
  }

  const nowIso = options?.nowIso ?? new Date().toISOString();
  const nextScoreA = scoringTeam === "A" ? match.scoreA + 1 : match.scoreA;
  const nextScoreB = scoringTeam === "B" ? match.scoreB + 1 : match.scoreB;

  const historyEntry: PointHistoryEntry = {
    team: scoringTeam,
    prevScoreA: match.scoreA,
    prevScoreB: match.scoreB,
    prevCurrentGame: match.currentGame,
    prevGamesWonA: match.gamesWonA,
    prevGamesWonB: match.gamesWonB,
    prevCompletedGames: [...match.completedGames],
    prevServingTeam: match.servingTeam,
    prevSidesSwitched: match.sidesSwitched,
    prevStatus: match.status,
    prevWinner: match.winner,
    pointEventId: options?.pointEventId,
  };

  let nextPoints = match.points;
  if (options?.pointEventId) {
    const pointsInCurrentGame = match.points.filter(
      (p) => p.gameNumber === match.currentGame
    ).length;
    const savedPoint: PointEvent = {
      id: options.pointEventId,
      gameNumber: match.currentGame,
      pointNumber: pointsInCurrentGame + 1,
      winner: scoringTeam,
      scoreAfterA: nextScoreA,
      scoreAfterB: nextScoreB,
      servingTeam: match.servingTeam,
      scoredAt: nowIso,
    };
    nextPoints = [...match.points, savedPoint];
  }

  const gameWinner = getGameWinner(nextScoreA, nextScoreB);

  if (!gameWinner) {
    const updated: Match = {
      ...match,
      scoreA: nextScoreA,
      scoreB: nextScoreB,
      servingTeam: scoringTeam,
      points: nextPoints,
      history: [...match.history, historyEntry],
      updatedAt: nowIso,
    };
    return {
      match: updated,
      gameJustEnded: null,
      matchJustEnded: false,
      sidesSwitchedNow: false,
    };
  }

  // Current game finished
  const gamePoints = nextPoints.filter(
    (p) => p.gameNumber === match.currentGame
  );
  const completedGame: CompletedGame = {
    gameNumber: match.currentGame,
    scoreA: nextScoreA,
    scoreB: nextScoreB,
    winner: gameWinner,
    durationSec: Math.max(1, match.elapsedSec),
    pointsCount: gamePoints.length || nextScoreA + nextScoreB,
  };

  const nextCompletedGames = [...match.completedGames, completedGame];
  const nextGamesWonA =
    gameWinner === "A" ? match.gamesWonA + 1 : match.gamesWonA;
  const nextGamesWonB =
    gameWinner === "B" ? match.gamesWonB + 1 : match.gamesWonB;

  const matchWinner: TeamId | null =
    nextGamesWonA >= BADMINTON_RULES.gamesToWinMatch
      ? "A"
      : nextGamesWonB >= BADMINTON_RULES.gamesToWinMatch
      ? "B"
      : null;

  if (matchWinner) {
    const updated: Match = {
      ...match,
      scoreA: nextScoreA,
      scoreB: nextScoreB,
      gamesWonA: nextGamesWonA,
      gamesWonB: nextGamesWonB,
      completedGames: nextCompletedGames,
      servingTeam: gameWinner,
      status: "completed",
      winner: matchWinner,
      points: nextPoints,
      history: [...match.history, historyEntry],
      updatedAt: nowIso,
      completedAt: nowIso,
    };
    return {
      match: updated,
      gameJustEnded: completedGame,
      matchJustEnded: true,
      sidesSwitchedNow: false,
    };
  }

  // Advance to next game and swap court ends
  const updated: Match = {
    ...match,
    currentGame: match.currentGame + 1,
    scoreA: 0,
    scoreB: 0,
    gamesWonA: nextGamesWonA,
    gamesWonB: nextGamesWonB,
    completedGames: nextCompletedGames,
    servingTeam: gameWinner,
    sidesSwitched: !match.sidesSwitched,
    points: nextPoints,
    history: [...match.history, historyEntry],
    updatedAt: nowIso,
  };

  return {
    match: updated,
    gameJustEnded: completedGame,
    matchJustEnded: false,
    sidesSwitchedNow: true,
  };
}

export function undoLastPoint(match: Match): Match {
  if (match.history.length === 0) return match;
  const last = match.history[match.history.length - 1];
  const nextHistory = match.history.slice(0, -1);
  const nextPoints = last.pointEventId
    ? match.points.filter((p) => p.id !== last.pointEventId)
    : match.points;

  return {
    ...match,
    scoreA: last.prevScoreA,
    scoreB: last.prevScoreB,
    currentGame: last.prevCurrentGame,
    gamesWonA: last.prevGamesWonA,
    gamesWonB: last.prevGamesWonB,
    completedGames: last.prevCompletedGames,
    servingTeam: last.prevServingTeam,
    sidesSwitched: last.prevSidesSwitched,
    status: last.prevStatus,
    winner: last.prevWinner,
    completedAt:
      last.prevStatus === "completed" ? match.completedAt : undefined,
    points: nextPoints,
    history: nextHistory,
    updatedAt: new Date().toISOString(),
  };
}

export function switchMatchEnds(match: Match): Match {
  return {
    ...match,
    sidesSwitched: !match.sidesSwitched,
    updatedAt: new Date().toISOString(),
  };
}

export function resetCurrentGame(match: Match): Match {
  if (match.status === "completed") return match;
  const currentGameNumber = match.currentGame;
  return {
    ...match,
    scoreA: 0,
    scoreB: 0,
    points: match.points.filter((p) => p.gameNumber !== currentGameNumber),
    history: match.history.filter(
      (entry) => entry.prevCurrentGame !== currentGameNumber
    ),
    updatedAt: new Date().toISOString(),
  };
}

export function getTeamDisplayName(
  playerIds: [string, string],
  playersById: Map<string, { name: string }>
): string {
  const first = playersById.get(playerIds[0])?.name ?? "Player 1";
  const second = playersById.get(playerIds[1])?.name ?? "Player 2";
  const shortA = first.split(" ")[0];
  const shortB = second.split(" ")[0];
  return `${shortA} / ${shortB}`;
}

export function formatGamesSummary(match: Match): string {
  if (match.completedGames.length === 0) {
    return `${match.scoreA}-${match.scoreB}`;
  }
  const sets = match.completedGames.map((g) => `${g.scoreA}-${g.scoreB}`);
  if (match.status !== "completed" && (match.scoreA > 0 || match.scoreB > 0)) {
    sets.push(`${match.scoreA}-${match.scoreB}`);
  }
  return sets.join(", ");
}

/**
 * Official BWF rule: even score serves from the Right court, odd score from the Left court.
 */
export function getServiceCourtSide(servingTeamScore: number): "right" | "left" {
  return servingTeamScore % 2 === 0 ? "right" : "left";
}

export function getLongestStreak(points: PointEvent[], team: TeamId): number {
  let max = 0;
  let current = 0;
  for (const point of points) {
    if (point.winner === team) {
      current += 1;
      if (current > max) max = current;
    } else {
      current = 0;
    }
  }
  return max;
}
