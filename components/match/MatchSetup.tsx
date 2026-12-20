"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Play, AlertCircle, CheckCircle2, Users, Plus } from "lucide-react";
import type { Player } from "@/lib/types";
import { useRallyTrack } from "@/components/providers/RallyTrackProvider";
import { cn } from "@/lib/utils";

interface MatchSetupProps {
  players: Player[];
}

export function MatchSetup({ players }: MatchSetupProps) {
  const router = useRouter();
  const { createMatch } = useRallyTrack();

  const [title, setTitle] = useState("Evening Doubles Match");
  const [venue, setVenue] = useState("Court 1");
  const [teamA1, setTeamA1] = useState(players[0]?.id ?? "");
  const [teamA2, setTeamA2] = useState(players[1]?.id ?? "");
  const [teamB1, setTeamB1] = useState(players[2]?.id ?? "");
  const [teamB2, setTeamB2] = useState(players[3]?.id ?? "");
  const [error, setError] = useState<string | null>(null);

  const selectedIds = [teamA1, teamA2, teamB1, teamB2].filter(Boolean);
  const uniqueSelected = new Set(selectedIds);
  const hasDuplicates = uniqueSelected.size !== selectedIds.length;
  const allFilled = selectedIds.length === 4;

  const findPlayer = (id: string) => players.find((p) => p.id === id);

  const isDisabledForSlot = (candidateId: string, currentValue: string) => {
    if (candidateId === currentValue) return false;
    return selectedIds.includes(candidateId);
  };

  const handleStart = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter a match title.");
      return;
    }
    if (!allFilled) {
      setError("Please select two players for Team A and two players for Team B.");
      return;
    }
    if (hasDuplicates) {
      setError("Each player can only be selected once across both teams.");
      return;
    }

    setError(null);
    const created = createMatch({
      title: title.trim(),
      venue: venue.trim() || "Court 1",
      teamAIds: [teamA1, teamA2],
      teamBIds: [teamB1, teamB2],
    });
    router.push(`/matches/${created.id}/live`);
  };

  const renderSelect = (
    id: string,
    label: string,
    value: string,
    onChange: (val: string) => void
  ) => (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-medium text-[#94A3B8] mb-1.5"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setError(null);
        }}
        className="w-full rounded-xl border border-[#E2E8F0]/[0.1] bg-[#1A1D24] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#FF5E00] focus:outline-none focus:ring-2 focus:ring-[#FF5E00]/20"
      >
        <option value="" className="bg-[#12141A]">Select player...</option>
        {players.map((player) => {
          const disabled = isDisabledForSlot(player.id, value);
          return (
            <option
              key={player.id}
              value={player.id}
              disabled={disabled}
              className="bg-[#12141A]"
            >
              {player.name} — {player.playingStyle}
              {disabled ? " (already selected)" : ""}
            </option>
          );
        })}
      </select>
    </div>
  );

  const pA1 = findPlayer(teamA1);
  const pA2 = findPlayer(teamA2);
  const pB1 = findPlayer(teamB1);
  const pB2 = findPlayer(teamB2);

  if (players.length < 4) {
    return (
      <div className="rounded-3xl border border-[#FDA600]/25 bg-[#12141A] p-8 text-center">
        <Users className="mx-auto h-9 w-9 text-[#FDA600]" />
        <h2 className="font-display mt-3 text-base font-bold text-[#F8FAFC]">
          Need at least 4 registered players
        </h2>
        <p className="mt-1 text-xs text-[#94A3B8]">
          You currently have {players.length}{" "}
          {players.length === 1 ? "player" : "players"}. A doubles match requires
          two players on each side.
        </p>
        <Link
          href="/players"
          className="btn-amber mt-5 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs"
        >
          <Plus className="h-4 w-4" />
          Go to Players to Add Roster
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleStart} className="space-y-4">
      {/* Match Details */}
      <div className="rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] p-4">
        <h2 className="font-display text-sm font-bold text-[#F8FAFC]">
          Match Details
        </h2>
        <p className="mt-0.5 text-[11px] text-[#94A3B8]">
          Best of 3 games to 21 points (win by 2, cap 30).
        </p>

        <div className="mt-3.5 space-y-3">
          <div>
            <label
              htmlFor="match-title"
              className="block text-xs font-semibold text-[#F8FAFC]/80 mb-1.5"
            >
              Match Title
            </label>
            <input
              id="match-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Friday League — Court 1"
              className="w-full rounded-xl border border-[#E2E8F0]/[0.1] bg-[#1A1D24] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50 focus:border-[#FF5E00] focus:outline-none focus:ring-2 focus:ring-[#FF5E00]/20"
            />
          </div>

          <div>
            <label
              htmlFor="match-venue"
              className="block text-xs font-semibold text-[#F8FAFC]/80 mb-1.5"
            >
              Court / Venue
            </label>
            <input
              id="match-venue"
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g. Court 1"
              className="w-full rounded-xl border border-[#E2E8F0]/[0.1] bg-[#1A1D24] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50 focus:border-[#FF5E00] focus:outline-none focus:ring-2 focus:ring-[#FF5E00]/20"
            />
          </div>
        </div>
      </div>

      {/* Team Pickers */}
      <div className="space-y-3.5">
        <div className="rounded-2xl border border-[#FF5E00]/28 bg-[#12141A] p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#FF5E00] to-[#FFA800]" />
            <h3 className="font-display text-sm font-bold text-[#F8FAFC]">
              Team A
            </h3>
            <span className="ml-auto rounded-full bg-[#FF5E00]/14 px-2.5 py-0.5 text-[10px] font-semibold text-[#FFB599]">
              Amber
            </span>
          </div>
          <div className="space-y-3">
            {renderSelect("team-a-1", "Player 1", teamA1, setTeamA1)}
            {renderSelect("team-a-2", "Player 2", teamA2, setTeamA2)}
          </div>
        </div>

        <div className="rounded-2xl border border-[#10B981]/28 bg-[#12141A] p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
            <h3 className="font-display text-sm font-bold text-[#F8FAFC]">
              Team B
            </h3>
            <span className="ml-auto rounded-full bg-[#10B981]/14 px-2.5 py-0.5 text-[10px] font-semibold text-[#34D399]">
              Emerald
            </span>
          </div>
          <div className="space-y-3">
            {renderSelect("team-b-1", "Player 1", teamB1, setTeamB1)}
            {renderSelect("team-b-2", "Player 2", teamB2, setTeamB2)}
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-[#FF5E00]/12 px-4 py-3 text-xs font-medium text-[#FFB599] ring-1 ring-[#FF5E00]/30">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Preview & Start CTA */}
      <div className="rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-sm font-bold text-[#F8FAFC]">
            Preview
          </h2>
          {allFilled && !hasDuplicates && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#34D399]">
              <CheckCircle2 className="h-3 w-3" />
              Ready
            </span>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl bg-[#0A0B0E] p-2.5 ring-1 ring-[#E2E8F0]/[0.08]">
          <div className="grid grid-cols-1 gap-2">
            <div className="rounded-xl border border-[#FF7A00]/30 bg-[radial-gradient(ellipse_at_top_left,#e26619_0%,#7a2d0a_72%,#260e05_100%)] px-3 py-2.5 text-center">
              <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffd8c7]">
                {pA1 && pA2
                  ? `${pA1.name.split(" ")[0]} / ${pA2.name.split(" ")[0]}`
                  : "TEAM A"}
              </div>
              <div className="font-mono mt-0.5 text-xl font-bold text-[#F8FAFC] tabular-nums">
                0
              </div>
            </div>
            <div className="mx-2 border-t border-dashed border-white/20" />
            <div className="rounded-xl border border-[#10B981]/25 bg-[radial-gradient(ellipse_at_top_left,#22a07a_0%,#114c3e_72%,#071f1b_100%)] px-3 py-2.5 text-center">
              <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#bbf7e2]">
                {pB1 && pB2
                  ? `${pB1.name.split(" ")[0]} / ${pB2.name.split(" ")[0]}`
                  : "TEAM B"}
              </div>
              <div className="font-mono mt-0.5 text-xl font-bold text-[#F8FAFC] tabular-nums">
                0
              </div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={!allFilled || hasDuplicates}
          className={cn(
            "mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-3.5 text-sm font-semibold transition-all",
            allFilled && !hasDuplicates
              ? "btn-amber"
              : "bg-[#1A1D24] text-[#94A3B8]/50 cursor-not-allowed"
          )}
        >
          <Play className="h-4 w-4 fill-current" />
          Start Match
        </button>
      </div>
    </form>
  );
}
