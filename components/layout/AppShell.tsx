"use client";

import type { ReactNode } from "react";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";
import { useRallyTrack } from "@/components/providers/RallyTrackProvider";
import { cn } from "@/lib/utils";

interface AppShellProps {
  title: string;
  subtitle?: string;
  headerActions?: ReactNode;
  children: ReactNode;
}

export function AppShell({
  title,
  subtitle,
  headerActions,
  children,
}: AppShellProps) {
  const { matches } = useRallyTrack();
  const hasLiveMatch = matches.some((m) => m.status === "live");

  return (
    <div className="min-h-[100dvh] bg-[#050608] text-[#F8FAFC]">
      {/* Mobile-only centered viewport shell */}
      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[480px] flex-col bg-[#0A0B0E] sm:border-x sm:border-[#E2E8F0]/[0.07] sm:shadow-[0_0_90px_rgba(0,0,0,0.75)]">
        <Header title={title} subtitle={subtitle} actions={headerActions} />

        <main
          className={cn(
            "flex-1 w-full px-4 pt-4",
            // Leave comfortable room for BottomNav (+ floating Live pill when active)
            hasLiveMatch
              ? "pb-[calc(9.5rem+env(safe-area-inset-bottom))]"
              : "pb-[calc(5.75rem+env(safe-area-inset-bottom))]"
          )}
        >
          {children}
        </main>

        <BottomNav />
      </div>
    </div>
  );
}
