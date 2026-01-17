'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ChartTooltipContent } from '@/components/ui/chart';
import type { FinancialProfile } from '@/lib/types';
import { Banknote, PiggyBank, TrendingDown } from 'lucide-react';

interface FinancialBreakdownChartProps {
  financials: FinancialProfile;
}

export default function FinancialBreakdownChart({
  financials,
}: FinancialBreakdownChartProps) {
  const debtDrag = Math.round(
    (financials.totalDebt * (financials.debtInterestRate / 100)) / 12
  );
  const surplus = financials.monthlyIncome - financials.monthlyExpenses - debtDrag;

  const chartData = [
    {
      name: 'Flows',
      income: financials.monthlyIncome,
      expenses: financials.monthlyExpenses,
      drag: debtDrag,
      surplus: surplus > 0 ? surplus : 0,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Banknote className="h-5 w-5 text-primary" />
            Monthly Financial Flow
        </CardTitle>
        <CardDescription>
          A look at your income, expenses, and debt drag.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                layout="vertical"
                data={chartData}
                margin={{ top: 5, right: 20, left: -20, bottom: 5 }}
                >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" hide />
                <Tooltip
                    cursor={{ fill: 'hsl(var(--muted))' }}
                    content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar dataKey="income" stackId="a" fill="hsl(var(--chart-2))" name="Income" radius={[4, 4, 4, 4]} />
                <Bar dataKey="expenses" stackId="b" fill="hsl(var(--muted))" name="Expenses" radius={[4, 0, 0, 4]} />
                <Bar dataKey="drag" stackId="b" fill="hsl(var(--chart-1))" name="Debt Drag" />
                 <Bar dataKey="surplus" stackId="b" fill="hsl(var(--chart-2))" name="Surplus" radius={[0, 4, 4, 0]}/>
                </BarChart>
            </ResponsiveContainer>
        </div>
        <div className="mt-4 flex justify-around text-center text-sm">
            <div className="flex flex-col items-center">
                <p className="font-semibold text-green-600">${financials.monthlyIncome}</p>
                <p className="text-xs text-muted-foreground">Income</p>
            </div>
            <div className="flex flex-col items-center">
                <p className="font-semibold">${financials.monthlyExpenses}</p>
                <p className="text-xs text-muted-foreground">Expenses</p>
            </div>
            <div className="flex flex-col items-center">
                <p className="font-semibold text-red-500">${debtDrag}</p>
                <p className="text-xs text-muted-foreground">Debt Drag</p>
            </div>
             <div className="flex flex-col items-center">
                <p className="font-semibold text-green-600">${surplus > 0 ? surplus : 0}</p>
                <p className="text-xs text-muted-foreground">Surplus</p>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
