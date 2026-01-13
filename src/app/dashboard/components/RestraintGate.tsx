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
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useTransition } from 'react';

interface RestraintGateProps {
    isGuest?: boolean;
    onGuestProceed?: () => void;
}

export default function RestraintGate({ isGuest = false, onGuestProceed }: RestraintGateProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleProceed = () => {
    if (isGuest && onGuestProceed) {
        onGuestProceed();
        return;
    }
    startTransition(async () => {
      try {
        await updateUserState('GATE_PASSED');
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
          <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit">
            <ShieldCheck className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold mt-4">
            Foundation First, Castle Second.
          </CardTitle>
          <CardDescription className="text-lg">
            A powerful principle for building lasting financial strength.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-foreground max-w-prose mx-auto">
            This is the core philosophy of our process. We guide you to fix structural issues like high-interest debt *before* focusing on growth or complex investments.
          </p>
          <p className="text-muted-foreground max-w-prose mx-auto">
            For this reason, all advanced features are intentionally locked. Your focus now is to correct and stabilize.
          </p>
        </CardContent>
        <CardFooter>
          <Button onClick={handleProceed} disabled={isPending} size="lg" className="mx-auto">
            {isPending ? 'Loading...' : 'Proceed to My Dashboard'}
            {!isPending && <ArrowRight className="ml-2 h-5 w-5" />}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
