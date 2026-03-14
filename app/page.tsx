"use client";

import { Yaply } from "@/components/yaply-logo";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Shield, Zap, BarChart, ThumbsUp, ChevronUp, ChevronDown, Clock, HardDrive, Rocket } from "lucide-react";
import { AnimatedBackground } from "@/components/animated-background";
import { FloatingComments } from "@/components/floating-comments";
import { TypingAnimation } from "@/components/typing-animation";
import { AnimatedGradientText } from "@/components/animated-gradient-text";
import { useEffect, useState, Suspense } from "react";
import { Header } from "@/components/Header";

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
      const currentScrollY = window.scrollY;
      setShowScrollTop(currentScrollY > 300);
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
      // Optional cleanup of just the container contents on unmount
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
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900 dark:to-indigo-900">
      <Suspense fallback={<div>Loading...</div>}>
        <Header setUserDataOutside={setUserData} />
      </Suspense>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-12 md:py-24 lg:py-32">
          <AnimatedBackground />
          <FloatingComments />

          <div className="container relative z-10 px-4 md:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
              <div className="flex-1 text-center lg:text-left space-y-6 lg:space-y-8">
                <Yaply className="h-20 md:h-24 lg:h-32 w-auto mx-auto lg:mx-0 animate-float" />

                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight max-w-3xl leading-tight">
                  The <AnimatedGradientText text="easiest" /> way to bring your community closer.
                </h1>

                <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl leading-relaxed min-h-[4rem] md:min-h-[5rem] lg:min-h-[6rem]">
                  A powerful, lightning-fast commenting system that{" "}
                  <TypingAnimation
                    texts={[
                      "engages your audience.",
                      "builds community.",
                      "increases user retention.",
                      "boosts interaction.",
                      "you can set up in minutes.",
                    ]}
                    className="text-primary font-medium"
                  />
                </p>

                <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center lg:justify-start">
                  <Link href={href} className="w-full sm:w-auto">
                    <Button
                      size="lg"
                      className="w-full px-6 py-3 text-base group shadow-lg hover:shadow-xl transition-shadow"
                    >
                      {text}
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="flex-1 max-w-xl w-full">
                <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-lg rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
                  <div className="flex items-center gap-2 p-3 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50">
                    <div className="h-3 w-3 rounded-full bg-red-500" />
                    <div className="h-3 w-3 rounded-full bg-yellow-500" />
                    <div className="h-3 w-3 rounded-full bg-green-500" />
                    <div className="ml-2 text-sm font-medium">Demo Comment Section</div>
                  </div>

                  <div className="p-4 md:p-5">
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white overflow-hidden h-[420px] md:h-[520px]">
                      <div id="yaply" className="yaply-demo h-full w-full" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-80 bg-gradient-to-t from-[hsl(var(--background))] to-transparent pointer-events-none"></div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-12 md:py-20 lg:py-24 bg-[hsl(var(--background))] dark:bg-[hsl(var(--background))]">
          <div className="container px-4 md:px-6 lg:px-8">
            <div className="text-center mb-12 lg:mb-16">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4 bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] bg-clip-text text-transparent">
                A Feature Set That Empowers
              </h2>
              <p className="text-base md:text-lg text-[hsl(var(--muted-foreground))] max-w-3xl mx-auto leading-relaxed">
                Explore the capabilities that make Yaply the most powerful and intuitive commenting platform on the web.
              </p>
            </div>

            <div className="hidden lg:grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
              <div className="flex flex-col gap-4">
                <div
                  onClick={() => setActiveStep(1)}
                  onMouseDown={(e) => e.preventDefault()}
                  className={`feature-item p-6 rounded-lg cursor-pointer transition-all duration-300 flex items-center gap-4 active:ring-2 active:ring-[hsl(var(--primary)/0.12)] active:bg-[hsl(var(--primary)/0.03)] focus:outline-none
                    ${
                      activeStep === 1
                        ? "border-[hsl(var(--primary))] ring-2 ring-[hsl(var(--primary)/0.12)] bg-[hsl(var(--primary)/0.03)]"
                        : "border border-[hsl(var(--border))] dark:border-[hsl(var(--border))]"
                    }`}
                >
                  <div className="p-2 rounded-lg text-[hsl(var(--primary-foreground))] bg-[hsl(var(--primary))]">
                    <Zap className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[hsl(var(--card-foreground))]">Blazing Fast Performance</h3>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">
                      Optimized for speed to ensure zero impact on your site&apos;s performance.
                    </p>
                  </div>
                </div>

                <div
                  onClick={() => setActiveStep(2)}
                  onMouseDown={(e) => e.preventDefault()}
                  className={`feature-item p-6 rounded-lg cursor-pointer transition-all duration-300 flex items-center gap-4 active:ring-2 active:ring-[hsl(var(--primary)/0.12)] active:bg-[hsl(var(--primary)/0.03)]
                    ${
                      activeStep === 2
                        ? "border-[hsl(var(--primary))] ring-2 ring-[hsl(var(--primary)/0.12)] bg-[hsl(var(--primary)/0.03)]"
                        : "border border-[hsl(var(--border))] dark:border-[hsl(var(--border))]"
                    }`}
                >
                  <div className="p-2 rounded-lg text-[hsl(var(--primary-foreground))] bg-[hsl(var(--primary))]">
                    <Shield className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[hsl(var(--card-foreground))]">Advanced Moderation</h3>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">
                      Tools to keep your community safe and spam-free.
                    </p>
                  </div>
                </div>

                <div
                  onClick={() => setActiveStep(3)}
                  onMouseDown={(e) => e.preventDefault()}
                  className={`feature-item p-6 rounded-lg cursor-pointer transition-all duration-300 flex items-center gap-4 active:ring-2 active:ring-[hsl(var(--primary)/0.12)] active:bg-[hsl(var(--primary)/0.03)]
                    ${
                      activeStep === 3
                        ? "border-[hsl(var(--primary))] ring-2 ring-[hsl(var(--primary)/0.12)] bg-[hsl(var(--primary)/0.03)]"
                        : "border border-[hsl(var(--border))] dark:border-[hsl(var(--border))]"
                    }`}
                >
                  <div className="p-2 rounded-lg text-[hsl(var(--primary-foreground))] bg-[hsl(var(--primary))]">
                    <BarChart className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[hsl(var(--card-foreground))]">In-Depth Analytics</h3>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">
                      Gain valuable insights into your community&apos;s engagement and growth.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:sticky top-20">
                <div className="bg-gradient-to-br from-[hsl(var(--secondary)/0.8)] to-[hsl(var(--card)/0.95)] dark:from-[hsl(var(--secondary)/0.06)] dark:to-[hsl(var(--card)/0.02)] p-8 rounded-xl shadow-lg h-[400px] flex items-center justify-center">
                  {activeStep === 1 && (
                    <div className="text-center space-y-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-center gap-3 text-green-600 dark:text-green-400">
                          <Rocket className="h-6 w-6" />
                          <span className="text-lg font-semibold">Lightning Fast</span>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center justify-center gap-2 text-[hsl(var(--foreground))]">
                            <Clock className="h-5 w-5 text-blue-500" />
                            <span className="font-medium">Loads in under 2 seconds</span>
                          </div>

                          <div className="flex items-center justify-center gap-2 text-[hsl(var(--foreground))]">
                            <HardDrive className="h-5 w-5 text-purple-500" />
                            <span className="font-medium">Just 10KB embed script</span>
                          </div>

                          <div className="flex items-center justify-center gap-2 text-[hsl(var(--foreground))]">
                            <Zap className="h-5 w-5 text-yellow-500" />
                            <span className="font-medium">Zero performance impact</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeStep === 2 && <div className="w-full h-full flex items-center justify-center">moderation preview</div>}
                  {activeStep === 3 && <div className="w-full h-full flex items-center justify-center">analytics preview</div>}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 p-3 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 z-50"
          aria-label="Scroll to top"
        >
          <ChevronUp className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}