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
import type { UserProfile } from '@/lib/types';
import { ArrowRight, TrendingDown } from 'lucide-react';
import { useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';

interface AnchorRevealProps {
  userProfile: UserProfile;
  isGuest?: boolean;
  onGuestProceed?: () => void;
}

function calculateInefficiency(financials: UserProfile['financials']) {
  if (!financials || !financials.totalDebt || !financials.debtInterestRate) {
    return { low: 0, high: 0, average: 0 };
  }
  const monthlyCost = (financials.totalDebt * (financials.debtInterestRate / 100)) / 12;
  const low = Math.round(monthlyCost * 0.8);
  const high = Math.round(monthlyCost * 1.2);
  const average = Math.round(monthlyCost);
  return { low, high, average };
}

export default function AnchorReveal({ userProfile, isGuest = false, onGuestProceed }: AnchorRevealProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const { low, high, average } = calculateInefficiency(userProfile.financials);

  const handleProceed = () => {
    if (isGuest && onGuestProceed) {
        onGuestProceed();
        return;
    }
    startTransition(async () => {
      try {
        await updateUserState('ANCHOR_REVEALED');
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not update your progress. Please try again.',
        });
      }
    });
  };
  
  const hasInefficiency = average > 0;

  return (
    <div className="flex justify-center items-center h-full">
      <Card className="w-full max-w-2xl text-center shadow-2xl">
        <CardHeader>
          <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit">
            <TrendingDown className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold mt-4">
            Your Financial Snapshot
          </CardTitle>
          <CardDescription className="text-lg">
            Based on your entries, here is your estimated structural inefficiency.
          </CardDescription>
        </CardHeader>
        <CardContent className="py-12 bg-muted/50">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Estimated Monthly Drag
          </p>
          {hasInefficiency ? (
             <p className="font-headline text-5xl sm:text-7xl font-bold text-primary my-2">
                ${low} - ${high}
            </p>
          ): (
            <p className="font-headline text-5xl sm:text-7xl font-bold text-primary my-2">
                $0
            </p>
          )}
          <p className="text-muted-foreground max-w-md mx-auto mt-4">
            {hasInefficiency 
              ? "This is value lost each month due to factors like high-interest debt, which slows your financial progress."
              : "Congratulations! You have a very solid financial foundation with minimal drag."
            }
          </p>
        </CardContent>
        <CardFooter className="flex-col gap-4 pt-6">
          <Button onClick={handleProceed} disabled={isPending} size="lg">
            {isPending ? 'Loading...' : 'Understand Your Inefficiency'}
            {!isPending && <ArrowRight className="ml-2 h-5 w-5" />}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
