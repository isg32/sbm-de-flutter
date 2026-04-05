import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { BarChart3 } from "lucide-react";

interface Transaction {
  id: string;
  amount: number;
  transaction_type: string;
  status: string;
  created_at: string;
}

interface MonthlySpendingChartProps {
  transactions: Transaction[];
}

export function MonthlySpendingChart({ transactions }: MonthlySpendingChartProps) {
  const chartData = useMemo(() => {
    const now = new Date();
    const months: { month: string; amount: number; label: string }[] = [];

    for (let i = 5; i >= 0; i--) {
      const d = subMonths(now, i);
      const start = startOfMonth(d);
      const end = endOfMonth(d);
      const total = transactions
        .filter(
          (t) =>
            t.transaction_type === "credit" &&
            t.status === "completed" &&
            isWithinInterval(new Date(t.created_at), { start, end })
        )
        .reduce((sum, t) => sum + Number(t.amount), 0);

      months.push({
        month: format(d, "MMM"),
        label: format(d, "MMM yyyy"),
        amount: total,
      });
    }
    return months;
  }, [transactions]);

  const maxAmount = Math.max(...chartData.map((d) => d.amount), 1);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          Monthly Spending (Last 6 Months)
        </CardTitle>
      </CardHeader>
      <CardContent>
        {chartData.every((d) => d.amount === 0) ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            No payment data for the last 6 months
          </div>
        ) : (
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  domain={[0, maxAmount * 1.15]}
                  width={55}
                />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted) / 0.3)" }}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: 13,
                  }}
                  formatter={(value: number) => [`₹${value.toLocaleString("en-IN")}`, "Amount"]}
                  labelFormatter={(label) => {
                    const match = chartData.find((d) => d.month === label);
                    return match?.label || label;
                  }}
                />
                <Bar
                  dataKey="amount"
                  fill="hsl(var(--primary))"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
