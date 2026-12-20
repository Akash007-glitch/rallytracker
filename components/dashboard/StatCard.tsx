import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  tone?: "emerald" | "slate" | "blue" | "rose";
}

const TONE_MAP = {
  emerald: {
    iconWrap: "bg-[#10B981]/12 text-[#34D399] ring-[#10B981]/25",
    detail: "text-[#34D399]",
  },
  slate: {
    iconWrap: "bg-[#1A1D24] text-[#F8FAFC] ring-[#E2E8F0]/[0.08]",
    detail: "text-[#94A3B8]",
  },
  blue: {
    iconWrap: "bg-[#FDA600]/12 text-[#FDA600] ring-[#FDA600]/25",
    detail: "text-[#FFB599]",
  },
  rose: {
    iconWrap: "bg-[#FF5E00]/14 text-[#FFB599] ring-[#FF5E00]/28",
    detail: "text-[#FFB599]",
  },
} as const;

export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "emerald",
}: StatCardProps) {
  const styles = TONE_MAP[tone];

  return (
    <div className="rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] p-4 transition-colors active:bg-[#151821]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#94A3B8]">{label}</p>
          <p className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#F8FAFC] tabular-nums">
            {value}
          </p>
        </div>
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1",
            styles.iconWrap
          )}
        >
          <Icon className="h-4.5 w-4.5" />
        </span>
      </div>
      {detail && (
        <p className={cn("mt-2 truncate text-[11px] font-medium", styles.detail)}>
          {detail}
        </p>
      )}
    </div>
  );
}
