import type { User as FirebaseUser } from 'firebase/auth';

export type UserState =
  | 'NEW_USER'
  | 'HOOK_COMPLETE'
  | 'ANCHOR_REVEALED'
  | 'INSIGHT_ACKNOWLEDGED'
  | 'GATE_PASSED';

export interface FinancialProfile {
  monthlyIncome: number;
  monthlyExpenses: number;
  totalDebt: number;
  debtInterestRate: number;
  currency?: "USD" | "EUR" | "GBP";
  totalSavings: number;
}

export interface WeeklyReflection {
  date: string; // ISO string
  decisions: string;
  reflection: string;
}

export interface AiStructuralInsight {
  title: string;
  problem: string;
  lever: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  state: UserState;
  financials?: FinancialProfile;
  reflections?: WeeklyReflection[];
  createdAt: string; // ISO string
}

export interface AuthContextType {
  user: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  logout: () => Promise<void>;
}
