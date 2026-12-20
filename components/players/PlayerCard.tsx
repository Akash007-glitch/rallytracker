"use client";

import { Pencil, Trash2, Award } from "lucide-react";
import type { PlayerStats } from "@/lib/types";
import { getInitials } from "@/lib/utils";

interface PlayerCardProps {
  stats: PlayerStats;
  onEdit: (stats: PlayerStats) => void;
  onDelete: (stats: PlayerStats) => void;
}

export function PlayerCard({ stats, onEdit, onDelete }: PlayerCardProps) {
  const { player, matchesPlayed, wins, losses, winRate, totalPointsWonWithTeam } =
    stats;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] p-5 transition-all duration-200 hover:border-[#FF5E00]/35 hover:bg-[#151821]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-bold text-white shadow-sm ring-1 ring-white/15"
              style={{ backgroundColor: player.avatarColor }}
            >
              {getInitials(player.name)}
            </span>
            <div className="min-w-0">
              <h3 className="font-display truncate text-sm font-semibold text-[#F8FAFC]">
                {player.name}
              </h3>
              <p className="truncate text-xs text-[#94A3B8]">
                {player.playingStyle}
                {player.nickname ? ` · "${player.nickname}"` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(stats)}
              aria-label={`Edit ${player.name}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#1A1D24] hover:text-[#F8FAFC] transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(stats)}
              aria-label={`Delete ${player.name}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#FF5E00]/15 hover:text-[#FFB599] transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-medium">
          <span className="rounded-full bg-[#1A1D24] px-2.5 py-0.5 capitalize text-[#94A3B8] ring-1 ring-[#E2E8F0]/[0.08]">
            {player.handedness}-handed
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/12 px-2.5 py-0.5 font-mono text-[#34D399] ring-1 ring-[#10B981]/25 tabular-nums">
            <Award className="h-3 w-3" />
            {totalPointsWonWithTeam} pts
          </span>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-[#E2E8F0]/[0.08]">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-[#1A1D24] py-2">
            <div className="font-mono text-base font-bold text-[#F8FAFC] tabular-nums">
              {matchesPlayed}
            </div>
            <div className="text-[11px] text-[#94A3B8]">Played</div>
          </div>
          <div className="rounded-xl bg-[#10B981]/10 py-2 ring-1 ring-[#10B981]/20">
            <div className="font-mono text-base font-bold text-[#34D399] tabular-nums">
              {wins}
            </div>
            <div className="text-[11px] text-[#34D399]/80">Wins</div>
          </div>
          <div className="rounded-xl bg-[#1A1D24] py-2">
            <div className="font-mono text-base font-bold text-[#F8FAFC] tabular-nums">
              {winRate}%
            </div>
            <div className="text-[11px] text-[#94A3B8]">Win Rate</div>
          </div>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px] text-[#94A3B8] mb-1.5">
            <span className="font-mono">
              {wins}W – {losses}L
            </span>
            <span className="font-mono font-semibold text-[#F8FAFC] tabular-nums">
              {winRate}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1A1D24]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FF5E00] to-[#10B981] transition-all duration-500"
              style={{ width: `${winRate}%` }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
