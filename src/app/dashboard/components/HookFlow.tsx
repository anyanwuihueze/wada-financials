'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useTransition } from 'react';
import { saveFinancials } from '@/lib/actions';
import { ArrowRight, DollarSign, Euro, PoundSterling } from 'lucide-react';
import type { FinancialProfile } from '@/lib/types';

const formSchema = z.object({
  currency: z.enum(['USD', 'EUR', 'GBP']).default('USD'),
  monthlyIncome: z.coerce.number().min(0, 'Income must be positive.'),
  monthlyExpenses: z.coerce.number().min(0, 'Expenses must be positive.'),
  totalSavings: z.coerce.number().min(0, 'Savings must be positive.'),
  totalDebt: z.coerce.number().min(0, 'Debt must be positive.'),
  debtInterestRate: z.coerce.number().min(0, 'Interest rate must be positive.').max(100, "Rate can't exceed 100%."),
});

interface HookFlowProps {
  isGuest?: boolean;
  onGuestSubmit?: (values: FinancialProfile) => void;
}

const currencyIcons = {
  USD: DollarSign,
  EUR: Euro,
  GBP: PoundSterling,
};

export default function HookFlow({ isGuest = false, onGuestSubmit }: HookFlowProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      currency: 'USD',
      monthlyIncome: '' as any,
      monthlyExpenses: '' as any,
      totalSavings: '' as any,
      totalDebt: '' as any,
      debtInterestRate: '' as any,
    },
  });

  const selectedCurrency = form.watch('currency');
  const CurrencyIcon = currencyIcons[selectedCurrency];

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (isGuest && onGuestSubmit) {
      onGuestSubmit(values);
      return;
    }

    startTransition(async () => {
      try {
        await saveFinancials(values);
        toast({
          title: 'Profile Saved',
          description: "We're analyzing your financial structure.",
        });
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Something went wrong',
          description: 'Could not save your financial profile. Please try again.',
        });
      }
    });
  }

  const InputAdornment = ({ children }: { children: React.ReactNode }) => (
    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
      <span className="text-muted-foreground sm:text-sm">{children}</span>
    </div>
  );

  return (
    <div className="flex justify-center items-center h-full">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl sm:text-3xl">Build Your Financial Bedrock</CardTitle>
          <CardDescription>
            Answer a few questions to get a clear picture of your financial structure. This is the first step toward stability.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
              <FormField
                control={form.control}
                name="currency"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Currency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your currency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="USD">🇺🇸 USD - US Dollar</SelectItem>
                        <SelectItem value="EUR">🇪🇺 EUR - Euro</SelectItem>
                        <SelectItem value="GBP">🇬🇧 GBP - British Pound</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="monthlyIncome"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gross Monthly Income</FormLabel>
                    <div className="relative">
                      <InputAdornment><CurrencyIcon className="h-4 w-4" /></InputAdornment>
                      <FormControl>
                        <Input type="number" placeholder="5000" className="pl-8" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="monthlyExpenses"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monthly Expenses</FormLabel>
                    <div className="relative">
                      <InputAdornment><CurrencyIcon className="h-4 w-4" /></InputAdornment>
                      <FormControl>
                        <Input type="number" placeholder="3500" className="pl-8" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="totalSavings"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Savings</FormLabel>
                    <div className="relative">
                      <InputAdornment><CurrencyIcon className="h-4 w-4" /></InputAdornment>
                      <FormControl>
                        <Input type="number" placeholder="1000" className="pl-8" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 rounded-lg border bg-muted/30 p-4">
                <FormField
                  control={form.control}
                  name="totalDebt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total High-Interest Debt</FormLabel>
                      <div className="relative">
                        <InputAdornment><CurrencyIcon className="h-4 w-4" /></InputAdornment>
                        <FormControl>
                          <Input type="number" placeholder="10000" className="pl-8" {...field} />
                        </FormControl>
                      </div>
                      <FormDescription className="text-xs">Credit cards, personal loans, etc.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="debtInterestRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Average Interest Rate</FormLabel>
                      <div className="relative">
                        <FormControl>
                          <Input type="number" placeholder="21.5" step="0.1" className="pr-8" {...field} />
                        </FormControl>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                          <span className="text-muted-foreground sm:text-sm">%</span>
                        </div>
                      </div>
                      <FormDescription className="text-xs">Your average APR on this debt.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="pt-6">
          <Button type="submit" onClick={form.handleSubmit(onSubmit)} disabled={isPending} size="lg" className="w-full sm:w-auto">
            {isPending ? 'Analyzing...' : 'Reveal My Structure'}
            {!isPending && <ArrowRight className="ml-2 h-5 w-5" />}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}