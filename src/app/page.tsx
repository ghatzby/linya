import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LinyaLogo } from "@/components/linya/linya-logo";
import { JourneyLine } from "@/components/linya/journey-line";
import { journeys, steps } from "@/data/mock-data";

export default function LandingPage() {
  const demoJourney = journeys[0];
  const demoSteps = steps.filter((s) => s.journeyId === demoJourney.id);

  return (
    <div className="app-gradient min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <LinyaLogo size="lg" />
        <Link href="/login">
          <Button variant="secondary" size="sm">
            Sign in
          </Button>
        </Link>
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-20">
        <section className="py-16 text-center">
          <p className="animate-fade-up stagger-1 mb-4 inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-1.5 text-sm text-amber-700">
            <Sparkles className="h-4 w-4" />
            Every change has a story.
          </p>
          <h1 className="animate-fade-up stagger-2 font-display text-5xl font-bold leading-tight tracking-tight text-stone-900 sm:text-6xl">
            Your journey,
            <br />
            <span className="text-amber-600">visible.</span>
          </h1>
          <p className="animate-fade-up stagger-3 mx-auto mt-6 max-w-xl text-lg text-stone-500">
            Linya is a warm social journey app. Create measurable journeys from{" "}
            <strong className="text-stone-700">Beg</strong> to{" "}
            <strong className="text-stone-700">End</strong>, add Steps along the
            way, receive Cheers, and see how your lines Intertwine.
          </p>
          <div className="animate-fade-up stagger-4 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/home">
              <Button size="lg" className="gap-2 px-8">
                Start your line
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/explore">
              <Button variant="secondary" size="lg">
                Explore Journeys
              </Button>
            </Link>
          </div>
        </section>

        <section className="glass-card mx-auto max-w-2xl rounded-3xl p-8 shadow-lg">
          <p className="mb-2 text-center text-sm text-stone-400">
            Everyone has their own line
          </p>
          <h2 className="mb-6 text-center text-xl font-semibold text-stone-800">
            {demoJourney.icon} {demoJourney.title}
          </h2>
          <JourneyLine
            steps={demoSteps}
            themeColor={demoJourney.themeColor}
            showBubbles
          />
          <p className="mt-6 text-center text-sm text-stone-500">
            Sometimes our lines intertwine.
          </p>
        </section>

        <section className="mt-20 grid gap-6 sm:grid-cols-3">
          {[
            {
              title: "Journey-first",
              desc: "The Journey is the hero. Progress, Steps, and transformation lead — not clout.",
            },
            {
              title: "Warm support",
              desc: "Cheers, not likes. Cheerers, not followers. Thank someone, not tags.",
            },
            {
              title: "Real progress",
              desc: "Setbacks, restarts, pivots — your line can bend. Every change has a story.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/60 bg-white/50 p-6 backdrop-blur-sm"
            >
              <h3 className="font-display text-lg font-semibold text-stone-800">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-stone-500">{item.desc}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
