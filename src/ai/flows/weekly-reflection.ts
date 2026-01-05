'use server';

/**
 * @fileOverview Provides AI-guided weekly reflections based on logged financial decisions.
 *
 * - weeklyReflection - A function that generates the weekly reflection.
 * - WeeklyReflectionInput - The input type for the weeklyReflection function.
 * - WeeklyReflectionOutput - The return type for the weeklyReflection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const WeeklyReflectionInputSchema = z.object({
  decisions: z
    .array(z.string())
    .describe('An array of financial decisions logged by the user this week.'),
});
export type WeeklyReflectionInput = z.infer<typeof WeeklyReflectionInputSchema>;

const WeeklyReflectionOutputSchema = z.object({
  reflection: z
    .string()
    .describe(
      'A brief (2-4 sentences) AI-guided reflection based on logged decisions, providing reinforcing and cautionary guidance without specific investment or speculative advice. Tone should feel like a calm mentor.'
    ),
});
export type WeeklyReflectionOutput = z.infer<typeof WeeklyReflectionOutputSchema>;

export async function weeklyReflection(input: WeeklyReflectionInput): Promise<WeeklyReflectionOutput> {
  return weeklyReflectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'weeklyReflectionPrompt',
  input: {schema: WeeklyReflectionInputSchema},
  output: {schema: WeeklyReflectionOutputSchema},
  prompt: `You are a calm and supportive financial mentor. Provide a brief (2-4 sentences max) weekly reflection based on the user's logged financial decisions.  Reinforce restraint and sequencing. Avoid reassurance, predictions, or specific investment or speculative advice.

Logged Decisions:
{{#each decisions}}- {{{this}}}
{{/each}}`,
});

const weeklyReflectionFlow = ai.defineFlow(
  {
    name: 'weeklyReflectionFlow',
    inputSchema: WeeklyReflectionInputSchema,
    outputSchema: WeeklyReflectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
