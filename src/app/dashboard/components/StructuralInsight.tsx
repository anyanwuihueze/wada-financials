'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { updateUserState } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import type { UserProfile } from '@/lib/types';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { useTransition } from 'react';

interface StructuralInsightProps {
  userProfile: UserProfile;
  isGuest?: boolean;
  onGuestProceed?: () => void;
}

function getInsight(financials: UserProfile['financials']) {
  if (!financials || !financials.totalDebt || financials.debtInterestRate <= 8) {
    return {
      title: "Strong Foundation",
      problem: "Your financial structure shows no major inefficiencies. This is an excellent position to be in.",
      lever: "The key now is to maintain this stability. Continue to manage expenses, save consistently, and avoid unnecessary debt.",
      hasProblem: false,
    };
  }

  const monthlyCost = Math.round((financials.totalDebt * (financials.debtInterestRate / 100)) / 12);
  
  return {
    title: "High-Interest Debt Drag",
    problem: `Your debt is costing you approximately $${monthlyCost} every month. This actively works against your efforts to save and build wealth.`,
    lever: "The most powerful corrective action is to aggressively pay down this debt. Every dollar towards the principal reduces the drag and accelerates your journey to a stable foundation.",
    hasProblem: true,
  };
}

export default function StructuralInsight({ userProfile, isGuest = false, onGuestProceed }: StructuralInsightProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const insight = getInsight(userProfile.financials);

  const handleProceed = () => {
    if (isGuest && onGuestProceed) {
      onGuestProceed();
      return;
    }
    startTransition(async () => {
      try {
        await updateUserState('INSIGHT_ACKNOWLEDGED');
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not update your progress. Please try again.',
        });
      }
    });
  };

  return (
    <div className="flex justify-center items-center h-full">
      <Card className="w-full max-w-2xl text-center shadow-2xl">
        <CardHeader>
          <div className="mx-auto bg-accent/20 rounded-full p-3 w-fit">
            <Lightbulb className="h-10 w-10 text-accent" />
          </div>
          <CardTitle className="text-3xl font-bold mt-4">
            Your Primary Structural Insight
          </CardTitle>
          <CardDescription className="text-lg">
            This is the most critical area to address right now.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 text-left bg-card py-8 px-6 sm:px-10">
            <div className="p-6 rounded-lg border bg-background">
                <h3 className="font-semibold text-lg text-primary">{insight.title}</h3>
                <p className="text-muted-foreground mt-2">
                    <span className="font-semibold text-foreground">The Problem: </span> {insight.problem}
                </p>
            </div>
             <div className="p-6 rounded-lg border bg-background">
                <h3 className="font-semibold text-lg text-primary">The Corrective Lever</h3>
                <p className="text-muted-foreground mt-2">
                    <span className="font-semibold text-foreground">The Action: </span> {insight.lever}
                </p>
            </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleProceed} disabled={isPending} size="lg" className="mx-auto">
            {isPending ? 'Acknowledging...' : 'I Understand, What\'s Next?'}
            {!isPending && <ArrowRight className="ml-2 h-5 w-5" />}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
