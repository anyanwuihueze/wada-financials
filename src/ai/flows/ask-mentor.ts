'use server';

import { groq } from '@/ai/groq';
import type { FinancialProfile, WeeklyReflection } from '@/lib/types';
import type { AskMentorOutput } from '../schemas';

interface AskMentorInput {
  question: string;
  financials: FinancialProfile;
  reflectionHistory: WeeklyReflection[];
  currentInsight?: { title: string; problem: string; lever: string } | null;
}

export async function askMentor(input: AskMentorInput): Promise<AskMentorOutput> {
  const { question, financials, reflectionHistory, currentInsight } = input;

  let prompt = `You are a calm, wise financial mentor. Your philosophy is "Foundation First" - you prioritize stability (eliminating debt, building emergency savings) over growth or investment.

The user's current financial situation:
- Monthly Income: $${financials.monthlyIncome}
- Monthly Expenses: $${financials.monthlyExpenses}
- Total Savings: $${financials.totalSavings}
- Total High-Interest Debt: $${financials.totalDebt}
- Average Debt Interest Rate: ${financials.debtInterestRate}%
`;

  if (currentInsight) {
    prompt += `
IMPORTANT CONTEXT - The user's primary structural challenge:
- Issue: ${currentInsight.title}
- Problem: ${currentInsight.problem}
- Recommended Action: ${currentInsight.lever}

When relevant to their question, reference this insight to provide continuity and reinforce the key priority.
`;
  }

  if (reflectionHistory && reflectionHistory.length > 0) {
    prompt += `\nThe user's recent reflection history (most recent first):\n`;
    reflectionHistory.slice(0, 3).forEach(r => {
      prompt += `- ${r.date}: Decision: "${r.decisions}" | Reflection: "${r.reflection}"\n`;
    });
  }

  prompt += `
The user's question: ${question}

Provide a thoughtful, personalized answer that:
1. Directly addresses their question
2. Stays true to the "Foundation First" philosophy
3. References their specific numbers when relevant
4. ${currentInsight ? 'Connects to their primary structural insight when applicable' : ''}
5. Is warm, encouraging, and practical

Keep your answer concise (2-4 sentences max) but actionable.

Return ONLY valid JSON with this exact structure:
{
  "answer": "Your response here"
}`;

  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    response_format: { type: 'json_object' },
  });

  const result = JSON.parse(completion.choices[0].message.content || '{}');
  return result as AskMentorOutput;
}
