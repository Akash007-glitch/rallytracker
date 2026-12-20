"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Radio, Flame, Activity, Award } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { StatCard } from "@/components/dashboard/StatCard";
import { MatchCharts } from "@/components/analytics/MatchCharts";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ShuttlecockLoader } from "@/components/ui/ShuttlecockLoader";
import { useRallyTrack } from "@/components/providers/RallyTrackProvider";
import {
  formatGamesSummary,
  getLongestStreak,
  getTeamDisplayName,
} from "@/lib/scoring";
import { cn, formatTimer, getInitials } from "@/lib/utils";
import type { Player } from "@/lib/types";

function MatchAnalysisContent() {
  const params = useParams<{ id: string }>();
  const matchId = params?.id ?? "";
  const { getMatchById, playersById, hydrated } = useRallyTrack();
  const match = getMatchById(matchId);
  const [selectedGame, setSelectedGame] = useState<number | "all">("all");

  if (!hydrated) {
    return (
      <AppShell title="Match Analysis">
        <ShuttlecockLoader size="md" label="Analyzing stats" className="py-24" />
      </AppShell>
    );
  }

  if (!match) {
    return (
      <AppShell title="Analysis Unavailable">
        <div className="rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] p-10 text-center">
          <p className="text-sm font-semibold text-[#F8FAFC]">Match not found</p>
          <Link
            href="/matches"
            className="btn-amber mt-4 inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Matches
          </Link>
        </div>
      </AppShell>
    );
  }

  const fallback = (id: string, name: string): Player =>
    playersById.get(id) ?? {
      id,
      name,
      avatarColor: "#334155",
      handedness: "right",
      playingStyle: "All-Rounder",
      createdAt: "",
    };

  const teamAPlayers: [Player, Player] = [
    fallback(match.teamAIds[0], "Team A1"),
    fallback(match.teamAIds[1], "Team A2"),
  ];
  const teamBPlayers: [Player, Player] = [
    fallback(match.teamBIds[0], "Team B1"),
    fallback(match.teamBIds[1], "Team B2"),
  ];

  const teamALabel = getTeamDisplayName(match.teamAIds, playersById);
  const teamBLabel = getTeamDisplayName(match.teamBIds, playersById);

  const filteredPoints =
    selectedGame === "all"
      ? match.points
      : match.points.filter((p) => p.gameNumber === selectedGame);

  const pointsA = filteredPoints.filter((p) => p.winner === "A").length;
  const pointsB = filteredPoints.filter((p) => p.winner === "B").length;
  const streakA = getLongestStreak(filteredPoints, "A");
  const streakB = getLongestStreak(filteredPoints, "B");

  const availableGames = Array.from(
    new Set([
      ...match.completedGames.map((g) => g.gameNumber),
      ...match.points.map((p) => p.gameNumber),
    ])
  ).sort((a, b) => a - b);

  return (
    <AppShell
      title={`${match.title} — Analysis`}
      subtitle={`${teamALabel} vs ${teamBLabel} · ${formatGamesSummary(match)}`}
      headerActions={
        <div className="flex items-center gap-2">
          {match.status !== "completed" && (
            <Link
              href={`/matches/${match.id}/live`}
              className="btn-amber inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs"
            >
              <Radio className="h-3.5 w-3.5" />
              Live Score
            </Link>
          )}
          <Link
            href={`/matches/${match.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0]/[0.1] bg-[#1A1D24] px-4 py-2 text-xs font-semibold text-[#F8FAFC] hover:bg-[#222630]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Overview
          </Link>
        </div>
      }
    >
      <div className="space-y-6">
        <ScrollReveal>
          <div className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] p-4">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#94A3B8]">
                {match.status === "completed" ? "Final Result" : "Current Score"}
              </div>
              <div className="font-display mt-1.5 flex flex-wrap items-center gap-3 text-xl font-bold text-[#F8FAFC] sm:text-2xl">
                <span className={cn(match.winner === "A" && "text-[#FFB599]")}>
                  {teamALabel}
                </span>
                <span className="font-mono rounded-xl bg-[#1A1D24] px-3.5 py-1 ring-1 ring-[#E2E8F0]/[0.08] tabular-nums">
                  {match.gamesWonA} – {match.gamesWonB}
                </span>
                <span className={cn(match.winner === "B" && "text-[#34D399]")}>
                  {teamBLabel}
                </span>
              </div>
              <div className="font-mono mt-1.5 text-xs font-medium text-[#94A3B8] tabular-nums">
                Games: {formatGamesSummary(match)} · Time{" "}
                {formatTimer(match.elapsedSec)}
              </div>
            </div>

            {availableGames.length > 0 && (
              <div className="inline-flex w-fit rounded-xl bg-[#1A1D24] p-1 ring-1 ring-[#E2E8F0]/[0.06]">
                <button
                  type="button"
                  onClick={() => setSelectedGame("all")}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                    selectedGame === "all"
                      ? "bg-gradient-to-r from-[#FF5E00] to-[#FFA800] text-[#0A0B0E]"
                      : "text-[#94A3B8] hover:text-[#F8FAFC]"
                  )}
                >
                  All Games
                </button>
                {availableGames.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSelectedGame(g)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                      selectedGame === g
                        ? "bg-gradient-to-r from-[#FF5E00] to-[#FFA800] text-[#0A0B0E]"
                        : "text-[#94A3B8] hover:text-[#F8FAFC]"
                    )}
                  >
                    Game {g}
                  </button>
                ))}
              </div>
            )}
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.06}>
          <section className="grid grid-cols-2 gap-3">
            <StatCard
              label="Total Points"
              value={filteredPoints.length}
              detail={selectedGame === "all" ? "Full match" : `Game ${selectedGame}`}
              icon={Activity}
              tone="slate"
            />
            <StatCard
              label="Points (A / B)"
              value={`${pointsA}–${pointsB}`}
              detail="Won share"
              icon={Award}
              tone="emerald"
            />
            <StatCard
              label={`Streak A`}
              value={`${streakA} pts`}
              detail={teamALabel}
              icon={Flame}
              tone="rose"
            />
            <StatCard
              label={`Streak B`}
              value={`${streakB} pts`}
              detail={teamBLabel}
              icon={Flame}
              tone="blue"
            />
          </section>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <MatchCharts
            match={match}
            teamALabel={teamALabel}
            teamBLabel={teamBLabel}
            selectedGame={selectedGame}
          />
        </ScrollReveal>

        <ScrollReveal delay={0.14}>
          <section className="grid grid-cols-2 gap-3">
            {[
              ...teamAPlayers.map((p) => ({
                player: p,
                team: "A" as const,
                pts: pointsA,
              })),
              ...teamBPlayers.map((p) => ({
                player: p,
                team: "B" as const,
                pts: pointsB,
              })),
            ].map(({ player, team, pts }) => (
              <div
                key={player.id}
                className="rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] p-4"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold text-white",
                      team === "A" ? "bg-[#b74c2c]" : "bg-[#0D9488]"
                    )}
                  >
                    {getInitials(player.name)}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#F8FAFC]">
                      {player.name}
                    </div>
                    <div className="text-[11px] font-medium text-[#94A3B8]">
                      Team {team} · {player.playingStyle}
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0]/[0.08] pt-3 text-xs">
                  <span className="text-[#94A3B8]">Team points won</span>
                  <span className="font-mono font-bold text-[#F8FAFC] tabular-nums">
                    {pts}
                  </span>
                </div>
              </div>
            ))}
          </section>
        </ScrollReveal>
      </div>
    </AppShell>
  );
}

export default function MatchAnalysisPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-[#050608]">
          <ShuttlecockLoader fullScreen size="md" label="Analyzing stats" />
        </div>
      }
    >
      <MatchAnalysisContent />
    </Suspense>
  );
}
