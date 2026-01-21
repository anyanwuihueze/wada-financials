'use server';

import { groq } from '@/ai/groq';
import type { FinancialProfile } from '@/lib/types';
import type { StructuralInsightOutput } from '../schemas';
import { getCurrencySymbol } from '@/lib/currency';

export async function getStructuralInsight(
  input: FinancialProfile
): Promise<StructuralInsightOutput> {
  const currency = input.currency || 'USD';
  const currencySymbol = getCurrencySymbol(currency);
  
  const monthlyDebtCost = Math.round(
    (input.totalDebt * (input.debtInterestRate / 100)) / 12
  );
  
  const debtToIncomeRatio = input.monthlyIncome > 0 
    ? parseFloat(((input.totalDebt / input.monthlyIncome)).toFixed(2))
    : 0;
    
  const savingsToExpensesRatio = input.monthlyExpenses > 0
    ? parseFloat((input.totalSavings / input.monthlyExpenses).toFixed(2))
    : 0;

  const prompt = `You are a calm, expert financial analyst with expertise in tax-efficient financial planning. Your goal is to identify the single most critical structural problem in a user's finances and explain it simply. Your philosophy is "Foundation First," meaning you prioritize stability (eliminating debt, building savings) over growth.

Analyze the following financial profile (amounts in ${currency}):
- Monthly Income: ${currencySymbol}${input.monthlyIncome}
- Monthly Expenses: ${currencySymbol}${input.monthlyExpenses}
- Total Savings: ${currencySymbol}${input.totalSavings}
- Total High-Interest Debt: ${currencySymbol}${input.totalDebt}
- Average Debt Interest Rate: ${input.debtInterestRate}%

PRE-CALCULATED METRICS (use these directly):
- Monthly Debt Cost: ${currencySymbol}${monthlyDebtCost} (the interest you pay each month)
- Debt-to-Income Ratio: ${debtToIncomeRatio} (total debt divided by monthly income)
- Savings-to-Expenses Ratio: ${savingsToExpensesRatio} (months of expenses you have saved)

TAX CONSIDERATIONS:
- Credit card debt at ${input.debtInterestRate}% is NON-deductible (full rate applies)
- This means you're losing ${currencySymbol}${monthlyDebtCost}/month with NO tax benefit
- Compare this to tax-deductible debt (mortgage ~4%, student loans ~6%) which have lower effective rates after tax deduction
- Paying down non-deductible debt gives you a GUARANTEED return equal to the interest rate

DECISION TREE - Use this to determine the BIGGEST problem:
1. If monthlyDebtCost > (monthlyIncome * 0.30) → CRITICAL: Debt is a structural crisis (mention tax inefficiency)
2. If totalDebt > (monthlyIncome * 6) AND interest rate > 10% → HIGH PRIORITY: Non-deductible debt load is unsustainable
3. If savingsToExpensesRatio < 1 → PRIORITY: No emergency fund, vulnerable to shocks
4. If monthlyDebtCost > (monthlyIncome * 0.15) AND interest rate > 10% → CONCERN: Non-deductible debt is dragging down finances
5. If savingsToExpensesRatio < 3 → IMPROVEMENT: Emergency fund needs building
6. Otherwise → STABLE: Foundation is solid, focus on tax-advantaged optimization

Return ONLY valid JSON with this exact structure (use ${currencySymbol} symbol in problem description):
{
  "title": "A clear, direct title",
  "problem": "Explain the core issue in 1-2 sentences using specific numbers and ${currencySymbol} symbol. If debt is high-interest (>10%), mention it's non-deductible for tax impact.",
  "lever": "The single most important action to take. For high-interest debt, emphasize the guaranteed return equal to the interest rate."
}`;

  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    response_format: { type: 'json_object' },
  });

  const result = JSON.parse(completion.choices[0].message.content || '{}');
  return result as StructuralInsightOutput;
}
