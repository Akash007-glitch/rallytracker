"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Radio,
  BarChart3,
  PauseCircle,
  Trophy,
  Trash2,
  Eye,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useRallyTrack } from "@/components/providers/RallyTrackProvider";
import { formatGamesSummary, getTeamDisplayName } from "@/lib/scoring";
import { cn, formatRelativeDate, formatTimer } from "@/lib/utils";
import type { MatchStatus } from "@/lib/types";

export default function MatchesPage() {
  const { matches, playersById, deleteMatch } = useRallyTrack();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | MatchStatus>("all");
  const [resultFilter, setResultFilter] = useState<"all" | "teamA" | "teamB">("all");

  const filteredMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return matches.filter((match) => {
      if (statusFilter !== "all" && match.status !== statusFilter) return false;
      if (resultFilter === "teamA" && match.winner !== "A") return false;
      if (resultFilter === "teamB" && match.winner !== "B") return false;

      if (!q) return true;
      const teamA = getTeamDisplayName(match.teamAIds, playersById).toLowerCase();
      const teamB = getTeamDisplayName(match.teamBIds, playersById).toLowerCase();
      return (
        match.title.toLowerCase().includes(q) ||
        match.venue.toLowerCase().includes(q) ||
        teamA.includes(q) ||
        teamB.includes(q)
      );
    });
  }, [matches, playersById, searchQuery, statusFilter, resultFilter]);

  return (
    <AppShell
      title="Matches"
      subtitle="Browse match history, resume live sessions, or inspect post-match analytics"
      headerActions={
        <Link
          href="/matches/new"
          className="btn-amber inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>New Match</span>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Filter bar */}
        <ScrollReveal>
          <div className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] p-3.5">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search match title, player, or venue..."
                className="w-full rounded-xl border border-[#E2E8F0]/[0.08] bg-[#1A1D24] py-2 pl-10 pr-3 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#FF5E00] focus:outline-none focus:ring-2 focus:ring-[#FF5E00]/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex rounded-xl bg-[#1A1D24] p-1 ring-1 ring-[#E2E8F0]/[0.06]">
                {(["all", "live", "paused", "completed"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-all",
                      statusFilter === status
                        ? "bg-gradient-to-r from-[#FF5E00] to-[#FFA800] text-[#0A0B0E]"
                        : "text-[#94A3B8] hover:text-[#F8FAFC]"
                    )}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <select
                aria-label="Filter by result"
                value={resultFilter}
                onChange={(e) =>
                  setResultFilter(e.target.value as "all" | "teamA" | "teamB")
                }
                className="rounded-xl border border-[#E2E8F0]/[0.1] bg-[#1A1D24] px-3 py-2 text-xs font-medium text-[#F8FAFC] focus:border-[#FF5E00] focus:outline-none"
              >
                <option value="all" className="bg-[#12141A]">All results</option>
                <option value="teamA" className="bg-[#12141A]">Team A Won</option>
                <option value="teamB" className="bg-[#12141A]">Team B Won</option>
              </select>
            </div>
          </div>
        </ScrollReveal>

        {/* Match List */}
        {filteredMatches.length === 0 ? (
          <ScrollReveal delay={0.05}>
            <div className="rounded-2xl border border-dashed border-[#E2E8F0]/[0.14] bg-[#12141A] p-12 text-center">
              <Trophy className="mx-auto h-9 w-9 text-[#94A3B8]/50" />
              <h3 className="font-display mt-3 text-sm font-semibold text-[#F8FAFC]">
                No matches yet
              </h3>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Adjust your filters or start a new doubles match.
              </p>
              <Link
                href="/matches/new"
                className="btn-amber mt-5 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                New Match
              </Link>
            </div>
          </ScrollReveal>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredMatches.map((match, idx) => {
              const teamA = getTeamDisplayName(match.teamAIds, playersById);
              const teamB = getTeamDisplayName(match.teamBIds, playersById);
              const isLive = match.status === "live";
              const isPaused = match.status === "paused";

              return (
                <ScrollReveal key={match.id} delay={Math.min(idx * 0.04, 0.2)}>
                  <article className="rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] p-5 transition-all hover:border-[#FF5E00]/30 hover:bg-[#151821]">
                    <div className="flex flex-col gap-3.5">
                      <div className="min-w-0 space-y-2.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                              isLive &&
                                "bg-[#10B981]/12 text-[#34D399] ring-1 ring-[#10B981]/25",
                              isPaused &&
                                "bg-[#FDA600]/12 text-[#FDA600] ring-1 ring-[#FDA600]/25",
                              !isLive &&
                                !isPaused &&
                                "bg-[#1A1D24] text-[#94A3B8] ring-1 ring-[#E2E8F0]/[0.08]"
                            )}
                          >
                            {isLive && <Radio className="h-3 w-3 animate-pulse" />}
                            {isPaused && <PauseCircle className="h-3 w-3" />}
                            {isLive ? "Live" : isPaused ? "Paused" : "Completed"}
                          </span>
                          <span className="font-mono text-xs text-[#94A3B8]/80">
                            {formatRelativeDate(match.createdAt)}
                          </span>
                          <span className="text-xs text-[#94A3B8]/40">•</span>
                          <span className="text-xs text-[#94A3B8]">{match.venue}</span>
                        </div>

                        <Link
                          href={`/matches/${match.id}`}
                          className="font-display block truncate text-base font-bold text-[#F8FAFC] hover:text-[#FFB599] transition-colors"
                        >
                          {match.title}
                        </Link>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#FF6A1A]" />
                            <span
                              className={cn(
                                "font-medium text-[#F8FAFC]/85",
                                match.winner === "A" &&
                                  "font-semibold text-[#FFB599]"
                              )}
                            >
                              {teamA}
                            </span>
                            {match.winner === "A" && (
                              <span className="rounded-md bg-[#FF5E00]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#FFB599]">
                                WIN
                              </span>
                            )}
                          </div>

                          <span className="text-xs font-medium text-[#94A3B8]/60">
                            vs
                          </span>

                          <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
                            <span
                              className={cn(
                                "font-medium text-[#F8FAFC]/85",
                                match.winner === "B" &&
                                  "font-semibold text-[#34D399]"
                              )}
                            >
                              {teamB}
                            </span>
                            {match.winner === "B" && (
                              <span className="rounded-md bg-[#10B981]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#34D399]">
                                WIN
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 border-t border-[#E2E8F0]/[0.08] pt-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-mono text-xl font-bold tracking-tight text-[#F8FAFC] tabular-nums">
                            {match.gamesWonA} – {match.gamesWonB}
                          </div>
                          <div className="text-right">
                            <div className="font-mono text-xs font-medium text-[#94A3B8] tabular-nums">
                              {formatGamesSummary(match)}
                            </div>
                            <div className="font-mono text-[10px] text-[#94A3B8]/70 tabular-nums">
                              {match.points.length} pts · {formatTimer(match.elapsedSec)}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/matches/${match.id}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0]/[0.1] bg-[#1A1D24] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] hover:bg-[#222630] transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </Link>

                          {(isLive || isPaused) && (
                            <Link
                              href={`/matches/${match.id}/live`}
                              className="btn-amber inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs"
                            >
                              <Radio className="h-3.5 w-3.5" />
                              {isLive ? "Live Score" : "Resume"}
                            </Link>
                          )}

                          <Link
                            href={`/matches/${match.id}/analysis`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0]/[0.1] bg-[#1A1D24] px-3.5 py-2 text-xs font-semibold text-[#94A3B8] hover:bg-[#222630] hover:text-[#F8FAFC] transition-colors"
                          >
                            <BarChart3 className="h-3.5 w-3.5" />
                            Analysis
                          </Link>

                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete "${match.title}"?`)) {
                                deleteMatch(match.id);
                              }
                            }}
                            aria-label={`Delete ${match.title}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#FF5E00]/15 hover:text-[#FFB599] transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
