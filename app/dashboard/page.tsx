"use client";

import Link from "next/link";
import {
  Trophy,
  TrendingUp,
  TrendingDown,
  Users,
  Plus,
  Play,
  Activity,
  Radio,
  ArrowUpRight,
  ArrowRight,
  Clock,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { StatCard } from "@/components/dashboard/StatCard";
import { RecentMatches } from "@/components/dashboard/RecentMatches";
import { DashboardCharts } from "@/components/dashboard/DashboardCharts";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useRallyTrack } from "@/components/providers/RallyTrackProvider";
import { formatShortDate } from "@/lib/utils";
import { getTeamDisplayName } from "@/lib/scoring";

export default function DashboardPage() {
  const { matches, players, activities, playersById, playerStatsList } =
    useRallyTrack();

  const completedMatches = matches.filter((m) => m.status === "completed");
  const matchesWon = completedMatches.filter((m) => m.winner === "A").length;
  const matchesLost = completedMatches.filter((m) => m.winner === "B").length;
  const liveMatch = matches.find((m) => m.status === "live");
  const totalPoints = matches.reduce((sum, m) => sum + m.points.length, 0);

  return (
    <AppShell
      title="RallyTrack"
      subtitle="Badminton doubles tracker"
    >
      <div className="space-y-4">
        {/* Onboarding banner when workspace is empty */}
        {!liveMatch && players.length < 4 && matches.length === 0 && (
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-3xl border border-[#E2E8F0]/[0.08] bg-[#12141A] p-5">
              <div className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#FF5E00]/18 blur-3xl" />
              <div className="pointer-events-none absolute -left-14 -bottom-14 h-36 w-36 rounded-full bg-[#10B981]/12 blur-3xl" />
              <div className="relative space-y-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#FF5E00]/30 bg-[#FF5E00]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFB599]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FFA800]" />
                  Getting Started
                </span>
                <h2 className="font-display text-xl font-bold tracking-tight text-[#F8FAFC]">
                  Ready for your first match
                </h2>
                <p className="text-xs leading-relaxed text-[#94A3B8]">
                  Add at least 4 players ({players.length}/4 added), then launch
                  the tap-to-score live screen.
                </p>
                <Link
                  href="/players"
                  className="btn-amber inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Players ({players.length}/4)</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        )}

        {/* Live Match Banner */}
        {liveMatch && (
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-3xl border border-[#10B981]/25 bg-[#12141A] p-5">
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#10B981]/18 blur-3xl" />
              <div className="relative space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#10B981]/12 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#34D399] ring-1 ring-[#10B981]/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse" />
                  Live · Game {liveMatch.currentGame}
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold tracking-tight text-[#F8FAFC]">
                    {liveMatch.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    <span className="font-semibold text-[#FFB599]">
                      {getTeamDisplayName(liveMatch.teamAIds, playersById)}
                    </span>{" "}
                    vs{" "}
                    <span className="font-semibold text-[#34D399]">
                      {getTeamDisplayName(liveMatch.teamBIds, playersById)}
                    </span>{" "}
                    ·{" "}
                    <span className="font-mono font-bold text-[#F8FAFC] tabular-nums">
                      {liveMatch.scoreA}–{liveMatch.scoreB}
                    </span>
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <Link
                    href={`/matches/${liveMatch.id}/live`}
                    className="btn-amber inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs"
                  >
                    <Radio className="h-3.5 w-3.5" />
                    Tap to Score
                  </Link>
                  <Link
                    href={`/matches/${liveMatch.id}/analysis`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E2E8F0]/[0.1] bg-[#1A1D24] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC]"
                  >
                    Live Stats
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        )}

        {/* 2x2 Mobile KPI Grid */}
        <ScrollReveal delay={0.05}>
          <section className="grid grid-cols-2 gap-3">
            <StatCard
              label="Matches"
              value={matches.length}
              detail={`${totalPoints} pts logged`}
              icon={Trophy}
              tone="slate"
            />
            <StatCard
              label="Won"
              value={matchesWon}
              detail={
                completedMatches.length > 0
                  ? `${Math.round((matchesWon / completedMatches.length) * 100)}% win rate`
                  : "—"
              }
              icon={TrendingUp}
              tone="emerald"
            />
            <StatCard
              label="Lost"
              value={matchesLost}
              detail={`${completedMatches.length} done`}
              icon={TrendingDown}
              tone="rose"
            />
            <StatCard
              label="Players"
              value={players.length}
              detail="Active roster"
              icon={Users}
              tone="blue"
            />
          </section>
        </ScrollReveal>

        {/* Quick Start */}
        <ScrollReveal delay={0.08}>
          <div className="rounded-2xl border border-[#FF5E00]/25 bg-[#12141A] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF5E00] to-[#FFA800] text-[#0A0B0E]">
                <Play className="h-4 w-4 fill-current" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-sm font-bold text-[#F8FAFC]">
                  Quick Start Match
                </h2>
                <p className="truncate text-[11px] text-[#94A3B8]">
                  21-pt doubles · best of 3
                </p>
              </div>
            </div>
            <Link
              href="/matches/new"
              className="btn-amber shrink-0 rounded-full px-4 py-2 text-xs"
            >
              Start →
            </Link>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <RecentMatches
            matches={matches}
            playersById={playersById}
            limit={4}
          />
        </ScrollReveal>

        <ScrollReveal delay={0.13}>
          <DashboardCharts stats={playerStatsList} />
        </ScrollReveal>

        <ScrollReveal delay={0.16}>
          <div className="rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] overflow-hidden">
            <div className="flex items-center gap-2 border-b border-[#E2E8F0]/[0.08] px-4 py-3.5">
              <Activity className="h-4 w-4 text-[#FFA800]" />
              <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">
                Recent Activity
              </h2>
            </div>

            {activities.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#94A3B8]">
                No activity logged yet.
              </div>
            ) : (
              <ul className="divide-y divide-[#E2E8F0]/[0.06]">
                {activities.slice(0, 5).map((item) => (
                  <li key={item.id} className="px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-[#F8FAFC]">
                        {item.title}
                      </p>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-[#94A3B8]/70">
                        <Clock className="h-3 w-3" />
                        {formatShortDate(item.timestamp)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#94A3B8] leading-relaxed">
                      {item.description}
                    </p>
                    {item.matchId && (
                      <Link
                        href={`/matches/${item.matchId}`}
                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#FFB599]"
                      >
                        View match
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </ScrollReveal>
      </div>
    </AppShell>
  );
}
