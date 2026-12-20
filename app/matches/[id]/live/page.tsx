"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  RotateCcw,
  Undo2,
  Crown,
  Pause,
  Play,
} from "lucide-react";
import { ShuttlecockLoader } from "@/components/ui/ShuttlecockLoader";
import { useRallyTrack } from "@/components/providers/RallyTrackProvider";
import {
  applyPointToMatch,
  getServiceCourtSide,
  getTeamDisplayName,
  isGamePoint,
  isMatchPoint,
  resetCurrentGame,
  switchMatchEnds,
  undoLastPoint,
} from "@/lib/scoring";
import { cn, formatTimer, generateId } from "@/lib/utils";
import type { Match, TeamId } from "@/lib/types";

function AnimatedScoreNumber({ value }: { value: number }) {
  const [prevValue, setPrevValue] = useState<number>(value);
  const [direction, setDirection] = useState<number>(1);

  if (prevValue !== value) {
    setDirection(value >= prevValue ? 1 : -1);
    setPrevValue(value);
  }

  return (
    <div className="relative flex h-[1.08em] min-w-[2ch] items-center justify-center overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <motion.span
          key={value}
          custom={direction}
          initial={{
            y: direction > 0 ? "50%" : "-50%",
            opacity: 0,
            scale: 0.9,
          }}
          animate={{ y: "0%", opacity: 1, scale: 1 }}
          exit={{
            y: direction > 0 ? "-50%" : "50%",
            opacity: 0,
            scale: 0.9,
          }}
          transition={{
            type: "spring",
            stiffness: 430,
            damping: 32,
            mass: 0.65,
          }}
          className="font-mono inline-block tabular-nums leading-none"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

interface ScoreCardProps {
  team: TeamId;
  label: string;
  score: number;
  gamesWon: number;
  isServing: boolean;
  isWinner: boolean;
  isGamePoint: boolean;
  isMatchPoint: boolean;
  disabled: boolean;
  isCompleted: boolean;
  onScore: () => void;
  flashToken: number;
}

function TapScoreCard({
  team,
  label,
  score,
  gamesWon,
  isServing,
  isWinner,
  isGamePoint: gp,
  isMatchPoint: mp,
  disabled,
  isCompleted,
  onScore,
  flashToken,
}: ScoreCardProps) {
  const isWarm = team === "A";

  const surfaceStyle = isWarm
    ? "bg-[radial-gradient(ellipse_110%_95%_at_16%_10%,#ff6f1f_0%,#c24a0a_36%,#642009_74%,#260c04_100%)] border-[#FF8A4C]/28 shadow-[inset_0_1px_0_rgba(255,222,200,0.32)]"
    : "bg-[radial-gradient(ellipse_110%_95%_at_16%_10%,#19b584_0%,#0f6e56_38%,#0c3d34_74%,#071f1b_100%)] border-[#34D399]/24 shadow-[inset_0_1px_0_rgba(196,255,235,0.24)]";

  const labelTone = isWarm ? "text-[#ffd8c7]" : "text-[#c4f2ee]";
  const serveDotTone = isWarm ? "bg-[#ffd8c7]" : "bg-[#5eead4]";

  const hintText = isCompleted
    ? isWinner
      ? "match winner"
      : "final"
    : mp
    ? "match point"
    : gp
    ? "game point"
    : disabled
    ? "match paused"
    : "tap to score";

  const serveSide = getServiceCourtSide(score);

  return (
    <motion.button
      type="button"
      disabled={disabled || isCompleted}
      whileTap={disabled || isCompleted ? undefined : { scale: 0.985 }}
      transition={{ type: "spring", stiffness: 520, damping: 32 }}
      onClick={onScore}
      aria-label={`Add point for Team ${team}: ${label}. Current score ${score}`}
      className={cn(
        "group relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[26px] border px-6 py-8 text-center select-none transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 sm:rounded-[30px] sm:py-10",
        surfaceStyle,
        isServing && !isCompleted
          ? "ring-2 ring-white/60 border-white/70 opacity-100"
          : !isCompleted && !isWinner
          ? "opacity-75"
          : "opacity-100",
        disabled && !isCompleted ? "opacity-55 cursor-not-allowed" : "cursor-pointer",
        isCompleted && "cursor-default"
      )}
    >
      {/* Subtle tap ripple flash */}
      <AnimatePresence>
        {flashToken > 0 && (
          <motion.span
            key={flashToken}
            initial={{ opacity: 0.28, scale: 0.7 }}
            animate={{ opacity: 0, scale: 1.45 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: "easeOut" }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-white/35"
          />
        )}
      </AnimatePresence>

      {/* Subtle corner game pips */}
      <div
        className="absolute right-5 top-5 flex items-center gap-1.5"
        aria-label={`Games won: ${gamesWon}`}
      >
        {[0, 1].map((idx) => (
          <span
            key={idx}
            className={cn(
              "h-2 w-2 rounded-full transition-all",
              idx < gamesWon
                ? "bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]"
                : "bg-white/20"
            )}
          />
        ))}
      </div>

      {/* Team label */}
      <div className="relative flex flex-col items-center gap-2.5">
        <span
          className={cn(
            "text-xs font-bold uppercase tracking-[0.14em] sm:text-[13px]",
            labelTone
          )}
        >
          {label}
        </span>

        {/* Serve / Winner pill slot (reserves calm space so layout never jumps) */}
        <div className="flex h-10 items-center justify-center">
          <AnimatePresence mode="wait">
            {isWinner ? (
              <motion.span
                key="winner"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/15 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-amber-200"
              >
                <Crown className="h-3.5 w-3.5" />
                Winner
              </motion.span>
            ) : isServing && !isCompleted ? (
              <motion.div
                key={`serve-${serveSide}`}
                initial={{ opacity: 0, y: -4, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.94 }}
                transition={{ duration: 0.18 }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-black/35 p-1 backdrop-blur-sm"
                aria-label={`Serving from ${serveSide} court`}
              >
                <span className="inline-flex items-center gap-1.5 pl-2.5 pr-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                  <span
                    className={cn("h-2 w-2 rounded-full", serveDotTone)}
                  />
                  Serve
                </span>
                <div className="inline-grid grid-cols-2 rounded-full bg-white/[0.08] p-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em]">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 transition-all",
                      serveSide === "left"
                        ? "bg-white text-[#0A0B0E] shadow-[0_0_16px_rgba(255,255,255,0.45)]"
                        : "text-white/35"
                    )}
                  >
                    L
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 transition-all",
                      serveSide === "right"
                        ? "bg-white text-[#0A0B0E] shadow-[0_0_16px_rgba(255,255,255,0.45)]"
                        : "text-white/35"
                    )}
                  >
                    R
                  </span>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      {/* Giant centered score */}
      <div className="relative my-3 text-[108px] font-bold tracking-[-0.04em] text-[#f5f3ef] drop-shadow-[0_6px_24px_rgba(0,0,0,0.28)] sm:my-4 sm:text-[136px] lg:text-[168px]">
        <AnimatedScoreNumber value={score} />
      </div>

      {/* Minimal accent bar & hint */}
      <div className="relative flex flex-col items-center gap-2.5">
        <span className="h-[2px] w-5 rounded-full bg-white/30" />
        <span
          className={cn(
            "text-xs font-medium tracking-wide",
            mp || gp
              ? "rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.1em] text-white"
              : "text-white/50"
          )}
        >
          {hintText}
        </span>
      </div>
    </motion.button>
  );
}

function LiveMatchContent() {
  const params = useParams<{ id: string }>();
  const matchId = params?.id ?? "";
  const { getMatchById, playersById, updateMatch, logActivity, hydrated } =
    useRallyTrack();

  const match = getMatchById(matchId);
  const [banner, setBanner] = useState<string | null>(null);
  const [flashA, setFlashA] = useState(0);
  const [flashB, setFlashB] = useState(0);

  const activeMatchId = match?.id;
  const activeMatchStatus = match?.status;

  // Match timer
  useEffect(() => {
    if (!activeMatchId || activeMatchStatus !== "live") return;
    const timer = window.setInterval(() => {
      updateMatch(activeMatchId, (prev) =>
        prev.status === "live"
          ? { ...prev, elapsedSec: prev.elapsedSec + 1 }
          : prev
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeMatchId, activeMatchStatus, updateMatch]);

  const showToast = useCallback((message: string) => {
    setBanner(message);
    window.setTimeout(() => {
      setBanner((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  if (!hydrated) {
    return (
      <div className="min-h-[100dvh] bg-[#050608]">
        <ShuttlecockLoader fullScreen size="lg" label="Loading match" />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-[#0c0d0e] p-6 text-center text-white">
        <h1 className="text-lg font-semibold">Match not found</h1>
        <p className="text-xs text-white/50">
          This match may have been deleted or cleared from local storage.
        </p>
        <Link
          href="/matches"
          className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Matches
        </Link>
      </div>
    );
  }

  const teamALabel = getTeamDisplayName(match.teamAIds, playersById);
  const teamBLabel = getTeamDisplayName(match.teamBIds, playersById);

  const matchPointTeam =
    match.status !== "completed" ? isMatchPoint(match) : null;
  const gamePointTeam =
    match.status !== "completed" && !matchPointTeam
      ? isGamePoint(match.scoreA, match.scoreB)
      : null;

  const handleScore = (team: TeamId) => {
    if (match.status !== "live") return;
    if (team === "A") setFlashA((n) => n + 1);
    else setFlashB((n) => n + 1);

    const result = applyPointToMatch(match, team, {
      pointEventId: generateId("pt"),
    });
    updateMatch(match.id, () => result.match);

    if (result.matchJustEnded) {
      const winnerLabel = result.match.winner === "A" ? teamALabel : teamBLabel;
      showToast(`Match won by ${winnerLabel}!`);
      logActivity({
        type: "match_completed",
        title: "Match completed",
        description: `${winnerLabel} won ${match.title} (${result.match.gamesWonA}–${result.match.gamesWonB}).`,
        matchId: match.id,
      });
    } else if (result.gameJustEnded) {
      showToast(
        `Game ${result.gameJustEnded.gameNumber} finished (${result.gameJustEnded.scoreA}–${result.gameJustEnded.scoreB}) · Sides switched`
      );
    }
  };

  const handleUndo = () => {
    if (match.history.length === 0) return;
    updateMatch(match.id, (prev) => undoLastPoint(prev));
    showToast("Undid last point");
  };

  const handleSwitchEnds = () => {
    if (match.status === "completed") return;
    updateMatch(match.id, (prev) => switchMatchEnds(prev));
    showToast("Switched sides");
  };

  const handleResetGame = () => {
    if (match.status === "completed") return;
    if (match.scoreA === 0 && match.scoreB === 0) return;
    if (
      !window.confirm(
        `Reset Game ${match.currentGame} score back to 0–0?`
      )
    ) {
      return;
    }
    updateMatch(match.id, (prev: Match) => resetCurrentGame(prev));
    showToast(`Game ${match.currentGame} reset to 0–0`);
  };

  const handleTogglePause = () => {
    if (match.status === "completed") return;
    const nextStatus = match.status === "live" ? "paused" : "live";
    updateMatch(match.id, (prev) => ({
      ...prev,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    }));
    showToast(nextStatus === "paused" ? "Match paused" : "Match resumed");
  };

  const handleFinishMatch = () => {
    if (match.status === "completed") return;
    if (!window.confirm("Finish & log this match now?")) return;

    const derivedWinner: TeamId =
      match.gamesWonA > match.gamesWonB
        ? "A"
        : match.gamesWonB > match.gamesWonA
        ? "B"
        : match.scoreA >= match.scoreB
        ? "A"
        : "B";

    const winnerLabel = derivedWinner === "A" ? teamALabel : teamBLabel;
    updateMatch(match.id, (prev) => ({
      ...prev,
      status: "completed",
      winner: derivedWinner,
      completedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));

    logActivity({
      type: "match_completed",
      title: "Match logged",
      description: `${winnerLabel} won ${match.title} (${match.gamesWonA}–${match.gamesWonB}).`,
      matchId: match.id,
    });
    showToast(`Logged · ${winnerLabel} win!`);
  };

  const cardA: ScoreCardProps = {
    team: "A",
    label: teamALabel,
    score: match.scoreA,
    gamesWon: match.gamesWonA,
    isServing: match.servingTeam === "A",
    isWinner: match.winner === "A",
    isGamePoint: gamePointTeam === "A",
    isMatchPoint: matchPointTeam === "A",
    disabled: match.status === "paused",
    isCompleted: match.status === "completed",
    onScore: () => handleScore("A"),
    flashToken: flashA,
  };

  const cardB: ScoreCardProps = {
    team: "B",
    label: teamBLabel,
    score: match.scoreB,
    gamesWon: match.gamesWonB,
    isServing: match.servingTeam === "B",
    isWinner: match.winner === "B",
    isGamePoint: gamePointTeam === "B",
    isMatchPoint: matchPointTeam === "B",
    disabled: match.status === "paused",
    isCompleted: match.status === "completed",
    onScore: () => handleScore("B"),
    flashToken: flashB,
  };

  const firstCard = match.sidesSwitched ? cardB : cardA;
  const secondCard = match.sidesSwitched ? cardA : cardB;

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#050608] text-[#F8FAFC]">
      <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col bg-[#0A0B0E] px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(0.875rem,env(safe-area-inset-top))] sm:border-x sm:border-[#E2E8F0]/[0.07] sm:shadow-[0_0_90px_rgba(0,0,0,0.75)]">
        {/* Top Header Bar (matches PlayRally mobile reference) */}
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href={`/matches/${match.id}`}
              aria-label="Back to match details"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.06] text-white/80 active:scale-95 transition-all"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>

            <div className="flex min-w-0 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.05] px-3 py-2">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#10B981]" />
              <span className="truncate text-xs font-semibold text-white/90">
                {match.title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleTogglePause}
              disabled={match.status === "completed"}
              title={match.status === "paused" ? "Resume match" : "Pause match"}
              aria-label={match.status === "paused" ? "Resume match" : "Pause match"}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl border transition-colors",
                match.status === "completed"
                  ? "border-white/[0.04] bg-white/[0.02] text-white/25 cursor-not-allowed"
                  : match.status === "paused"
                  ? "border-amber-400/40 bg-amber-400/15 text-amber-300 hover:bg-amber-400/20"
                  : "border-white/[0.08] bg-white/[0.06] text-white/80 hover:bg-white/[0.12] hover:text-white"
              )}
            >
              {match.status === "paused" ? (
                <Play className="h-4 w-4 fill-current" />
              ) : (
                <Pause className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={handleSwitchEnds}
              disabled={match.status === "completed"}
              title="Switch sides"
              aria-label="Switch sides"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl border transition-colors",
                match.status === "completed"
                  ? "border-white/[0.04] bg-white/[0.02] text-white/25 cursor-not-allowed"
                  : "border-white/[0.08] bg-white/[0.06] text-white/80 hover:bg-white/[0.12] hover:text-white"
              )}
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleUndo}
              disabled={match.history.length === 0}
              title="Undo last point"
              aria-label="Undo last point"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl border transition-colors",
                match.history.length === 0
                  ? "border-white/[0.04] bg-white/[0.02] text-white/25 cursor-not-allowed"
                  : "border-white/[0.08] bg-white/[0.06] text-white/80 hover:bg-white/[0.12] hover:text-white"
              )}
            >
              <Undo2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleResetGame}
              disabled={
                match.status === "completed" ||
                (match.scoreA === 0 && match.scoreB === 0)
              }
              title="Reset current game"
              aria-label="Reset current game"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl border transition-colors",
                match.status === "completed" ||
                  (match.scoreA === 0 && match.scoreB === 0)
                  ? "border-white/[0.04] bg-white/[0.02] text-white/25 cursor-not-allowed"
                  : "border-white/[0.08] bg-white/[0.06] text-white/80 hover:bg-white/[0.12] hover:text-white"
              )}
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Finish & log / Completed action row */}
        <div className="flex flex-col items-center justify-center py-3 sm:py-3.5 gap-1.5">
          {match.status === "completed" ? (
            <Link
              href={`/matches/${match.id}/analysis`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 hover:text-emerald-200 transition-colors sm:text-[13px]"
            >
              <span>View match analysis</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleFinishMatch}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-white/60 hover:text-white transition-colors sm:text-[13px]"
            >
              <span>Finish &amp; log this match</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Compact set history + game timer */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-white/45 font-mono tabular-nums">
            <span>
              Game {match.currentGame} · {formatTimer(match.elapsedSec)}
            </span>
            {match.completedGames.map((g) => (
              <span
                key={g.gameNumber}
                className="rounded-md bg-white/[0.07] px-2 py-0.5 text-[10px] font-semibold text-white/75"
              >
                G{g.gameNumber}: {g.scoreA}–{g.scoreB}
              </span>
            ))}
          </div>
        </div>

        {/* Transient status toast */}
        <AnimatePresence>
          {banner && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mx-auto mb-3 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-white/95 backdrop-blur-md"
            >
              {banner}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Vertical Split Tap-to-Score Panels (mobile-only layout) */}
        <main className="flex flex-1 flex-col gap-3.5">
          <div className="flex-1 min-h-[250px] touch-manipulation">
            <TapScoreCard {...firstCard} />
          </div>

          {/* Dashed divider matching reference */}
          <div
            aria-hidden="true"
            className="mx-2 border-t border-dashed border-white/[0.18]"
          />

          <div className="flex-1 min-h-[250px] touch-manipulation">
            <TapScoreCard {...secondCard} />
          </div>
        </main>
      </div>
    </div>
  );
}

export default function LiveMatchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-[#050608]">
          <ShuttlecockLoader fullScreen size="lg" label="Loading match" />
        </div>
      }
    >
      <LiveMatchContent />
    </Suspense>
  );
}
