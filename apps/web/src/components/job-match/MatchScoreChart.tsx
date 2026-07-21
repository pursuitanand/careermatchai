"use client";

import { RadialBar, RadialBarChart, PolarAngleAxis } from "recharts";

export function MatchScoreChart({ matchPercent }: { matchPercent: number }) {
  const data = [{ name: "match", value: matchPercent, fill: "hsl(222 89% 55%)" }];

  return (
    <div className="flex flex-col items-center">
      <RadialBarChart
        width={200}
        height={200}
        cx="50%"
        cy="50%"
        innerRadius="70%"
        outerRadius="100%"
        barSize={16}
        data={data}
        startAngle={90}
        endAngle={-270}
      >
        <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
        <RadialBar background dataKey="value" cornerRadius={8} />
      </RadialBarChart>
      <p className="-mt-28 text-3xl font-bold">{matchPercent}%</p>
      <p className="mt-24 text-sm text-muted-foreground">Match score</p>
    </div>
  );
}
