"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function LanguageBreakdownChart({ languageBreakdown }: { languageBreakdown: Record<string, number> }) {
  const data = Object.entries(languageBreakdown)
    .map(([language, repoCount]) => ({ language, repoCount }))
    .sort((a, b) => b.repoCount - a.repoCount)
    .slice(0, 8);

  if (data.length === 0) {
    return <p className="text-sm text-muted-foreground">No language data detected in this user&apos;s public repos.</p>;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 24 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" allowDecimals={false} />
          <YAxis type="category" dataKey="language" width={100} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value: number) => [`${value} repo${value === 1 ? "" : "s"}`, "Count"]} />
          <Bar dataKey="repoCount" fill="hsl(222 89% 55%)" radius={4} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
