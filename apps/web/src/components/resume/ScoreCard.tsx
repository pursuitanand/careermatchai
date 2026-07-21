import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ScoreCard({ label, score }: { label: string; score: number }) {
  const color = score >= 80 ? "text-emerald-600" : score >= 60 ? "text-amber-600" : "text-red-600";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className={`text-4xl font-bold ${color}`}>{score}</p>
      </CardContent>
    </Card>
  );
}
