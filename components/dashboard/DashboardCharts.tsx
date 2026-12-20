"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { PlayerStats } from "@/lib/types";

interface DashboardChartsProps {
  stats: PlayerStats[];
}

export function DashboardCharts({ stats }: DashboardChartsProps) {
  const chartData = [...stats]
    .sort((a, b) => b.winRate - a.winRate || b.wins - a.wins)
    .slice(0, 6)
    .map((item) => ({
      name: item.player.name.split(" ")[0],
      winRate: item.winRate,
      wins: item.wins,
      matches: item.matchesPlayed,
      color: item.player.avatarColor,
    }));

  if (chartData.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#E2E8F0]/[0.14] bg-[#12141A] p-8 text-center">
        <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">
          Player Performance
        </h2>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Add players and complete matches to visualize win rates here.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">
            Player Performance
          </h2>
          <p className="text-xs text-[#94A3B8]">
            Win percentage across completed matches
          </p>
        </div>
        <span className="rounded-full bg-[#10B981]/12 px-3 py-1 text-[11px] font-semibold text-[#34D399] ring-1 ring-[#10B981]/25">
          Top 6 Roster
        </span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
            barCategoryGap="24%"
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="rgba(226,232,240,0.08)"
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94A3B8", fontSize: 12 }}
            />
            <YAxis
              domain={[0, 100]}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}%`}
              tick={{ fill: "#94A3B8", fontSize: 11 }}
            />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.03)" }}
              contentStyle={{
                backgroundColor: "#1A1D24",
                borderColor: "rgba(226,232,240,0.12)",
                borderRadius: "12px",
                color: "#F8FAFC",
                fontSize: "12px",
              }}
              itemStyle={{ color: "#F8FAFC" }}
              labelStyle={{ color: "#FFB599", fontWeight: 600 }}
              formatter={(
                value: unknown,
                _name: unknown,
                props: { payload?: { wins: number; matches: number } }
              ) => {
                const payload = props?.payload;
                return [
                  `${String(value)}% (${payload?.wins ?? 0}/${payload?.matches ?? 0} wins)`,
                  "Win rate",
                ];
              }}
            />
            <Bar dataKey="winRate" radius={[8, 8, 0, 0]}>
              {chartData.map((entry, idx) => (
                <Cell
                  key={entry.name}
                  fill={idx % 2 === 0 ? "#FF7A00" : "#10B981"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
