"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { z } from "zod";
import type { Player, PlayingStyle } from "@/lib/types";
import { cn, getInitials } from "@/lib/utils";

const PLAYING_STYLES: PlayingStyle[] = [
  "Aggressive Attacker",
  "Net Specialist",
  "All-Rounder",
  "Defensive Tactician",
];

const AVATAR_COLORS = [
  "#FF5E00",
  "#FDA600",
  "#10B981",
  "#0D9488",
  "#2563EB",
  "#6366F1",
  "#E11D48",
  "#334155",
];

const playerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(48, "Name must be under 48 characters."),
  nickname: z
    .string()
    .trim()
    .max(20, "Nickname must be under 20 characters.")
    .optional(),
  handedness: z.enum(["right", "left"]),
  playingStyle: z.enum([
    "Aggressive Attacker",
    "Net Specialist",
    "All-Rounder",
    "Defensive Tactician",
  ]),
  avatarColor: z.string().min(4),
});

export type PlayerFormValues = z.infer<typeof playerSchema>;

interface PlayerModalProps {
  open: boolean;
  editingPlayer: Player | null;
  onClose: () => void;
  onSubmit: (values: PlayerFormValues) => void;
}

export function PlayerModal({
  open,
  editingPlayer,
  onClose,
  onSubmit,
}: PlayerModalProps) {
  if (!open) return null;

  return (
    <PlayerModalInner
      key={editingPlayer?.id ?? "new-player"}
      editingPlayer={editingPlayer}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}

function PlayerModalInner({
  editingPlayer,
  onClose,
  onSubmit,
}: Omit<PlayerModalProps, "open">) {
  const [name, setName] = useState(editingPlayer?.name ?? "");
  const [nickname, setNickname] = useState(editingPlayer?.nickname ?? "");
  const [handedness, setHandedness] = useState<"right" | "left">(
    editingPlayer?.handedness ?? "right"
  );
  const [playingStyle, setPlayingStyle] = useState<PlayingStyle>(
    editingPlayer?.playingStyle ?? "All-Rounder"
  );
  const [avatarColor, setAvatarColor] = useState(
    editingPlayer?.avatarColor ?? AVATAR_COLORS[0]
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = playerSchema.safeParse({
      name,
      nickname: nickname || undefined,
      handedness,
      playingStyle,
      avatarColor,
    });

    if (!result.success) {
      setError(
        result.error.issues[0]?.message ?? "Please check player details."
      );
      return;
    }

    onSubmit(result.data);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 mx-auto flex max-w-[480px] items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border-t border-x border-[#E2E8F0]/[0.1] bg-[#12141A] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl">
        {/* Native bottom sheet drag handle */}
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2
              id="player-modal-title"
              className="font-display text-base font-bold text-[#F8FAFC]"
            >
              {editingPlayer ? "Edit Player" : "Add New Player"}
            </h2>
            <p className="text-xs text-[#94A3B8]">
              {editingPlayer
                ? "Update player profile and doubles play style."
                : "Register a player to your doubles roster."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#1A1D24] hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Avatar Preview */}
        <div className="mt-5 flex items-center gap-3.5 rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#1A1D24] p-3.5">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-bold text-white shadow-xs transition-colors"
            style={{ backgroundColor: avatarColor }}
          >
            {getInitials(name || "Player")}
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-[#F8FAFC]">
              {name.trim() || "Player Name"}
            </div>
            <div className="text-xs text-[#94A3B8]">
              {playingStyle} · {handedness}-handed
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="player-name"
              className="block text-xs font-semibold text-[#F8FAFC]/80 mb-1.5"
            >
              Full Name
            </label>
            <input
              id="player-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rohan Verma"
              autoFocus
              className="w-full rounded-xl border border-[#E2E8F0]/[0.1] bg-[#1A1D24] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50 focus:border-[#FF5E00] focus:outline-none focus:ring-2 focus:ring-[#FF5E00]/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="player-nickname"
                className="block text-xs font-semibold text-[#F8FAFC]/80 mb-1.5"
              >
                Nickname (optional)
              </label>
              <input
                id="player-nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="e.g. RV"
                className="w-full rounded-xl border border-[#E2E8F0]/[0.1] bg-[#1A1D24] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50 focus:border-[#FF5E00] focus:outline-none focus:ring-2 focus:ring-[#FF5E00]/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F8FAFC]/80 mb-1.5">
                Handedness
              </label>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#1A1D24] p-1 ring-1 ring-[#E2E8F0]/[0.08]">
                {(["right", "left"] as const).map((hand) => (
                  <button
                    key={hand}
                    type="button"
                    onClick={() => setHandedness(hand)}
                    className={cn(
                      "rounded-lg py-1.5 text-xs font-semibold capitalize transition-all",
                      handedness === hand
                        ? "bg-gradient-to-r from-[#FF5E00] to-[#FFA800] text-[#0A0B0E]"
                        : "text-[#94A3B8] hover:text-[#F8FAFC]"
                    )}
                  >
                    {hand}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="player-style"
              className="block text-xs font-semibold text-[#F8FAFC]/80 mb-1.5"
            >
              Playing Style
            </label>
            <select
              id="player-style"
              value={playingStyle}
              onChange={(e) => setPlayingStyle(e.target.value as PlayingStyle)}
              className="w-full rounded-xl border border-[#E2E8F0]/[0.1] bg-[#1A1D24] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#FF5E00] focus:outline-none focus:ring-2 focus:ring-[#FF5E00]/20"
            >
              {PLAYING_STYLES.map((style) => (
                <option key={style} value={style} className="bg-[#12141A]">
                  {style}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#F8FAFC]/80 mb-2">
              Avatar Color
            </span>
            <div className="flex flex-wrap gap-2">
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAvatarColor(color)}
                  aria-label={`Select color ${color}`}
                  className={cn(
                    "h-8 w-8 rounded-xl transition-transform hover:scale-105",
                    avatarColor === color &&
                      "ring-2 ring-offset-2 ring-offset-[#12141A] ring-[#F8FAFC]"
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-[#FF5E00]/12 px-3 py-2 text-xs font-medium text-[#FFB599] ring-1 ring-[#FF5E00]/30">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#E2E8F0]/[0.12] bg-[#1A1D24] px-4 py-2 text-xs font-semibold text-[#F8FAFC] hover:bg-[#222630] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-amber rounded-full px-5 py-2 text-xs"
            >
              {editingPlayer ? "Save Changes" : "Add Player"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
