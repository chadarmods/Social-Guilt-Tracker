import { useEventHistory } from "@/hooks/use-events";
import { format, parseISO } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Loader2 } from "lucide-react";

export function History() {
  const { data: history, isLoading } = useEventHistory();

  // Helper to make week IDs readable. E.g. "2023-W42" -> "Oct 16"
  const formatWeek = (weekId: string) => {
    try {
      // Very basic formatter for UI purposes. In a real app, parse ISO week properly.
      // Assuming weekId is just a string, we'll return it directly or clean it up.
      // If it's YYYY-Www format:
      if (weekId.includes('-W')) {
        const [year, week] = weekId.split('-W');
        return `Wk ${week}, '${year.slice(2)}`;
      }
      return weekId;
    } catch {
      return weekId;
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[100dvh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const chartData = history?.slice().reverse().map(h => ({
    name: formatWeek(h.weekId),
    count: h.count
  })) || [];

  return (
    <div className="pt-8 pb-32 px-6 flex flex-col min-h-[100dvh]">
      <header className="mb-8">
        <h1 className="text-3xl font-display font-bold">Your History</h1>
        <p className="text-muted-foreground mt-1">Last 8 weeks of accountability</p>
      </header>

      {chartData.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center flex-1 flex flex-col items-center justify-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <span className="text-2xl opacity-50">📊</span>
          </div>
          <h3 className="text-xl font-semibold mb-2">No history yet</h3>
          <p className="text-muted-foreground text-sm">Your past weeks will appear here once you start tracking.</p>
        </div>
      ) : (
        <div className="glass-card rounded-3xl p-6 shadow-lg mb-6">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none',
                    boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' 
                  }}
                />
                <Bar 
                  dataKey="count" 
                  radius={[6, 6, 6, 6]}
                  maxBarSize={40}
                >
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index === chartData.length - 1 ? 'hsl(var(--primary))' : 'hsl(var(--primary)/0.2)'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="font-semibold px-2">Detailed Log</h3>
        {chartData.slice().reverse().map((entry, i) => (
          <div key={i} className="glass-card p-4 rounded-2xl flex justify-between items-center">
            <span className="font-medium text-muted-foreground">{entry.name}</span>
            <span className="font-display font-bold text-xl">{entry.count} <span className="text-sm font-sans font-normal text-muted-foreground">opens</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}
