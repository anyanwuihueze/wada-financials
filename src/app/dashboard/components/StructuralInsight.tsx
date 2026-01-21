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
import { getAiStructuralInsight, updateUserState } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import type { AiStructuralInsight, UserProfile } from '@/lib/types';
import { ArrowRight, Lightbulb, RefreshCw } from 'lucide-react';
import { useTransition, useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface StructuralInsightProps {
  userProfile: UserProfile;
  isGuest?: boolean;
  onGuestProceed?: () => void;
}

export default function StructuralInsight({ userProfile, isGuest = false, onGuestProceed }: StructuralInsightProps) {
  const [isProceeding, startProceedTransition] = useTransition();
  const { toast } = useToast();
  
  const [insight, setInsight] = useState<AiStructuralInsight | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(false);

  const fetchInsight = async () => {
    if (!userProfile.financials) {
      setError("Financial data is missing.");
      setIsLoading(false);
      setCanRetry(false);
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setCanRetry(false);
    
    const result = await getAiStructuralInsight(userProfile.financials);

    if (result.success && result.insight) {
      setInsight(result.insight);
    } else {
      setError(result.error || "An unknown error occurred.");
      setCanRetry(result.canRetry || false);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchInsight();
  }, [userProfile.financials]);

  const handleRetry = () => {
    fetchInsight();
  };

  const handleProceed = () => {
    if (isGuest && onGuestProceed) {
      onGuestProceed();
      return;
    }
    startProceedTransition(async () => {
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

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-6">
          <div className="p-6 rounded-lg border bg-background space-y-2">
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <div className="p-6 rounded-lg border bg-background space-y-2">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center space-y-4">
          <p className="text-destructive">{error}</p>
          {canRetry && (
            <Button onClick={handleRetry} variant="outline" size="sm">
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          )}
        </div>
      );
    }

    if (insight) {
      return (
        <div className="space-y-6 text-left bg-card">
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
        </div>
      );
    }
    
    return null;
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
            Our AI has analyzed your profile. This is the most critical area to address.
          </CardDescription>
        </CardHeader>
        <CardContent className="py-8 px-6 sm:px-10">
          {renderContent()}
        </CardContent>
        <CardFooter>
          <Button onClick={handleProceed} disabled={isProceeding || isLoading || !!error} size="lg" className="mx-auto">
            {isProceeding ? 'Acknowledging...' : 'I Understand, What\'s Next?'}
            {!isProceeding && <ArrowRight className="ml-2 h-5 w-5" />}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
