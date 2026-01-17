'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import type { UserProfile, WeeklyReflection } from '@/lib/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { getAiReflection } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { useState, useTransition } from 'react';
import { format, parseISO } from 'date-fns';
import { BookText, Scale, ShieldCheck, Sparkles, TrendingUp, UserPlus } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';

interface CalmDashboardProps {
  userProfile: UserProfile;
  isGuest?: boolean;
}

const reflectionSchema = z.object({
  decisions: z
    .string()
    .min(10, 'Please describe your financial decisions in at least 10 characters.')
    .max(500, 'Please keep your reflection under 500 characters.'),
});

function calculateInefficiency(financials: UserProfile['financials']) {
  if (!financials || !financials.totalDebt || !financials.debtInterestRate) {
    return 0;
  }
  return Math.round((financials.totalDebt * (financials.debtInterestRate / 100)) / 12);
}

const stateMap = {
  GATE_PASSED: { text: 'Correcting', variant: 'secondary', icon: <Scale className="h-4 w-4" /> },
  // Future states
  // STABILIZING: { text: 'Stabilizing', variant: 'default', icon: <ShieldCheck className="h-4 w-4" /> },
} as const;


export default function CalmDashboard({ userProfile, isGuest = false }: CalmDashboardProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [newReflection, setNewReflection] = useState<WeeklyReflection | null>(null);

  const form = useForm<z.infer<typeof reflectionSchema>>({
    resolver: zodResolver(reflectionSchema),
    defaultValues: { decisions: '' },
  });

  const onSubmit = (values: z.infer<typeof reflectionSchema>) => {
    if (isGuest) {
      toast({
        title: 'Feature Locked',
        description: 'Please sign up to save your reflections and get AI feedback.',
      });
      return;
    }
    startTransition(async () => {
      const result = await getAiReflection(values.decisions);
      if (result.success && result.reflection) {
        toast({
          title: 'Reflection Saved',
          description: 'Your AI-guided reflection is ready.',
        });
        setNewReflection(result.reflection);
        form.reset();
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error,
        });
      }
    });
  };

  const recoveredValue = calculateInefficiency(userProfile.financials);
  const stateInfo = stateMap[userProfile.state as keyof typeof stateMap] || stateMap.GATE_PASSED;
  const allReflections = [...(userProfile.reflections || []), ...(newReflection ? [newReflection] : [])].sort((a,b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());
  
  if (isGuest) {
    return (
        <div className="grid gap-8 md:grid-cols-3">
            <div className="md:col-span-1 space-y-8">
                <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-primary" />
                    Structural Score
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Badge variant={stateInfo.variant} className="text-lg gap-2">
                    {stateInfo.icon}
                    {stateInfo.text}
                    </Badge>
                    <CardDescription className="mt-2">
                    Your foundation is currently being corrected to improve stability.
                    </CardDescription>
                </CardContent>
                </Card>
                <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Recovered Value
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-3xl font-bold">~${recoveredValue}<span className="text-base font-normal text-muted-foreground">/mo</span></p>
                    <CardDescription className="mt-2">
                    Estimated value recovered by addressing structural inefficiencies.
                    </CardDescription>
                </CardContent>
                </Card>
            </div>
             <div className="md:col-span-2">
                <Card className="shadow-lg relative overflow-hidden">
                    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-8 text-center">
                        <UserPlus className="h-12 w-12 text-primary mb-4" />
                        <h3 className="text-xl font-bold">Create an account to continue</h3>
                        <p className="text-muted-foreground mt-2 mb-6">Save your progress and get personalized AI reflections by signing up for free.</p>
                        <Button asChild>
                            <Link href="/signup">Sign Up Now</Link>
                        </Button>
                    </div>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                        <BookText className="h-5 w-5" />
                        Weekly Reflection
                        </CardTitle>
                        <CardDescription>
                        Log your key financial decisions for the week to receive an AI-guided reflection.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField
                            control={form.control}
                            name="decisions"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>This week, I decided to...</FormLabel>
                                <FormControl>
                                    <Textarea
                                    placeholder="e.g., 'paid extra on my credit card', 'avoided an impulse purchase', 'researched debt consolidation options'..."
                                    {...field}
                                    />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <Button type="submit" disabled>
                                Get Reflection
                                <Sparkles className="ml-2 h-4 w-4" />
                            </Button>
                        </form>
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
  }

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="md:col-span-1 space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Structural Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={stateInfo.variant} className="text-lg gap-2">
              {stateInfo.icon}
              {stateInfo.text}
            </Badge>
            <CardDescription className="mt-2">
              Your foundation is currently being corrected to improve stability.
            </CardDescription>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Recovered Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">~${recoveredValue}<span className="text-base font-normal text-muted-foreground">/mo</span></p>
            <CardDescription className="mt-2">
              Estimated value recovered by addressing structural inefficiencies.
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      <div className="md:col-span-2">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookText className="h-5 w-5" />
              Weekly Reflection
            </CardTitle>
            <CardDescription>
              Log your key financial decisions for the week to receive an AI-guided reflection.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="decisions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>This week, I decided to...</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., 'paid extra on my credit card', 'avoided an impulse purchase', 'researched debt consolidation options'..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isPending}>
                  {isPending ? 'Generating...' : 'Get Reflection'}
                  {!isPending && <Sparkles className="ml-2 h-4 w-4" />}
                </Button>
              </form>
            </Form>
          </CardContent>
          
            {allReflections.length > 0 && (
            <CardFooter className="flex-col items-start gap-4 pt-6 mt-6 border-t">
              <h3 className="font-semibold">Past Reflections</h3>
                <Accordion type="single" collapsible className="w-full">
                  {isPending && !newReflection && (
                    <div className="space-y-2">
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-16 w-full" />
                    </div>
                  )}
                  {allReflections.map((r, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
                      <AccordionTrigger>
                        Reflection for {format(parseISO(r.date), 'MMMM d, yyyy')}
                      </AccordionTrigger>
                      <AccordionContent className="space-y-4">
                        <div>
                          <p className="font-semibold text-sm text-muted-foreground">Your logged decision:</p>
                          <p className="italic">"{r.decisions}"</p>
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-muted-foreground">Mentor's reflection:</p>
                          <p className="text-primary font-medium">{r.reflection}</p>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
              </Accordion>
            </CardFooter>
            )}
        </Card>
      </div>
    </div>
  );
}
