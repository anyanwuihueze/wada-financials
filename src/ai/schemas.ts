import { z } from 'zod';

// Structural Insight Schemas
export const StructuralInsightInputSchema = z.object({
  monthlyIncome: z.number(),
  monthlyExpenses: z.number(),
  totalSavings: z.number(),
  totalDebt: z.number(),
  debtInterestRate: z.number(),
});

export const StructuralInsightOutputSchema = z.object({
  title: z.string(),
  problem: z.string(),
  lever: z.string(),
});

export type StructuralInsightOutput = z.infer<typeof StructuralInsightOutputSchema>;

// Ask Mentor Schemas
export const AskMentorInputSchema = z.object({
  question: z.string(),
  financials: z.object({
    monthlyIncome: z.number(),
    monthlyExpenses: z.number(),
    totalSavings: z.number(),
    totalDebt: z.number(),
    debtInterestRate: z.number(),
  }),
  reflectionHistory: z.array(z.object({
    date: z.string(),
    decisions: z.string(),
    reflection: z.string(),
  })),
});

export const AskMentorOutputSchema = z.object({
  answer: z.string(),
});

export type AskMentorOutput = z.infer<typeof AskMentorOutputSchema>;
