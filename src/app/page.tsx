import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LinyaLogo } from "@/components/linya/linya-logo";
import { JourneyLine } from "@/components/linya/journey-line";
import { journeys, steps } from "@/data/mock-data";

export default function LandingPage() {
  const demoJourney = journeys[0];
  const demoSteps = steps.filter((s) => s.journeyId === demoJourney.id);

  return (
    <div className="app-gradient min-h-screen">
      <header className="leather-header">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <LinyaLogo size="lg" onDark />
          <Link href="/login">
            <Button variant="secondary" size="sm" className="border-paper-shadow/40 bg-paper-aged/90">
              Sign in
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6">
        <section className="journal-page rounded-sm px-6 py-16 text-center journal-page-padded sm:px-10">
          <p className="animate-fade-up stagger-1 journal-date mb-4 inline-flex items-center gap-2 rounded-sm border border-paper-shadow bg-paper-aged/50 px-4 py-1.5 not-italic">
            <BookOpen className="h-4 w-4 text-accent" />
            Every change has a story.
          </p>
          <h1 className="animate-fade-up stagger-2 font-display text-5xl font-bold leading-tight tracking-tight text-ink sm:text-6xl">
            Your journey,
            <br />
            <span className="text-accent">written.</span>
          </h1>
          <p className="animate-fade-up stagger-3 mx-auto mt-6 max-w-xl text-lg text-ink-muted">
            Linya is a journal for measurable change. Write your line from{" "}
            <strong className="font-display text-ink">Beg</strong> to{" "}
            <strong className="font-display text-ink">End</strong>, add Steps
            along the way, and let others witness your story.
          </p>
          <div className="animate-fade-up stagger-4 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/home">
              <Button size="lg" className="gap-2 px-8">
                Open your journal
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/explore">
              <Button variant="secondary" size="lg">
                Read other lines
              </Button>
            </Link>
          </div>
        </section>

        <section className="journal-page mx-auto mt-8 max-w-2xl rounded-sm p-8 journal-page-padded shadow-lg">
          <p className="journal-date mb-2 text-center">Sample entry</p>
          <h2 className="mb-6 text-center font-display text-xl font-semibold text-ink">
            {demoJourney.icon} {demoJourney.title}
          </h2>
          <JourneyLine
            steps={demoSteps}
            themeColor={demoJourney.themeColor}
            showBubbles
          />
          <p className="social-muted mt-6 text-center">
            Sometimes our lines intertwine.
          </p>
        </section>

        <section className="mt-12 grid gap-5 sm:grid-cols-3">
          {[
            {
              title: "Journey-first",
              desc: "The Journey is the hero. Progress, Steps, and transformation lead — not clout.",
            },
            {
              title: "Warm witness",
              desc: "Others can cheer from the margin — support without stealing the page.",
            },
            {
              title: "Real progress",
              desc: "Setbacks, restarts, pivots — your line can bend. Every change has a story.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="journal-page rounded-sm p-6 journal-page-padded"
            >
              <h3 className="font-display text-lg font-semibold text-ink">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-ink-muted">{item.desc}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
