"use client";

import Link from "next/link";
import { ArrowRight, BarChart3, Radio, PauseCircle } from "lucide-react";
import type { Match, Player } from "@/lib/types";
import { formatGamesSummary, getTeamDisplayName } from "@/lib/scoring";
import { cn, formatShortDate } from "@/lib/utils";

interface RecentMatchesProps {
  matches: Match[];
  playersById: Map<string, Player>;
  limit?: number;
}

export function RecentMatches({
  matches,
  playersById,
  limit = 5,
}: RecentMatchesProps) {
  const visible = matches.slice(0, limit);

  if (visible.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#E2E8F0]/[0.14] bg-[#12141A] p-10 text-center">
        <p className="font-display text-sm font-semibold text-[#F8FAFC]">
          No matches recorded yet
        </p>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Start a new doubles match to see live scores and match history here.
        </p>
        <Link
          href="/matches/new"
          className="btn-amber mt-5 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs"
        >
          <span>Start First Match</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#E2E8F0]/[0.08] px-5 py-4">
        <div>
          <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">
            Recent Matches
          </h2>
          <p className="text-xs text-[#94A3B8]">
            Latest live, paused, and completed doubles sessions
          </p>
        </div>
        <Link
          href="/matches"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFB599] hover:text-[#FFA800] transition-colors"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-[#E2E8F0]/[0.06]">
        {visible.map((match) => {
          const teamA = getTeamDisplayName(match.teamAIds, playersById);
          const teamB = getTeamDisplayName(match.teamBIds, playersById);
          const isLive = match.status === "live";
          const isPaused = match.status === "paused";
          const targetHref =
            isLive || isPaused
              ? `/matches/${match.id}/live`
              : `/matches/${match.id}/analysis`;

          return (
            <div
              key={match.id}
              className="flex flex-col gap-3 px-4 py-3.5 transition-colors active:bg-[#1A1D24]/60"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/matches/${match.id}`}
                    className="truncate text-sm font-semibold text-[#F8FAFC] hover:text-[#FFB599] transition-colors"
                  >
                    {match.title}
                  </Link>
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
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#94A3B8]">
                  <span
                    className={cn(
                      "font-medium",
                      match.winner === "A" && "text-[#FFB599] font-semibold"
                    )}
                  >
                    {teamA}
                  </span>
                  <span className="text-[#94A3B8]/50">vs</span>
                  <span
                    className={cn(
                      "font-medium",
                      match.winner === "B" && "text-[#34D399] font-semibold"
                    )}
                  >
                    {teamB}
                  </span>
                  <span className="text-[#94A3B8]/40">•</span>
                  <span>{formatShortDate(match.createdAt)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <div className="text-left sm:text-right">
                  <div className="font-mono text-sm font-bold text-[#F8FAFC] tabular-nums">
                    {match.gamesWonA} – {match.gamesWonB}
                  </div>
                  <div className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
                    {formatGamesSummary(match)}
                  </div>
                </div>

                <Link
                  href={targetHref}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all",
                    isLive || isPaused
                      ? "btn-amber"
                      : "border border-[#E2E8F0]/[0.1] bg-[#1A1D24] text-[#F8FAFC] hover:bg-[#222630]"
                  )}
                >
                  {isLive || isPaused ? (
                    <>
                      <Radio className="h-3.5 w-3.5" />
                      {isLive ? "Score" : "Resume"}
                    </>
                  ) : (
                    <>
                      <BarChart3 className="h-3.5 w-3.5" />
                      Analysis
                    </>
                  )}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
