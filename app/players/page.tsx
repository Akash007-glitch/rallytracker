"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlayerCard } from "@/components/players/PlayerCard";
import {
  PlayerModal,
  type PlayerFormValues,
} from "@/components/players/PlayerModal";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useRallyTrack } from "@/components/providers/RallyTrackProvider";
import type { Player, PlayerStats } from "@/lib/types";

export default function PlayersPage() {
  const { playerStatsList, addPlayer, updatePlayer, deletePlayer } =
    useRallyTrack();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "winRate" | "matches">("winRate");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const filteredPlayers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = playerStatsList.filter(({ player }) => {
      if (!q) return true;
      return (
        player.name.toLowerCase().includes(q) ||
        player.playingStyle.toLowerCase().includes(q) ||
        (player.nickname?.toLowerCase().includes(q) ?? false)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "winRate") return b.winRate - a.winRate || b.wins - a.wins;
      if (sortBy === "matches") return b.matchesPlayed - a.matchesPlayed;
      return a.player.name.localeCompare(b.player.name);
    });
  }, [playerStatsList, searchQuery, sortBy]);

  const handleOpenAdd = () => {
    setEditingPlayer(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (stats: PlayerStats) => {
    setEditingPlayer(stats.player);
    setModalOpen(true);
  };

  const handleDelete = (stats: PlayerStats) => {
    if (!window.confirm(`Remove ${stats.player.name} from the roster?`)) return;
    const result = deletePlayer(stats.player.id);
    if (!result.ok) {
      setFeedback({
        type: "error",
        message: result.reason ?? "Could not delete player.",
      });
      return;
    }
    setFeedback({
      type: "success",
      message: `${stats.player.name} removed from roster.`,
    });
  };

  const handleSubmit = (values: PlayerFormValues) => {
    if (editingPlayer) {
      updatePlayer(editingPlayer.id, values);
      setFeedback({ type: "success", message: `Updated ${values.name}.` });
    } else {
      addPlayer(values);
      setFeedback({
        type: "success",
        message: `Added ${values.name} to the roster.`,
      });
    }
  };

  return (
    <AppShell
      title="Players"
      subtitle="Manage doubles roster profiles, win records, and points won"
      headerActions={
        <button
          type="button"
          onClick={handleOpenAdd}
          className="btn-amber inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Add Player</span>
        </button>
      }
    >
      <div className="space-y-6">
        {feedback && (
          <div
            className={`flex items-center justify-between rounded-2xl px-4 py-3 text-xs font-medium ring-1 ${
              feedback.type === "error"
                ? "bg-[#FF5E00]/12 text-[#FFB599] ring-[#FF5E00]/30"
                : "bg-[#10B981]/12 text-[#34D399] ring-[#10B981]/25"
            }`}
          >
            <span>{feedback.message}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="ml-4 font-semibold underline-offset-2 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Toolbar */}
        <ScrollReveal>
          <div className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] p-3.5">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by player name, nickname, or style..."
                className="w-full rounded-xl border border-[#E2E8F0]/[0.08] bg-[#1A1D24] py-2 pl-10 pr-3 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#FF5E00] focus:outline-none focus:ring-2 focus:ring-[#FF5E00]/20"
              />
            </div>

            <div className="flex items-center gap-3">
              <label
                htmlFor="sort-players"
                className="text-xs font-medium text-[#94A3B8]"
              >
                Sort by
              </label>
              <select
                id="sort-players"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "name" | "winRate" | "matches")
                }
                className="rounded-xl border border-[#E2E8F0]/[0.1] bg-[#1A1D24] px-3 py-2 text-xs font-medium text-[#F8FAFC] focus:border-[#FF5E00] focus:outline-none focus:ring-2 focus:ring-[#FF5E00]/20"
              >
                <option value="winRate" className="bg-[#12141A]">Win Rate</option>
                <option value="matches" className="bg-[#12141A]">Matches Played</option>
                <option value="name" className="bg-[#12141A]">Name (A–Z)</option>
              </select>
            </div>
          </div>
        </ScrollReveal>

        {/* Grid */}
        {filteredPlayers.length === 0 ? (
          <ScrollReveal delay={0.05}>
            <div className="rounded-2xl border border-dashed border-[#E2E8F0]/[0.14] bg-[#12141A] p-12 text-center">
              <Users className="mx-auto h-9 w-9 text-[#94A3B8]/50" />
              <h3 className="font-display mt-3 text-sm font-semibold text-[#F8FAFC]">
                No players found
              </h3>
              <p className="mt-1 text-xs text-[#94A3B8]">
                {searchQuery
                  ? "Try clearing your search query or add a new player."
                  : "Add your first doubles players to start tracking matches."}
              </p>
              <button
                type="button"
                onClick={handleOpenAdd}
                className="btn-amber mt-5 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Player
              </button>
            </div>
          </ScrollReveal>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {filteredPlayers.map((stats, idx) => (
              <ScrollReveal key={stats.player.id} delay={Math.min(idx * 0.04, 0.2)}>
                <PlayerCard
                  stats={stats}
                  onEdit={handleOpenEdit}
                  onDelete={handleDelete}
                />
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>

      <PlayerModal
        open={modalOpen}
        editingPlayer={editingPlayer}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />
    </AppShell>
  );
}
