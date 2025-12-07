"use client";

import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink, Check, Lock, Globe, Puzzle, Zap } from "lucide-react";
import { Header } from "@/components/Header";

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Suspense fallback={<div>Loading...</div>}>
        <Header />
      </Suspense>
      <main className="flex-1">
        <section className="py-10 md:py-16">
          <div className="container px-4 md:px-6">
            {/* Top */}
            <div className="flex flex-col items-center text-center space-y-4 mb-10 md:mb-12">
              <Link href="/" className="text-sm text-muted-foreground hover:text-primary flex items-center mb-2">
                <ArrowLeft className="mr-1 h-4 w-4" />
                Back to Home
              </Link>
              <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tighter">About Yaply</h1>
              <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto">
                Learn who we are, why Yaply exists, and how we aim to simplify modern website engagement.
              </p>
            </div>

            <div className="max-w-3xl mx-auto space-y-10 md:space-y-16 text-left">
              {/* Mission */}
              <div className="space-y-6">
                <h2 className="text-xl md:text-2xl font-bold">Our Mission</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Yaply was built with a simple goal: to make it incredibly easy for any website owner to add a
                  fast, privacy-friendly, and customizable comment system without relying on bloated third‑party
                  platforms. We believe communities should belong to creators—not to big platforms that monetize their
                  data.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Many existing comment systems are slow, outdated, or difficult to integrate. Yaply focuses on
                  providing a clean, modern alternative that performs well, works everywhere, and keeps both developers
                  and users happy.
                </p>
              </div>

              {/* What Yaply Does */}
              <div className="space-y-6">
                <h2 className="text-xl md:text-2xl font-bold">What Yaply Provides</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Yaply is a lightweight embed‑based commenting solution for blogs, documentation sites, portfolios,
                  news articles, product pages, and more. Our goal is to create a comment layer that integrates smoothly
                  into your site without requiring complicated setup.
                </p>
                <ul className="space-y-3 text-muted-foreground">
                  <li><Check className="inline h-4 w-4 mr-2" /> Simple one‑line installation with a small JavaScript snippet</li>
                  <li><Check className="inline h-4 w-4 mr-2" /> A clean and responsive UI that matches any website</li>
                  <li><Check className="inline h-4 w-4 mr-2" /> Real‑time comment syncing powered by fast backend infrastructure</li>
                  <li><Check className="inline h-4 w-4 mr-2" /> Built‑in moderation tools and spam protection</li>
                  <li><Check className="inline h-4 w-4 mr-2" /> Secure storage of comments using scalable cloud hosting</li>
                  <li><Check className="inline h-4 w-4 mr-2" /> Designed to load fast and minimize impact on your site performance</li>
                </ul>
              </div>

              {/* Why Yaply Exists */}
              <div className="space-y-6">
                <h2 className="text-xl md:text-2xl font-bold">Why We Built Yaply</h2>
                <p className="text-muted-foreground leading-relaxed">
                  The idea for Yaply came from a simple frustration: adding comments to a website shouldn’t require
                  dealing with heavy libraries, third‑party trackers, or complex server setups. As developers ourselves,
                  we wanted something that just works—fast, clean, and easy.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Yaply aims to give creators full control over their communities, ensuring comments remain lightweight,
                  respectful of user privacy, and easy to manage.
                </p>
              </div>

              {/* Values */}
              <div className="space-y-6">
                <h2 className="text-xl md:text-2xl font-bold">Our Values</h2>
                <ul className="space-y-3 text-muted-foreground">
                  <li><Lock className="inline h-4 w-4 mr-2" /> <strong>Privacy First</strong> — We do not track users unnecessarily or sell data.</li>
                  <li><Zap className="inline h-4 w-4 mr-2" /> <strong>Performance</strong> — Every script is optimized for speed and minimal impact.</li>
                  <li><Globe className="inline h-4 w-4 mr-2" /> <strong>Accessibility</strong> — Yaply aims to be usable by everyone, on any device.</li>
                  <li><Puzzle className="inline h-4 w-4 mr-2" /> <strong>Simplicity</strong> — Integration should take minutes, not hours.</li>
                </ul>
              </div>

              {/* Background */}
              <div className="space-y-6">
                <h2 className="text-xl md:text-2xl font-bold">Who We Are</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Yaply is developed and maintained by an independent developer passionate about building practical tools
                  for the web. The project continues to grow through feedback from early users, and the goal is to keep
                  improving the platform while keeping it accessible to everyone.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  If you have suggestions, feature requests, or questions, we&apos;re always happy to hear from you.
                </p>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-16 md:mt-20 text-center">
              <h2 className="text-xl md:text-2xl font-bold mb-4">Ready to integrate Yaply?</h2>
              <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                Join hundreds of creators already using Yaply to build stronger communities.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="px-8 w-full sm:w-auto" asChild>
                  <Link href="/dashboard">
                    Let's go
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
