import { useListCalculations, useGetCalculationStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function History() {
  const { data: stats } = useGetCalculationStats();
  const { data: calculations } = useListCalculations();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight mb-2">Calculation History</h1>
        <p className="text-muted-foreground">Review past rates and identify pricing trends.</p>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Avg Hourly (Mid)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">${stats.avgHourlyMid?.toFixed(0) || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Most Common Niche</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold capitalize">{stats.mostCommonNiche || "N/A"}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Proposals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalProposals || 0}</div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Recent Calculations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {calculations?.map((calc) => (
              <div key={calc.id} className="flex items-center justify-between p-4 border rounded hover:bg-accent/50 transition-colors">
                <div>
                  <div className="font-semibold">{calc.label}</div>
                  <div className="text-sm text-muted-foreground">
                    {new Date(calc.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold">${(calc.rates as { hourlyMid: number }).hourlyMid}/hr</div>
                  <div className="text-xs text-muted-foreground capitalize">{calc.projectType}</div>
                </div>
              </div>
            ))}
            {(!calculations || calculations.length === 0) && (
              <div className="text-center py-8 text-muted-foreground">No history yet.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}