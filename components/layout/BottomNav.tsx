"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Trophy,
  Plus,
  Radio,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRallyTrack } from "@/components/providers/RallyTrackProvider";

const TABS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/players", label: "Players", icon: Users },
  { href: "/matches", label: "Matches", icon: Trophy },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const { matches } = useRallyTrack();
  const liveMatch = matches.find((m) => m.status === "live");

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard" || pathname === "/";
    if (href === "/matches") {
      return (
        pathname === "/matches" ||
        (pathname.startsWith("/matches/") && pathname !== "/matches/new")
      );
    }
    return pathname.startsWith(href);
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[480px] pointer-events-none">
      {/* Floating Resume Live Pill */}
      {liveMatch && (
        <div className="px-4 pb-2.5 pointer-events-auto">
          <Link
            href={`/matches/${liveMatch.id}/live`}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[#10B981]/30 bg-[#0D1917]/95 px-3.5 py-2.5 shadow-[0_8px_28px_rgba(0,0,0,0.5)] backdrop-blur-xl active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#10B981]" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-[#F8FAFC]">
                  {liveMatch.title}
                </div>
                <div className="flex items-center gap-1 font-mono text-[10px] text-[#34D399] tabular-nums">
                  <Radio className="h-3 w-3" />
                  <span>
                    G{liveMatch.currentGame} · {liveMatch.scoreA}–{liveMatch.scoreB}
                  </span>
                </div>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#10B981]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#34D399]">
              Score
              <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        </div>
      )}

      {/* Bottom Tab Bar */}
      <nav
        aria-label="Bottom navigation"
        className="pointer-events-auto border-t border-[#E2E8F0]/[0.08] bg-[#0A0B0E]/92 px-3 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))] backdrop-blur-xl"
      >
        <div className="grid grid-cols-4 items-center gap-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isActive(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 text-[11px] font-semibold transition-all active:scale-95",
                  active
                    ? "bg-[#FF5E00]/14 text-[#FFB599]"
                    : "text-[#94A3B8] hover:text-[#F8FAFC]"
                )}
              >
                <Icon
                  className={cn(
                    "h-[19px] w-[19px]",
                    active ? "text-[#FFA800]" : "text-[#94A3B8]"
                  )}
                />
                <span>{tab.label}</span>
              </Link>
            );
          })}

          <Link
            href="/matches/new"
            className={cn(
              "btn-amber flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1.5 text-[11px] font-bold",
              pathname === "/matches/new" && "ring-2 ring-white/30"
            )}
          >
            <Plus className="h-[19px] w-[19px] stroke-[2.5]" />
            <span>New</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
