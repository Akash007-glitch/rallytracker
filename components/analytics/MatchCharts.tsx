"use client";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { Match } from "@/lib/types";

interface MatchChartsProps {
  match: Match;
  teamALabel: string;
  teamBLabel: string;
  selectedGame: number | "all";
}

export function MatchCharts({
  match,
  teamALabel,
  teamBLabel,
  selectedGame,
}: MatchChartsProps) {
  const gameComparisonData = match.completedGames.map((g) => ({
    name: `Game ${g.gameNumber}`,
    [teamALabel]: g.scoreA,
    [teamBLabel]: g.scoreB,
  }));

  if (match.status !== "completed" && (match.scoreA > 0 || match.scoreB > 0)) {
    gameComparisonData.push({
      name: `Game ${match.currentGame} (Live)`,
      [teamALabel]: match.scoreA,
      [teamBLabel]: match.scoreB,
    });
  }

  const momentumGame =
    selectedGame === "all"
      ? match.points[match.points.length - 1]?.gameNumber ?? match.currentGame
      : selectedGame;
  const momentumPoints = match.points.filter(
    (p) => p.gameNumber === momentumGame
  );
  const momentumData = [
    { point: 0, [teamALabel]: 0, [teamBLabel]: 0 },
    ...momentumPoints.map((p) => ({
      point: p.pointNumber,
      [teamALabel]: p.scoreAfterA,
      [teamBLabel]: p.scoreAfterB,
    })),
  ];

  const tooltipStyle = {
    backgroundColor: "#1A1D24",
    borderColor: "rgba(226,232,240,0.12)",
    borderRadius: "12px",
    color: "#F8FAFC",
    fontSize: "12px",
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] p-4">
        <h3 className="font-display text-sm font-semibold text-[#F8FAFC]">
          Game-by-Game Points
        </h3>
        <p className="text-xs text-[#94A3B8] mb-4">
          Final points comparison per game
        </p>

        <div className="h-64 w-full">
          {gameComparisonData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-[#94A3B8]/60">
              No points recorded yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={gameComparisonData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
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
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: "rgba(255,255,255,0.03)" }}
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: "#F8FAFC" }}
                  labelStyle={{ color: "#FFB599", fontWeight: 600 }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", color: "#94A3B8" }} />
                <Bar
                  dataKey={teamALabel}
                  fill="#FF6A1A"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey={teamBLabel}
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0]/[0.08] bg-[#12141A] p-5">
        <h3 className="font-display text-sm font-semibold text-[#F8FAFC]">
          Score Progression (Game {momentumGame})
        </h3>
        <p className="text-xs text-[#94A3B8] mb-4">
          Cumulative point flow from serve to finish
        </p>

        <div className="h-64 w-full">
          {momentumPoints.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-[#94A3B8]/60">
              Score points in Game {momentumGame} to view progression.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={momentumData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(226,232,240,0.08)"
                />
                <XAxis
                  dataKey="point"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: "#F8FAFC" }}
                  labelStyle={{ color: "#FFB599", fontWeight: 600 }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", color: "#94A3B8" }} />
                <Line
                  type="monotone"
                  dataKey={teamALabel}
                  stroke="#FF6A1A"
                  strokeWidth={2.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey={teamBLabel}
                  stroke="#10B981"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
