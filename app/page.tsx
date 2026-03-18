"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  ArrowRight,
  Zap,
  ChevronUp,
  Clock,
  HardDrive,
  Rocket,
  ChevronLeft,
  ChevronRight,
  Expand,
} from "lucide-react";
import { FloatingComments } from "@/components/floating-comments";
import { useEffect, useState, Suspense } from "react";
import { Header } from "@/components/Header";
import { Yaply } from "@/components/yaply-logo";
import AdUnit from "@/components/ad-unit";
import Image from "next/image";
import { ImageModal } from "@/components/image-modal";
import { coreYaplyFeatures } from "@/lib/yaply-features";
import { useI18n } from "@/components/i18n-provider";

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
  const { copy } = useI18n();
  const heroCopy = copy.hero;
  const homeFeaturesCopy = copy.home.features;
  const homeFeatureCardsCopy = copy.home.features.initialCards;
  const features = coreYaplyFeatures.map(feature => {
    if (feature.id === 1) {
      return {
        ...feature,
        title: homeFeatureCardsCopy.blazingFast.title,
        description: homeFeatureCardsCopy.blazingFast.description,
        imageLabel: homeFeatureCardsCopy.blazingFast.imageLabel,
        imageAlt: homeFeatureCardsCopy.blazingFast.imageAlt,
        highlights: homeFeatureCardsCopy.blazingFast.highlights,
      };
    }

    if (feature.id === 2) {
      return {
        ...feature,
        title: homeFeatureCardsCopy.advancedModeration.title,
        description: homeFeatureCardsCopy.advancedModeration.description,
        imageLabel: homeFeatureCardsCopy.advancedModeration.imageLabel,
        imageAlt: homeFeatureCardsCopy.advancedModeration.imageAlt,
      };
    }

    if (feature.id === 3) {
      return {
        ...feature,
        title: homeFeatureCardsCopy.inDepthAnalytics.title,
        description: homeFeatureCardsCopy.inDepthAnalytics.description,
        imageLabel: homeFeatureCardsCopy.inDepthAnalytics.imageLabel,
        imageAlt: homeFeatureCardsCopy.inDepthAnalytics.imageAlt,
      };
    }

    return feature;
  });
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeStep, setActiveStep] = useState(features[0]?.id ?? 1);
  const [userData, setUserData] = useState<LoggedInUserProfile | null>(null);
  const [moderationImageIndex, setModerationImageIndex] = useState(0);
  const [enlargedGallery, setEnlargedGallery] = useState<"moderation" | "analytics" | null>(null);
  const [enlargedModerationIndex, setEnlargedModerationIndex] = useState(0);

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
  const text = userData ? heroCopy.ctaGoToDashboard : heroCopy.ctaCreateAccount;
  const moderationImages = ["/preview/mod1.png", "/preview/mod2.png", "/preview/mod3.png"] as const;
  const analyticsImage = "/preview/analytics1.png";
  const blazingFeatureId = features[0]?.id ?? 1;
  const moderationFeatureId = features[1]?.id ?? 2;
  const analyticsFeatureId = features[2]?.id ?? 3;
  const blazingFeature = features.find(feature => feature.id === blazingFeatureId) ?? features[0];
  const moderationFeature = features.find(feature => feature.id === moderationFeatureId) ?? features[1];
  const analyticsFeature = features.find(feature => feature.id === analyticsFeatureId) ?? features[2];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const showNextModerationImage = () => {
    setModerationImageIndex(prev => (prev + 1) % moderationImages.length);
  };

  const showPrevModerationImage = () => {
    setModerationImageIndex(prev => (prev - 1 + moderationImages.length) % moderationImages.length);
  };

  const openModerationImage = () => {
    setEnlargedModerationIndex(moderationImageIndex);
    setEnlargedGallery("moderation");
  };

  const openAnalyticsImage = () => {
    setEnlargedGallery("analytics");
  };

  const closeEnlargedImage = () => {
    setEnlargedGallery(null);
  };

  const showNextEnlargedModerationImage = () => {
    setEnlargedModerationIndex(prev => {
      const next = (prev + 1) % moderationImages.length;
      setModerationImageIndex(next);
      return next;
    });
  };

  const showPrevEnlargedModerationImage = () => {
    setEnlargedModerationIndex(prev => {
      const next = (prev - 1 + moderationImages.length) % moderationImages.length;
      setModerationImageIndex(next);
      return next;
    });
  };

  const modalImageUrl =
    enlargedGallery === "moderation"
      ? moderationImages[enlargedModerationIndex]
      : enlargedGallery === "analytics"
        ? analyticsImage
        : null;

  const renderBlazingFastPreview = (wrapperClass: string) => (
    <div
      className={wrapperClass}
      aria-hidden={activeStep !== blazingFeatureId}
    >
      <div className="h-full w-full p-4 sm:p-5 md:p-7">
        <div className="h-full w-full rounded-2xl border bg-gradient-to-br from-emerald-50/70 via-background to-background dark:from-emerald-950/20 dark:via-background dark:to-background p-4 sm:p-5 md:p-6">
          <div className="flex items-center gap-3 text-emerald-500 mb-5 md:mb-6">
            <Rocket className="h-7 w-7" />
            <span className="text-xl sm:text-2xl md:text-[1.65rem] font-semibold tracking-tight">{blazingFeature.title}</span>
          </div>
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center gap-3 text-foreground bg-card/70 border rounded-xl p-3.5">
              <Clock className="h-5 w-5 text-blue-500" />
              <span className="font-medium">{blazingFeature.highlights[0]}</span>
            </div>
            <div className="flex items-center gap-3 text-foreground bg-card/70 border rounded-xl p-3.5">
              <HardDrive className="h-5 w-5 text-purple-500" />
              <span className="font-medium">{blazingFeature.highlights[1]}</span>
            </div>
            <div className="flex items-center gap-3 text-foreground bg-card/70 border rounded-xl p-3.5">
              <Zap className="h-5 w-5 text-yellow-500" />
              <span className="font-medium">{blazingFeature.highlights[2]}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderModerationPreview = (wrapperClass: string) => (
    <div className={wrapperClass}>
      <button
        type="button"
        onClick={openModerationImage}
        className="absolute inset-0"
        aria-label="Open advanced moderation image in full size"
      >
        <Image
          src={moderationImages[moderationImageIndex]}
          alt={moderationFeature.imageAlt ?? "Advanced moderation dashboard preview"}
          fill
          sizes="(max-width: 1023px) 100vw, 58vw"
          className="object-cover object-top"
          priority
        />
      </button>
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent pointer-events-none" />

      {moderationImages.length > 1 && (
        <>
          <button
            type="button"
            onClick={showPrevModerationImage}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-black/45 text-white hover:bg-black/65 transition-colors flex items-center justify-center"
            aria-label="Previous moderation image"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={showNextModerationImage}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-black/45 text-white hover:bg-black/65 transition-colors flex items-center justify-center"
            aria-label="Next moderation image"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      <button
        type="button"
        onClick={openModerationImage}
        className="absolute top-4 right-4 z-20 inline-flex items-center gap-2 rounded-full bg-black/45 text-white px-3 py-1.5 text-xs font-medium hover:bg-black/65 transition-colors"
        aria-label="Enlarge moderation image"
      >
        <Expand className="h-3.5 w-3.5" />
        Enlarge
      </button>

      <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6 pointer-events-none">
        <div className="inline-flex items-center rounded-full bg-white/20 backdrop-blur px-3 py-1 text-xs font-semibold text-white uppercase tracking-wide mb-2.5">
          {moderationFeature.imageLabel ?? "Moderation"}
        </div>
        <h3 className="text-white text-2xl font-semibold tracking-tight">{moderationFeature.title}</h3>
      </div>
    </div>
  );

  const renderAnalyticsPreview = (wrapperClass: string) => (
    <div className={wrapperClass}>
      <button
        type="button"
        onClick={openAnalyticsImage}
        className="absolute inset-0"
        aria-label="Open analytics image in full size"
      >
        <Image
          src={analyticsImage}
          alt={analyticsFeature.imageAlt ?? "In-depth analytics dashboard preview"}
          fill
          sizes="(max-width: 1023px) 100vw, 58vw"
          className="object-cover object-top"
        />
      </button>
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent pointer-events-none" />
      <button
        type="button"
        onClick={openAnalyticsImage}
        className="absolute top-4 right-4 z-20 inline-flex items-center gap-2 rounded-full bg-black/45 text-white px-3 py-1.5 text-xs font-medium hover:bg-black/65 transition-colors"
        aria-label="Enlarge analytics image"
      >
        <Expand className="h-3.5 w-3.5" />
        Enlarge
      </button>
      <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6 pointer-events-none">
        <div className="inline-flex items-center rounded-full bg-white/20 backdrop-blur px-3 py-1 text-xs font-semibold text-white uppercase tracking-wide mb-2.5">
          {analyticsFeature.imageLabel ?? "Analytics"}
        </div>
        <h3 className="text-white text-2xl font-semibold tracking-tight">{analyticsFeature.title}</h3>
      </div>
    </div>
  );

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
              {heroCopy.description}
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
              <div className="flex items-center p-4 border-b bg-muted/40">
                <span className="text-xs font-medium text-muted-foreground tracking-wider uppercase">{heroCopy.liveDemo}</span>
              </div>
              <div className="h-[450px] md:h-[550px] bg-background">
                <div id="yaply" className="yaply-demo h-full w-full rounded-none" />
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
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">{homeFeaturesCopy.title}</h2>
              <p className="text-lg text-muted-foreground">
                {homeFeaturesCopy.description}
              </p>
              <div className="pt-2">
                <Button variant="outline" className="rounded-lg" asChild>
                  <Link href="/features">
                    {homeFeaturesCopy.more}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid lg:grid-cols-[0.75fr_1.25fr] gap-8 lg:gap-10 items-start max-w-[1320px] mx-auto">
              <div className="flex flex-col gap-6">
                {features.map(feature => {
                  const Icon = feature.icon;
                  return (
                    <div key={feature.id}>
                      <button
                        type="button"
                        onClick={() => setActiveStep(feature.id)}
                        className={`p-6 rounded-2xl text-left transition-all duration-300 border w-full ${
                          activeStep === feature.id
                            ? "bg-background border-primary/20 shadow-sm ring-1 ring-primary/10"
                            : "bg-transparent border-transparent hover:bg-black/5 dark:hover:bg-white/5"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-xl flex items-center justify-center ${activeStep === feature.id ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                            <Icon className="h-6 w-6" />
                          </div>
                          <div>
                            <h3 className="text-xl font-semibold">{feature.title}</h3>
                            <p className="text-muted-foreground mt-1">{feature.description}</p>
                          </div>
                        </div>
                      </button>

                      {activeStep === feature.id && (
                        <div className="lg:hidden mt-4">
                          {feature.id === blazingFeatureId &&
                            renderBlazingFastPreview("relative w-full min-h-[290px] sm:aspect-[16/9] bg-card rounded-[24px] border shadow-xl overflow-hidden ring-1 ring-black/5 dark:ring-white/5")}
                          {feature.id === moderationFeatureId &&
                            renderModerationPreview("relative w-full aspect-[16/9] bg-card rounded-[24px] border shadow-xl overflow-hidden ring-1 ring-black/5 dark:ring-white/5")}
                          {feature.id === analyticsFeatureId &&
                            renderAnalyticsPreview("relative w-full aspect-[16/9] bg-card rounded-[24px] border shadow-xl overflow-hidden ring-1 ring-black/5 dark:ring-white/5")}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="hidden lg:block lg:sticky top-20">
                <div className="relative w-full aspect-[16/9] bg-card rounded-[28px] border shadow-2xl overflow-hidden ring-1 ring-black/5 dark:ring-white/5">
                  {renderBlazingFastPreview(`absolute inset-0 transition-opacity duration-400 ${
                    activeStep === blazingFeatureId ? "opacity-100 z-10" : "opacity-0 pointer-events-none z-0"
                  }`)}
                  {renderModerationPreview(`absolute inset-0 transition-opacity duration-400 ${
                    activeStep === moderationFeatureId ? "opacity-100 z-10" : "opacity-0 pointer-events-none z-0"
                  }`)}
                  {renderAnalyticsPreview(`absolute inset-0 transition-opacity duration-400 ${
                    activeStep === analyticsFeatureId ? "opacity-100 z-10" : "opacity-0 pointer-events-none z-0"
                  }`)}
                </div>
              </div>
            </div>
          </div>
        </section>

        <AdUnit />
      </main>

      <ImageModal
        imageUrl={modalImageUrl}
        onClose={closeEnlargedImage}
        onPrev={enlargedGallery === "moderation" ? showPrevEnlargedModerationImage : undefined}
        onNext={enlargedGallery === "moderation" ? showNextEnlargedModerationImage : undefined}
        showShare={false}
      />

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
