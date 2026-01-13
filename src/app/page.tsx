import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Bot, Lightbulb, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function HomePage() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-background');
  const featureAnalysis = PlaceHolderImages.find((img) => img.id === 'feature-analysis');
  const featureReflection = PlaceHolderImages.find((img) => img.id === 'feature-reflection');

  const features = [
    {
      icon: <ShieldCheck className="w-8 h-8 text-primary" />,
      title: 'Clarify Your Structure',
      description: 'Answer a few simple questions to get a clear, honest picture of your financial foundation.',
    },
    {
      icon: <Lightbulb className="w-8 h-8 text-primary" />,
      title: 'Reveal Key Insights',
      description: 'Instantly see your financial drag—the hidden costs slowing you down—and the single most important lever to pull.',
    },
    {
      icon: <Bot className="w-8 h-8 text-primary" />,
      title: 'Build Better Habits',
      description: 'Use our AI-powered mentor to reflect on your weekly decisions and reinforce positive financial behaviors.',
    },
  ];

  return (
    <div className="flex flex-1 flex-col">
      {/* Hero Section */}
      <section className="relative isolate py-24 sm:py-32">
        <div className="absolute inset-0 -z-10 h-full w-full">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              quality={100}
              className="object-cover"
              data-ai-hint={heroImage.imageHint}
              priority
            />
          )}
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm"></div>
        </div>
        <div className="mx-auto max-w-2xl text-center px-4">
          <div className="rounded-lg bg-background/80 p-8 shadow-2xl">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
              Build Your Financial Bedrock
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Foundation First guides you to strengthen your financial structure before
              chasing growth. We help you identify and correct inefficiencies, one
              step at a time.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Button asChild size="lg">
                <Link href="/signup">
                  Get Started for Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 sm:py-24 bg-card">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl lg:text-center">
            <h2 className="text-base font-semibold leading-7 text-primary">How It Works</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              A clear path to financial stability.
            </p>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              We focus on three simple steps to move you from confusion to clarity and control.
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
              {features.map((feature) => (
                <div key={feature.title} className="flex flex-col items-center text-center lg:items-start lg:text-left">
                  <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10">
                    {feature.icon}
                  </div>
                  <dt className="mt-4 font-semibold text-foreground text-xl">{feature.title}</dt>
                  <dd className="mt-2 flex-auto text-base leading-7 text-muted-foreground">{feature.description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
      
      {/* Feature Showcase 1: AI Reflection */}
      <section className="overflow-hidden bg-background py-16 sm:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-2xl grid-cols-1 gap-x-8 gap-y-16 sm:gap-y-20 lg:mx-0 lg:max-w-none lg:grid-cols-2 lg:items-center">
            <div className="lg:pr-8 lg:pt-4">
              <div className="lg:max-w-lg">
                <h2 className="text-base font-semibold leading-7 text-primary">Your Personal Mentor</h2>
                <p className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">AI-Powered Reflections</p>
                <p className="mt-6 text-lg leading-8 text-muted-foreground">
                  Log your financial decisions and receive guidance from our Gemini-powered AI. It acts as a calm mentor, helping you understand your habits and reinforce positive changes without giving prescriptive advice.
                </p>
                <div className="mt-8 rounded-lg border bg-card p-6 shadow-sm">
                  <p className="text-sm text-muted-foreground italic">"This week I avoided an impulse buy and put that money towards my credit card."</p>
                  <div className="mt-4 flex items-start gap-3">
                      <Bot className="h-5 w-5 text-primary flex-shrink-0 mt-1"/>
                      <p className="text-primary font-medium">
                        "Excellent work. You practiced restraint and prioritized reducing your financial drag. This single decision strengthens your foundation."
                      </p>
                  </div>
                </div>
              </div>
            </div>
            {featureReflection &&
              <Image
                src={featureReflection.imageUrl}
                alt={featureReflection.description}
                data-ai-hint={featureReflection.imageHint}
                className="w-full max-w-none rounded-xl shadow-xl ring-1 ring-border sm:w-[57rem] md:-ml-4 lg:-ml-0"
                width={2432}
                height={1442}
              />
            }
          </div>
        </div>
      </section>

      {/* Feature Showcase 2: Analysis */}
      <section className="overflow-hidden bg-card py-16 sm:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-2xl grid-cols-1 gap-x-8 gap-y-16 sm:gap-y-20 lg:mx-0 lg:max-w-none lg:grid-cols-2 lg:items-center">
            <div className="lg:pl-8 lg:pt-4 lg:col-start-2">
              <div className="lg:max-w-lg">
                <h2 className="text-base font-semibold leading-7 text-primary">Instant Clarity</h2>
                <p className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Understand Your Inefficiency</p>
                <p className="mt-6 text-lg leading-8 text-muted-foreground">
                  Stop guessing. Our analysis reveals the estimated monthly cost of structural inefficiencies like high-interest debt. This isn't about shame; it's about giving you a clear, actionable target.
                </p>
              </div>
            </div>
            <div className="lg:col-start-1 lg:row-start-1">
             {featureAnalysis &&
                <Image
                  src={featureAnalysis.imageUrl}
                  alt={featureAnalysis.description}
                  data-ai-hint={featureAnalysis.imageHint}
                  className="w-full max-w-none rounded-xl shadow-xl ring-1 ring-border sm:w-[57rem] md:ml-4 lg:ml-0"
                  width={2432}
                  height={1442}
                />
              }
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 sm:py-32 bg-background">
        <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Ready to build your foundation?
            </h2>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Start your journey toward financial stability today. It's free to get started.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Button asChild size="lg">
                <Link href="/signup">
                  Create Your Account
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
        </div>
      </section>
    </div>
  );
}
