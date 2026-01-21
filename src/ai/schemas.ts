import { z } from 'genkit';

export const StructuralInsightInputSchema = z.object({
  monthlyIncome: z.number().describe("The user's gross monthly income."),
  monthlyExpenses: z.number().describe("The user's total monthly expenses."),
  totalSavings: z.number().describe("The user's total savings."),
  totalDebt: z.number().describe("The user's total high-interest debt (e.g., credit cards, personal loans)."),
  debtInterestRate: z.number().describe("The average annual interest rate (APR) on the high-interest debt."),
});

export const StructuralInsightOutputSchema = z.object({
  title: z.string().describe("A short, catchy title for the primary insight (e.g., 'High-Interest Debt Drag')."),
  problem: z.string().describe("A 1-2 sentence explanation of the single most significant financial inefficiency, explaining why it's a problem. Should dynamically include calculated numbers where relevant (e.g., 'Your debt is costing you approximately $XXX per month...')."),
  lever: z.string().describe("A 1-2 sentence description of the single most powerful corrective action the user can take right now. Should be encouraging and action-oriented."),
});

export type StructuralInsightOutput = z.infer<typeof StructuralInsightOutputSchema>;
