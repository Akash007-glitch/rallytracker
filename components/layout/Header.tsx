"use client";

import Image from "next/image";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { useRallyTrack } from "@/components/providers/RallyTrackProvider";

interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  const { resetDemoData, players, matches } = useRallyTrack();
  const hasData = players.length > 0 || matches.length > 0;

  return (
    <header className="sticky top-0 z-20 flex min-h-14 items-center justify-between gap-3 border-b border-[#E2E8F0]/[0.08] bg-[#0A0B0E]/88 px-4 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] backdrop-blur-xl">
      <div className="flex items-center gap-2.5 min-w-0">
        <Link
          href="/dashboard"
          aria-label="RallyTrack Home"
          className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#FF5E00] to-[#FFA800] p-1 shadow-[0_4px_14px_-4px_rgba(255,94,0,0.55)] active:scale-95 transition-transform"
        >
          <Image
            src="/logo-mark.png"
            alt="RallyTrack logo"
            width={32}
            height={32}
            className="h-full w-full object-contain"
            priority
          />
        </Link>

        <div className="min-w-0">
          <h1 className="font-display truncate text-base font-bold tracking-tight text-[#F8FAFC] leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate text-[11px] text-[#94A3B8] leading-tight mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {actions}
        {!actions && hasData && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Clear all saved players and matches from this phone?")) {
                resetDemoData();
              }
            }}
            aria-label="Clear local data"
            title="Clear local data"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0]/[0.08] bg-[#12141A] text-[#94A3B8] hover:text-[#F8FAFC] active:scale-95 transition-all"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </div>
    </header>
  );
}
