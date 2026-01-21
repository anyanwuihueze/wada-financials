'use server';

/**
 * @fileOverview Provides a personalized structural insight based on a user's financial profile.
 *
 * Exports a single function: getStructuralInsight.
 */

import { ai } from '@/ai/genkit';
import type { FinancialProfile } from '@/lib/types';
import { StructuralInsightInputSchema, StructuralInsightOutputSchema, type StructuralInsightOutput } from '../schemas';

// Define the prompt OUTSIDE the function (this is usually fine as it's just a template)
const structuralInsightPrompt = ai.definePrompt({
  name: 'structuralInsightPrompt',
  input: { schema: StructuralInsightInputSchema },
  output: { schema: StructuralInsightOutputSchema },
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

// Export ONLY the async function
export async function getStructuralInsight(input: FinancialProfile): Promise<StructuralInsightOutput> {
  // Define the flow INSIDE the async function
  const structuralInsightFlow = ai.defineFlow(
    {
      name: 'structuralInsightFlow',
      inputSchema: StructuralInsightInputSchema,
      outputSchema: StructuralInsightOutputSchema,
    },
    async (input) => {
      const { output } = await structuralInsightPrompt(input);
      return output!;
    }
  );
  
  return structuralInsightFlow(input);
}
