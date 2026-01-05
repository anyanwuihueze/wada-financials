import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function HomePage() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-background');

  return (
    <div className="relative isolate flex flex-1 flex-col">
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
        <div className="absolute inset-0 bg-background/60 backdrop-blur-sm"></div>
      </div>
      <div className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center text-center">
        <div className="rounded-lg bg-background/80 p-8 shadow-2xl">
          <h1 className="font-headline text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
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
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="lg">
              <Link href="/login">Log in</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
