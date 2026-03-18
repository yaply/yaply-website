"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Shield, Zap, BarChart, ChevronUp, Clock, HardDrive, Rocket } from "lucide-react";
import { FloatingComments } from "@/components/floating-comments";
import { useEffect, useState, Suspense } from "react";
import { Header } from "@/components/Header";
import { Yaply } from "@/components/yaply-logo";
import AdUnit from "@/components/ad-unit";

interface LoggedInUserProfile {
  userId: string;
  userName: string | null;
  userDisplayName: string | null;
  userPfp: string | null;
  hasNotifications?: boolean;
}

declare global {
  interface Window {
    Yaply?: {
      create: (id: string) => {
        init: (options: {
          website_id: string;
          theme: "light" | "dark";
        }) => void;
      } | null;
    };
  }
}

export default function Home() {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [userData, setUserData] = useState<LoggedInUserProfile | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const existingScript = document.querySelector('script[data-yaply-embed="true"]') as HTMLScriptElement | null;

    const initYaply = () => {
      if (!window.Yaply) return;

      const obj = window.Yaply.create("yaply");
      if (obj) {
        obj.init({
          website_id: "yaply",
          theme: "dark",
        });
      }
    };

    if (existingScript) {
      initYaply();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://yaply.chat/embed/s.js";
    script.async = true;
    script.setAttribute("data-yaply-embed", "true");

    script.onload = () => {
      initYaply();
    };

    document.body.appendChild(script);

    return () => {
      const container = document.getElementById("yaply");
      if (container) {
        container.innerHTML = "";
      }
    };
  }, []);

  const href = userData ? "/dashboard" : "/login";
  const text = userData ? "Go to Dashboard" : "Create Your Account";

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground selection:bg-primary/20">
      <Suspense fallback={<div className="h-16 border-b" />}>
        <Header setUserDataOutside={setUserData} />
      </Suspense>

      <main className="flex-1">
        {/* Sleek Minimal Hero Section */}
        <section className="relative overflow-hidden pt-20 pb-16 md:pt-24 md:pb-24 flex flex-col items-center justify-center text-center">
          <FloatingComments />
          
          <div className="container relative z-10 px-4 md:px-6 flex flex-col items-center space-y-8">
            <h1 className="sr-only">Yaply</h1>

            <div className="w-full max-w-4xl px-4">
              <Yaply interactive className="animate-float mx-auto h-auto w-full max-w-[340px] sm:max-w-[460px] md:max-w-[580px]" />
            </div>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
              A lightning-fast, highly customizable commenting system that boosts engagement and builds community. Set it up in minutes.
            </p>
            
            <div className="flex gap-4 pt-4">
              <Link href={href}>
                <Button size="lg" className="rounded-lg px-8 h-12 text-base">
                  {text} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="container relative z-10 max-w-5xl px-4 mt-16 md:mt-20">
            <div className="bg-card rounded-2xl border shadow-2xl overflow-hidden ring-1 ring-black/5 dark:ring-white/5">
              <div className="flex items-center gap-2 p-4 border-b bg-muted/40">
                <div className="h-3 w-3 rounded-full bg-red-500/90" />
                <div className="h-3 w-3 rounded-full bg-yellow-500/90" />
                <div className="h-3 w-3 rounded-full bg-green-500/90" />
                <span className="ml-2 text-xs font-medium text-muted-foreground tracking-wider uppercase">Live Demo</span>
              </div>
              <div className="h-[450px] md:h-[550px] bg-background">
                <div id="yaply" className="yaply-demo h-full w-full" />
              </div>
            </div>
          </div>
          
          {/* Subtle gradient glow behind the demo card */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
        </section>

        {/* Interactive Features Section */}
        <section id="features" className="py-24 border-t bg-muted/20">
          <div className="container px-4 md:px-6">
            <div className="text-center mb-16 space-y-4 max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Everything you need</h2>
              <p className="text-lg text-muted-foreground">
                Explore the capabilities that make Yaply the most powerful and intuitive commenting platform.
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start max-w-6xl mx-auto">
              <div className="flex flex-col gap-6">
                <div
                  onClick={() => setActiveStep(1)}
                  className={`p-6 rounded-2xl cursor-pointer transition-all duration-300 border ${
                    activeStep === 1
                      ? "bg-background border-primary/20 shadow-sm ring-1 ring-primary/10"
                      : "bg-transparent border-transparent hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl flex items-center justify-center ${activeStep === 1 ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                      <Zap className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">Blazing Fast</h3>
                      <p className="text-muted-foreground mt-1">
                        Optimized for speed to ensure zero impact on your site's performance.
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => setActiveStep(2)}
                  className={`p-6 rounded-2xl cursor-pointer transition-all duration-300 border ${
                    activeStep === 2
                      ? "bg-background border-primary/20 shadow-sm ring-1 ring-primary/10"
                      : "bg-transparent border-transparent hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl flex items-center justify-center ${activeStep === 2 ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                      <Shield className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">Advanced Moderation</h3>
                      <p className="text-muted-foreground mt-1">
                        Equipped with robust tools to keep your community safe, clean, and completely spam-free.
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => setActiveStep(3)}
                  className={`p-6 rounded-2xl cursor-pointer transition-all duration-300 border ${
                    activeStep === 3
                      ? "bg-background border-primary/20 shadow-sm ring-1 ring-primary/10"
                      : "bg-transparent border-transparent hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl flex items-center justify-center ${activeStep === 3 ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                      <BarChart className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">In-Depth Analytics</h3>
                      <p className="text-muted-foreground mt-1">
                        Gain valuable insights into your community's engagement trends and growth metrics.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:sticky top-24">
                <div className="bg-card rounded-2xl border shadow-xl overflow-hidden ring-1 ring-black/5 dark:ring-white/5 h-[450px] flex items-center justify-center p-8 transition-all duration-500 relative">
                  
                  {/* Lightning Fast Preview */}
                  <div className={`absolute inset-0 flex items-center justify-center p-8 transition-opacity duration-500 ${activeStep === 1 ? 'opacity-100 relative z-10' : 'opacity-0 pointer-events-none'}`}>
                    <div className="w-full max-w-sm space-y-8">
                      <div className="flex items-center justify-center gap-3 text-emerald-500">
                        <Rocket className="h-8 w-8" />
                        <span className="text-2xl font-semibold tracking-tight">Lightning Fast</span>
                      </div>
                      <div className="space-y-4 bg-muted/40 p-6 rounded-2xl border">
                        <div className="flex items-center gap-3 text-foreground">
                          <Clock className="h-5 w-5 text-blue-500" />
                          <span className="font-medium">Loads in under 2 seconds</span>
                        </div>
                        <div className="flex items-center gap-3 text-foreground">
                          <HardDrive className="h-5 w-5 text-purple-500" />
                          <span className="font-medium">Just 10KB embed script</span>
                        </div>
                        <div className="flex items-center gap-3 text-foreground">
                          <Zap className="h-5 w-5 text-yellow-500" />
                          <span className="font-medium">Zero performance impact</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Moderation Preview Placeholder */}
                  <div className={`absolute inset-0 flex items-center justify-center p-8 transition-opacity duration-500 ${activeStep === 2 ? 'opacity-100 relative z-10' : 'opacity-0 pointer-events-none'}`}>
                    <div className="w-full max-w-sm bg-muted/40 p-6 rounded-2xl border flex flex-col items-center justify-center h-full space-y-4">
                      <Shield className="h-10 w-10 text-muted-foreground/50" />
                      <p className="font-medium text-muted-foreground text-center">Interactive moderation dashboard preview goes here.</p>
                    </div>
                  </div>

                  {/* Analytics Preview Placeholder */}
                  <div className={`absolute inset-0 flex items-center justify-center p-8 transition-opacity duration-500 ${activeStep === 3 ? 'opacity-100 relative z-10' : 'opacity-0 pointer-events-none'}`}>
                    <div className="w-full max-w-sm bg-muted/40 p-6 rounded-2xl border flex flex-col items-center justify-center h-full space-y-4">
                      <BarChart className="h-10 w-10 text-muted-foreground/50" />
                      <p className="font-medium text-muted-foreground text-center">Charts and analytics visualizations go here.</p>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </section>

        <AdUnit />
      </main>

      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 p-3 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 z-50"
          aria-label="Scroll to top"
        >
          <ChevronUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
