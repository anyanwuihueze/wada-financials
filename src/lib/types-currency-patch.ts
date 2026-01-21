// This shows what to ADD to your existing types.ts
// Open src/lib/types.ts and add this to FinancialProfile interface:

export interface FinancialProfile {
  monthlyIncome: number;
  monthlyExpenses: number;
  totalSavings: number;
  totalDebt: number;
  debtInterestRate: number;
  currency?: 'USD' | 'EUR' | 'GBP'; // ADD THIS LINE
}
