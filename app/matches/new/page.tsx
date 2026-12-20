"use client";

import { AppShell } from "@/components/layout/AppShell";
import { MatchSetup } from "@/components/match/MatchSetup";
import { useRallyTrack } from "@/components/providers/RallyTrackProvider";

export default function NewMatchPage() {
  const { players } = useRallyTrack();

  return (
    <AppShell
      title="New Match"
      subtitle="Select doubles pairings and launch the live tap-to-score screen"
    >
      <MatchSetup players={players} />
    </AppShell>
  );
}
