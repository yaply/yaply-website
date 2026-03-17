"use client";

import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Globe, Lock, Puzzle, Zap } from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";

const valueItems = [
  {
    icon: Lock,
    title: "Privacy First",
    description: "We avoid unnecessary tracking and keep data handling straightforward.",
  },
  {
    icon: Zap,
    title: "Performance",
    description: "Fast load times and low overhead are built into every feature decision.",
  },
  {
    icon: Globe,
    title: "Accessibility",
    description: "Yaply is designed to be usable across devices, layouts, and audiences.",
  },
  {
    icon: Puzzle,
    title: "Simplicity",
    description: "Integration should take minutes, not a weekend of custom work.",
  },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Suspense fallback={<div>Loading...</div>}>
        <Header />
      </Suspense>

      <main className="flex-1">
        <section className="py-10 md:py-16">
          <div className="container px-4 md:px-6">
            <div className="mx-auto max-w-5xl space-y-8 md:space-y-10">
              <Link
                href="/"
                className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                <ArrowLeft className="mr-1 h-4 w-4" />
                Back to Home
              </Link>

              <div className="rounded-2xl border bg-card p-6 md:p-10">
                <h1 className="text-3xl md:text-5xl font-bold tracking-tight">About Yaply</h1>
                <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-3xl leading-relaxed">
                  Yaply exists to make website conversations easy to launch, easy to manage, and easy to trust. We focus on
                  speed, moderation, and practical developer experience so your community can grow without friction.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <article className="rounded-2xl border bg-card p-6">
                  <h2 className="text-xl font-semibold tracking-tight">Our Mission</h2>
                  <p className="mt-3 text-muted-foreground leading-relaxed">
                    Give creators and teams a modern commenting layer that feels native to their product, respects user
                    privacy, and performs reliably at scale.
                  </p>
                </article>

                <article className="rounded-2xl border bg-card p-6">
                  <h2 className="text-xl font-semibold tracking-tight">What Yaply Provides</h2>
                  <ul className="mt-3 space-y-2 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 mt-0.5 text-primary" />
                      Lightweight embed setup
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 mt-0.5 text-primary" />
                      Real-time discussion updates
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 mt-0.5 text-primary" />
                      Built-in moderation and spam defense
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 mt-0.5 text-primary" />
                      Clean UI with minimal performance impact
                    </li>
                  </ul>
                </article>
              </div>

              <article className="rounded-2xl border bg-card p-6 md:p-8">
                <h2 className="text-xl md:text-2xl font-semibold tracking-tight">Why We Built Yaply</h2>
                <p className="mt-3 text-muted-foreground leading-relaxed">
                  Most comment tools were either too heavy, too outdated, or too hard to integrate cleanly. Yaply was built
                  to be the practical alternative: fast defaults, clear controls, and predictable behavior for both users and
                  moderators.
                </p>
              </article>

              <section className="rounded-2xl border bg-card p-6 md:p-8">
                <h2 className="text-xl md:text-2xl font-semibold tracking-tight">Our Values</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {valueItems.map(item => {
                    const Icon = item.icon;
                    return (
                      <div key={item.title} className="rounded-xl border bg-background p-4">
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4 text-primary" />
                          <h3 className="font-semibold">{item.title}</h3>
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                      </div>
                    );
                  })}
                </div>
              </section>

              <article className="rounded-2xl border bg-card p-6 md:p-8">
                <h2 className="text-xl md:text-2xl font-semibold tracking-tight">Who We Are</h2>
                <p className="mt-3 text-muted-foreground leading-relaxed">
                  Yaply is built by an independent developer and shaped by feedback from early users. The roadmap stays focused
                  on useful improvements, stable moderation workflows, and keeping the product approachable for teams of any size.
                </p>
              </article>

              <section className="rounded-2xl border bg-card p-6 md:p-8 text-center">
                <h2 className="text-xl md:text-2xl font-semibold tracking-tight">Ready to integrate Yaply?</h2>
                <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
                  If you want comments that are fast, clean, and manageable from day one, you can start in just a few minutes.
                </p>
                <div className="mt-6 flex justify-center">
                  <Button size="lg" className="px-8 h-12 rounded-lg" asChild>
                    <Link href="/dashboard">
                      Let&apos;s go
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </section>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
