"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  Radio,
  Clock,
  Calendar,
  MapPin,
  Trophy,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Scoreboard } from "@/components/match/Scoreboard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ShuttlecockLoader } from "@/components/ui/ShuttlecockLoader";
import { useRallyTrack } from "@/components/providers/RallyTrackProvider";
import { cn, formatRelativeDate, formatTimer } from "@/lib/utils";
import type { Player } from "@/lib/types";

function MatchDetailContent() {
  const params = useParams<{ id: string }>();
  const matchId = params?.id ?? "";
  const { getMatchById, playersById, hydrated } = useRallyTrack();
  const match = getMatchById(matchId);

  if (!hydrated) {
    return (
      <AppShell title="Match Overview">
        <ShuttlecockLoader size="md" label="Loading match" className="py-24" />
      </AppShell>
    );
  }

  if (!match) {
    return (
      <AppShell title="Match Not Found">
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

  return (
    <AppShell
      title={match.title}
      subtitle="Match overview, game results, and scoring history"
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
            href={`/matches/${match.id}/analysis`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0]/[0.1] bg-[#1A1D24] px-4 py-2 text-xs font-semibold text-[#F8FAFC] hover:bg-[#222630]"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Analysis
          </Link>
        </div>
      }
    >
      <div className="space-y-6">
        <ScrollReveal>
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0]/[0.08] bg-[#12141A] px-3 py-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#94A3B8]" />
              {formatRelativeDate(match.createdAt)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0]/[0.08] bg-[#12141A] px-3 py-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#94A3B8]" />
              {match.venue}
            </span>
            <span className="font-mono inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0]/[0.08] bg-[#12141A] px-3 py-1.5 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-[#FFA800]" />
              {formatTimer(match.elapsedSec)}
            </span>
            <span className="font-mono inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/25 bg-[#10B981]/10 px-3 py-1.5 text-[#34D399] tabular-nums">
              <Trophy className="h-3.5 w-3.5" />
              {match.points.length} points logged
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.05}>
          <Scoreboard
            match={match}
            teamAPlayers={teamAPlayers}
            teamBPlayers={teamBPlayers}
          />
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] overflow-hidden">
            <div className="border-b border-[#E2E8F0]/[0.08] px-5 py-4">
              <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">
                Game-by-Game Results
              </h2>
            </div>

            {match.completedGames.length === 0 && match.status !== "completed" ? (
              <div className="p-6 text-center text-xs text-[#94A3B8]">
                Game 1 is currently in progress ({match.scoreA}–{match.scoreB}).
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0]/[0.08] bg-[#1A1D24]/60 text-[11px] font-semibold uppercase tracking-wide text-[#94A3B8]">
                      <th className="px-5 py-3">Game</th>
                      <th className="px-5 py-3">Team A</th>
                      <th className="px-5 py-3">Team B</th>
                      <th className="px-5 py-3">Winner</th>
                      <th className="px-5 py-3">Points</th>
                      <th className="px-5 py-3 text-right">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]/[0.06]">
                    {match.completedGames.map((game) => (
                      <tr
                        key={game.gameNumber}
                        className="hover:bg-[#1A1D24]/40"
                      >
                        <td className="px-5 py-3 font-semibold text-[#F8FAFC]">
                          Game {game.gameNumber}
                        </td>
                        <td
                          className={cn(
                            "font-mono px-5 py-3 tabular-nums font-semibold",
                            game.winner === "A"
                              ? "text-[#FFB599]"
                              : "text-[#94A3B8]"
                          )}
                        >
                          {game.scoreA}
                        </td>
                        <td
                          className={cn(
                            "font-mono px-5 py-3 tabular-nums font-semibold",
                            game.winner === "B"
                              ? "text-[#34D399]"
                              : "text-[#94A3B8]"
                          )}
                        >
                          {game.scoreB}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                              game.winner === "A"
                                ? "bg-[#FF5E00]/15 text-[#FFB599]"
                                : "bg-[#10B981]/15 text-[#34D399]"
                            )}
                          >
                            Team {game.winner}
                          </span>
                        </td>
                        <td className="font-mono px-5 py-3 tabular-nums text-[#94A3B8]">
                          {game.pointsCount}
                        </td>
                        <td className="font-mono px-5 py-3 text-right tabular-nums text-[#94A3B8]">
                          {formatTimer(game.durationSec)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.14}>
          <div className="rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E2E8F0]/[0.08] px-5 py-4">
              <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">
                Latest Points
              </h2>
              <Link
                href={`/matches/${match.id}/analysis`}
                className="text-xs font-semibold text-[#FFB599] hover:text-[#FFA800]"
              >
                Open analysis →
              </Link>
            </div>

            {match.points.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#94A3B8]">
                No points scored yet. Open Live Score to start tracking.
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0]/[0.06]">
                {[...match.points]
                  .reverse()
                  .slice(0, 10)
                  .map((pt) => (
                    <div
                      key={pt.id}
                      className="flex items-center justify-between gap-3 px-5 py-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold text-[#94A3B8] tabular-nums">
                          G{pt.gameNumber}·#{pt.pointNumber}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 font-semibold",
                            pt.winner === "A"
                              ? "bg-[#FF5E00]/14 text-[#FFB599]"
                              : "bg-[#10B981]/14 text-[#34D399]"
                          )}
                        >
                          Team {pt.winner} point
                        </span>
                      </div>
                      <span className="font-mono font-semibold text-[#F8FAFC] tabular-nums">
                        {pt.scoreAfterA} – {pt.scoreAfterB}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </ScrollReveal>
      </div>
    </AppShell>
  );
}

export default function MatchDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-[#050608]">
          <ShuttlecockLoader fullScreen size="md" label="Loading match" />
        </div>
      }
    >
      <MatchDetailContent />
    </Suspense>
  );
}
