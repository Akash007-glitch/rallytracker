"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Crown, Trophy } from "lucide-react";
import type { Match, Player, TeamId } from "@/lib/types";
import { getServiceCourtSide, isGamePoint, isMatchPoint } from "@/lib/scoring";
import { cn, getInitials } from "@/lib/utils";

interface ScoreboardProps {
  match: Match;
  teamAPlayers: [Player, Player];
  teamBPlayers: [Player, Player];
  compact?: boolean;
}

function AnimatedDigit({ value, className }: { value: number; className?: string }) {
  const [prevValue, setPrevValue] = useState<number>(value);
  const [direction, setDirection] = useState<number>(1);

  if (prevValue !== value) {
    setDirection(value >= prevValue ? 1 : -1);
    setPrevValue(value);
  }

  return (
    <div className="relative overflow-hidden inline-flex items-center justify-center min-w-[2ch] h-[1.1em]">
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <motion.span
          key={value}
          custom={direction}
          initial={{ y: direction > 0 ? "55%" : "-55%", opacity: 0, scale: 0.9 }}
          animate={{ y: "0%", opacity: 1, scale: 1 }}
          exit={{ y: direction > 0 ? "-55%" : "55%", opacity: 0, scale: 0.9 }}
          transition={{
            type: "spring",
            stiffness: 420,
            damping: 32,
            mass: 0.7,
          }}
          className={cn("font-mono inline-block tabular-nums leading-none", className)}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function GamePips({ won, team }: { won: number; team: TeamId }) {
  return (
    <div
      className="flex items-center gap-1.5"
      aria-label={`Team ${team} games won: ${won}`}
    >
      {[0, 1].map((idx) => {
        const filled = idx < won;
        return (
          <motion.span
            key={idx}
            initial={false}
            animate={{ scale: filled ? [1, 1.3, 1] : 1 }}
            transition={{ duration: 0.28 }}
            className={cn(
              "h-2.5 w-2.5 rounded-full transition-colors",
              filled
                ? team === "A"
                  ? "bg-[#FF6A1A] shadow-[0_0_0_3px_rgba(255,94,0,0.22)]"
                  : "bg-[#10B981] shadow-[0_0_0_3px_rgba(16,185,129,0.22)]"
                : "bg-[#1A1D24] ring-1 ring-white/10"
            )}
          />
        );
      })}
    </div>
  );
}

export function Scoreboard({
  match,
  teamAPlayers,
  teamBPlayers,
  compact = false,
}: ScoreboardProps) {
  const matchPointTeam = match.status !== "completed" ? isMatchPoint(match) : null;
  const gamePointTeam =
    match.status !== "completed" && !matchPointTeam
      ? isGamePoint(match.scoreA, match.scoreB)
      : null;

  const isTeamAServing = match.servingTeam === "A" && match.status !== "completed";
  const isTeamBServing = match.servingTeam === "B" && match.status !== "completed";

  const renderTeamSide = (
    team: TeamId,
    players: [Player, Player],
    score: number,
    gamesWon: number,
    isServing: boolean,
    isWinner: boolean
  ) => {
    const isA = team === "A";
    const isMP = matchPointTeam === team;
    const isGP = gamePointTeam === team;
    const serveSide = getServiceCourtSide(score);

    return (
      <div
        className={cn(
          "relative flex flex-col justify-between rounded-2xl border p-4 transition-all duration-200 sm:p-5",
          isA
            ? isServing
              ? "border-[#FF6A1A]/45 bg-gradient-to-br from-[#FF5E00]/14 via-[#12141A] to-[#12141A]"
              : "border-[#E2E8F0]/[0.08] bg-[#12141A]"
            : isServing
            ? "border-[#10B981]/45 bg-gradient-to-br from-[#10B981]/14 via-[#12141A] to-[#12141A]"
            : "border-[#E2E8F0]/[0.08] bg-[#12141A]"
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={cn(
                "h-2.5 w-2.5 shrink-0 rounded-full",
                isA ? "bg-[#FF6A1A]" : "bg-[#10B981]"
              )}
            />
            <span className="text-xs font-bold tracking-[0.1em] text-[#94A3B8] uppercase">
              Team {team}
            </span>

            {isServing && (
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                  isA
                    ? "bg-[#FF5E00]/20 text-[#FFB599] ring-1 ring-[#FF5E00]/45"
                    : "bg-[#10B981]/20 text-[#34D399] ring-1 ring-[#10B981]/45"
                )}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                <span>Serve</span>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-black/30 p-0.5 text-[9px] font-extrabold">
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-px",
                      serveSide === "left"
                        ? "bg-white text-[#0A0B0E]"
                        : "text-white/35"
                    )}
                  >
                    L
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-px",
                      serveSide === "right"
                        ? "bg-white text-[#0A0B0E]"
                        : "text-white/35"
                    )}
                  >
                    R
                  </span>
                </span>
              </span>
            )}

            {isWinner && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FDA600]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FDA600] ring-1 ring-[#FDA600]/30">
                <Crown className="h-3 w-3" />
                Winner
              </span>
            )}
          </div>

          <GamePips won={gamesWon} team={team} />
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            {players.map((player) => (
              <div key={player.id} className="flex items-center gap-2 min-w-0">
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white sm:h-7 sm:w-7 sm:text-[11px]",
                    isA ? "bg-[#b74c2c]" : "bg-[#0D9488]"
                  )}
                >
                  {getInitials(player.name)}
                </span>
                <span
                  className={cn(
                    "truncate font-semibold text-[#F8FAFC]",
                    compact ? "text-xs sm:text-sm" : "text-sm sm:text-[15px]"
                  )}
                >
                  {player.name}
                </span>
              </div>
            ))}
          </div>

          <div
            className={cn(
              "shrink-0 font-bold tracking-tight",
              compact
                ? "text-4xl sm:text-5xl"
                : "text-5xl sm:text-6xl lg:text-[68px]",
              isA ? "text-[#FFB599]" : "text-[#34D399]"
            )}
          >
            <AnimatedDigit value={score} />
          </div>
        </div>

        <AnimatePresence>
          {(isMP || isGP) && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className={cn(
                "mt-2.5 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide",
                isMP
                  ? "bg-[#FDA600]/20 text-[#FDA600] ring-1 ring-[#FDA600]/40"
                  : isA
                  ? "bg-[#FF5E00]/15 text-[#FFB599]"
                  : "bg-[#10B981]/15 text-[#34D399]"
              )}
            >
              <Trophy className="h-3 w-3" />
              {isMP ? "Match Point" : "Game Point"}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <section
      aria-label="Match scoreboard"
      className="rounded-3xl border border-[#E2E8F0]/[0.08] bg-[#0A0B0E] p-3"
    >
      <div className="grid grid-cols-1 gap-2.5">
        {renderTeamSide(
          "A",
          teamAPlayers,
          match.scoreA,
          match.gamesWonA,
          isTeamAServing,
          match.winner === "A"
        )}

        <div className="flex flex-row items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] px-4 py-2.5">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#94A3B8]">
              {match.status === "completed" ? "Final" : `Game ${match.currentGame}`}
            </div>
            <div className="font-mono text-base font-bold text-[#F8FAFC] tabular-nums">
              {match.gamesWonA} – {match.gamesWonB}
            </div>
          </div>

          {match.completedGames.length > 0 ? (
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              {match.completedGames.map((game) => (
                <span
                  key={game.gameNumber}
                  className={cn(
                    "font-mono inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                    game.winner === "A"
                      ? "bg-[#FF5E00]/12 text-[#FFB599]"
                      : "bg-[#10B981]/12 text-[#34D399]"
                  )}
                >
                  <span className="text-[#94A3B8] font-medium">
                    G{game.gameNumber}
                  </span>
                  {game.scoreA}–{game.scoreB}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-[11px] font-medium text-[#94A3B8]/70">
              Best of 3
            </span>
          )}
        </div>

        {renderTeamSide(
          "B",
          teamBPlayers,
          match.scoreB,
          match.gamesWonB,
          isTeamBServing,
          match.winner === "B"
        )}
      </div>
    </section>
  );
}
