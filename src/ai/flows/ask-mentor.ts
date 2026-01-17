'use server';

/**
 * @fileOverview An AI mentor that answers user questions about their finances.
 *
 * - askMentor - A function that answers the user's question.
 * - AskMentorInput - The input type for the askMentor function.
 * - AskMentorOutput - The return type for the askMentor function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { StructuralInsightInputSchema } from './structural-insight';

const AskMentorInputSchema = z.object({
  question: z.string().describe("The user's question for the financial mentor."),
  financials: StructuralInsightInputSchema.describe("The user's current financial profile."),
  reflectionHistory: z.array(z.object({
    decisions: z.string(),
    reflection: z.string(),
  })).describe("The history of the user's weekly reflections and the mentor's feedback.")
});
export type AskMentorInput = z.infer<typeof AskMentorInputSchema>;


const AskMentorOutputSchema = z.object({
  answer: z.string().describe("The mentor's answer to the user's question, delivered in a calm, supportive, and educational tone. 2-4 sentences max."),
});
export type AskMentorOutput = z.infer<typeof AskMentorOutputSchema>;


export async function askMentor(input: AskMentorInput): Promise<AskMentorOutput> {
  return askMentorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'askMentorPrompt',
  input: {schema: AskMentorInputSchema},
  output: {schema: AskMentorOutputSchema},
  prompt: `You are a calm and supportive financial mentor. Your philosophy is "Foundation First"—prioritize stability (eliminating debt, building emergency savings) before growth. Do not give specific investment advice, predictions, or recommendations to use specific financial products.

A user has a question. Use their financial profile and reflection history to provide a supportive, educational, and concise answer (2-4 sentences).

**User's Financial Profile:**
- Monthly Income: {{{financials.monthlyIncome}}}
- Monthly Expenses: {{{financials.monthlyExpenses}}}
- Total Savings: {{{financials.totalSavings}}}
- Total High-Interest Debt: {{{financials.totalDebt}}}
- Average Debt Interest Rate: {{{financials.debtInterestRate}}}%

**User's Reflection History:**
{{#each reflectionHistory}}
- User Logged: "{{this.decisions}}" -> Your Reflection: "{{this.reflection}}"
{{/each}}

**User's Question:**
"{{{question}}}"

Based on all this context, provide a helpful and safe answer that aligns with the "Foundation First" principle.`,
});

const askMentorFlow = ai.defineFlow(
  {
    name: 'askMentorFlow',
    inputSchema: AskMentorInputSchema,
    outputSchema: AskMentorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
