'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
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
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import type { FinancialProfile } from '@/lib/types';
import { Banknote, AlertTriangle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { formatCurrency, getCurrencySymbol } from '@/lib/currency';

interface FinancialBreakdownChartProps {
  financials: FinancialProfile;
  isLoading?: boolean;
}

const chartConfig = {
  income: {
    label: 'Income',
    color: 'hsl(var(--chart-2))',
  },
  expenses: {
    label: 'Expenses',
    color: 'hsl(var(--muted))',
  },
  drag: {
    label: 'Debt Drag',
    color: 'hsl(var(--chart-1))',
  },
  surplus: {
    label: 'Surplus',
    color: 'hsl(var(--chart-2))',
  },
};

export default function FinancialBreakdownChart({
  financials,
  isLoading = false,
}: FinancialBreakdownChartProps) {
  const currency = financials.currency || 'USD';
  const currencySymbol = getCurrencySymbol(currency);
  
  const debtDrag = Math.round(
    (financials.totalDebt * (financials.debtInterestRate / 100)) / 12
  );
  const surplus = financials.monthlyIncome - financials.monthlyExpenses - debtDrag;
  const debtDragPercentage = financials.monthlyIncome > 0 
    ? Math.round((debtDrag / financials.monthlyIncome) * 100) 
    : 0;

  const chartData = [
    {
      name: 'Flows',
      income: financials.monthlyIncome,
      expenses: financials.monthlyExpenses,
      drag: debtDrag,
      surplus: surplus > 0 ? surplus : 0,
    },
  ];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-60 w-full" />
        </CardContent>
      </Card>
    );
  }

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
      <CardContent className="space-y-4">
        {debtDrag > 0 && debtDragPercentage >= 30 && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Your debt is costing you <strong>{formatCurrency(debtDrag, currency)}/month</strong> in interest 
              ({debtDragPercentage}% of your income). This is a structural crisis that needs immediate attention.
            </AlertDescription>
          </Alert>
        )}
        
        {debtDrag > 0 && debtDragPercentage < 30 && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Your debt is costing you <strong>{formatCurrency(debtDrag, currency)}/month</strong> in interest 
              ({debtDragPercentage}% of your income).
            </AlertDescription>
          </Alert>
        )}

        <ChartContainer config={chartConfig} className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={chartData}
              margin={{ top: 5, right: 20, left: -20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" hide />
              <ChartTooltip
                cursor={{ fill: 'hsl(var(--muted))' }}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Bar dataKey="income" stackId="a" fill="hsl(var(--chart-2))" name="Income" radius={[4, 4, 4, 4]} />
              <Bar dataKey="expenses" stackId="b" fill="hsl(var(--muted))" name="Expenses" radius={[4, 0, 0, 4]} />
              <Bar dataKey="drag" stackId="b" fill="hsl(var(--chart-1))" name="Debt Drag" />
              <Bar dataKey="surplus" stackId="b" fill="hsl(var(--chart-2))" name="Surplus" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>

        <div className="mt-4 flex justify-around text-center text-sm">
          <div className="flex flex-col items-center">
            <p className="font-semibold text-green-600">{currencySymbol}{financials.monthlyIncome.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Income</p>
          </div>
          <div className="flex flex-col items-center">
            <p className="font-semibold">{currencySymbol}{financials.monthlyExpenses.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Expenses</p>
          </div>
          <div className="flex flex-col items-center">
            <p className="font-semibold text-red-500">{currencySymbol}{debtDrag.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Debt Drag</p>
          </div>
          <div className="flex flex-col items-center">
            <p className="font-semibold text-green-600">{currencySymbol}{(surplus > 0 ? surplus : 0).toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Surplus</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
