"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const PRIORITY_WEIGHT: Record<string, number> = { high: 3, medium: 2, low: 1 };

export function SkillGapChart({
  items,
}: {
  items: Array<{ skill: string; priority: "high" | "medium" | "low" }>;
}) {
  const data = items.map((item) => ({ skill: item.skill, priority: PRIORITY_WEIGHT[item.priority] }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 24 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" domain={[0, 3]} hide />
          <YAxis type="category" dataKey="skill" width={120} tick={{ fontSize: 12 }} />
          <Tooltip formatter={() => ""} />
          <Bar dataKey="priority" fill="hsl(222 89% 55%)" radius={4} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
