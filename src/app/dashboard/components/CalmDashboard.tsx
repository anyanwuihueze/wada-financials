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
import { getAiReflection, askAiMentor } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { useState, useTransition } from 'react';
import { format, parseISO } from 'date-fns';
import { BookText, Bot, Scale, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import FinancialBreakdownChart from './FinancialBreakdownChart';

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

const askMentorSchema = z.object({
    question: z
    .string()
    .min(5, 'Please ask a question that is at least 5 characters long.')
    .max(300, 'Please keep your question under 300 characters.'),
});

const stateMap = {
  GATE_PASSED: { text: 'Correcting', variant: 'secondary', icon: <Scale className="h-4 w-4" /> },
} as const;

interface MentorMessage {
    type: 'user' | 'ai';
    text: string;
}

export default function CalmDashboard({ userProfile, isGuest = false }: CalmDashboardProps) {
  const { toast } = useToast();
  const [isReflectionPending, startReflectionTransition] = useTransition();
  const [isMentorPending, startMentorTransition] = useTransition();
  const [newReflection, setNewReflection] = useState<WeeklyReflection | null>(null);
  const [mentorConversation, setMentorConversation] = useState<MentorMessage[]>([]);

  const reflectionForm = useForm<z.infer<typeof reflectionSchema>>({
    resolver: zodResolver(reflectionSchema),
    defaultValues: { decisions: '' },
  });

  const mentorForm = useForm<z.infer<typeof askMentorSchema>>({
    resolver: zodResolver(askMentorSchema),
    defaultValues: { question: '' },
  });

  const onReflectionSubmit = (values: z.infer<typeof reflectionSchema>) => {
    startReflectionTransition(async () => {
      const result = await getAiReflection(values.decisions);
      if (result.success && result.reflection) {
        toast({
          title: 'Reflection Saved',
          description: 'Your AI-guided reflection is ready.',
        });
        setNewReflection(result.reflection);
        reflectionForm.reset();
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error,
        });
      }
    });
  };
  
  const onMentorSubmit = (values: z.infer<typeof askMentorSchema>) => {
      const userMessage: MentorMessage = { type: 'user', text: values.question };
      setMentorConversation(prev => [...prev, userMessage]);
      
      startMentorTransition(async () => {
          if (!userProfile.financials) {
              toast({ variant: 'destructive', title: 'Error', description: 'Financial data not found.' });
              return;
          }
          mentorForm.reset();
          const result = await askAiMentor(values.question, userProfile.financials, userProfile.reflections || []);
          if (result.success && result.answer) {
              const aiMessage: MentorMessage = { type: 'ai', text: result.answer };
              setMentorConversation(prev => [...prev, aiMessage]);
          } else {
              toast({ variant: 'destructive', title: 'Error', description: result.error });
              // remove the user's message if the AI fails
              setMentorConversation(prev => prev.slice(0, prev.length -1));
          }
      });
  }

  const stateInfo = stateMap[userProfile.state as keyof typeof stateMap] || stateMap.GATE_PASSED;
  const allReflections = [...(userProfile.reflections || []), ...(newReflection ? [newReflection] : [])].sort((a,b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());
  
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
        
        {userProfile.financials && <FinancialBreakdownChart financials={userProfile.financials} />}
        
        <Card>
            <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                    <Bot className="h-5 w-5 text-primary" />
                    Ask Your Mentor
                </CardTitle>
                 <CardDescription>Have a question? Get guidance from your AI mentor.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {mentorConversation.length > 0 && (
                        <div className="max-h-48 overflow-y-auto space-y-3 pr-2">
                            {mentorConversation.map((msg, i) => (
                                <div key={i} className={`flex items-start gap-2 ${msg.type === 'user' ? 'justify-end' : ''}`}>
                                    {msg.type === 'ai' && <Bot className="h-5 w-5 text-primary flex-shrink-0 mt-1"/>}
                                    <p className={`text-sm rounded-lg px-3 py-2 ${msg.type === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                        {msg.text}
                                    </p>
                                </div>
                            ))}
                            {isMentorPending && (
                                <div className="flex items-start gap-2">
                                    <Bot className="h-5 w-5 text-primary flex-shrink-0 mt-1"/>
                                    <Skeleton className="h-10 w-4/5" />
                                </div>
                            )}
                        </div>
                    )}
                    <Form {...mentorForm}>
                        <form onSubmit={mentorForm.handleSubmit(onMentorSubmit)} className="space-y-2">
                             <FormField
                              control={mentorForm.control}
                              name="question"
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Textarea
                                      placeholder="e.g., 'Should I save or pay debt?'"
                                      {...field}
                                      rows={2}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <Button type="submit" disabled={isMentorPending} size="sm">
                              {isMentorPending ? 'Thinking...' : 'Ask'}
                            </Button>
                        </form>
                    </Form>
                </div>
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
            <Form {...reflectionForm}>
              <form onSubmit={reflectionForm.handleSubmit(onReflectionSubmit)} className="space-y-4">
                <FormField
                  control={reflectionForm.control}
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
                <Button type="submit" disabled={isReflectionPending}>
                  {isReflectionPending ? 'Generating...' : 'Get Reflection'}
                  {!isReflectionPending && <Sparkles className="ml-2 h-4 w-4" />}
                </Button>
              </form>
            </Form>
          </CardContent>
          
            {allReflections.length > 0 && (
            <CardFooter className="flex-col items-start gap-4 pt-6 mt-6 border-t">
              <h3 className="font-semibold">Past Reflections</h3>
                <Accordion type="single" collapsible className="w-full">
                  {isReflectionPending && !newReflection && (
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
