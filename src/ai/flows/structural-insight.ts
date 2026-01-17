'use server';

/**
 * @fileOverview Provides a personalized structural insight based on a user's financial profile.
 *
 * - getStructuralInsight - A function that generates the insight.
 * - StructuralInsightInput - The input type for the getStructuralInsight function.
 * - StructuralInsightOutput - The return type for the getStructuralInsight function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { FinancialProfile } from '@/lib/types';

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


export async function getStructuralInsight(input: FinancialProfile): Promise<StructuralInsightOutput> {
  return structuralInsightFlow(input);
}

const prompt = ai.definePrompt({
  name: 'structuralInsightPrompt',
  input: {schema: StructuralInsightInputSchema},
  output: {schema: StructuralInsightOutputSchema},
  prompt: `You are a calm, expert financial analyst. Your goal is to identify the single most critical structural problem in a user's finances and explain it simply. Your philosophy is "Foundation First," meaning you prioritize stability (eliminating debt, building savings) over growth.

Analyze the following financial profile:
- Monthly Income: {{{monthlyIncome}}}
- Monthly Expenses: {{{monthlyExpenses}}}
- Total Savings: {{{totalSavings}}}
- Total High-Interest Debt: {{{totalDebt}}}
- Average Debt Interest Rate: {{{debtInterestRate}}}%

Based on this, determine the single BIGGEST area of concern. Consider the relationship between debt, savings, and income. For example, high-interest debt is usually the top priority. Low savings relative to expenses is another. If debt is low and savings are high, the user might have a strong foundation.

Calculate the monthly cost of debt: (totalDebt * (debtInterestRate / 100)) / 12. Use this number in your "problem" description.

Provide a response in the specified format with a clear 'title', 'problem', and 'lever'. The tone should be direct but supportive, not alarming.`,
});

const structuralInsightFlow = ai.defineFlow(
  {
    name: 'structuralInsightFlow',
    inputSchema: StructuralInsightInputSchema,
    outputSchema: StructuralInsightOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
