"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight } from "lucide-react";

import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { allYaplyFeatures, yaplyFeatureCategories } from "@/lib/yaply-features";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function FeaturesPage() {
  const [activeFeatureSlug, setActiveFeatureSlug] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const groupedFeatures = yaplyFeatureCategories
    .map(category => ({
      category,
      items: allYaplyFeatures.filter(feature => feature.category === category),
    }))
    .filter(group => group.items.length > 0);

  const activeFeature = useMemo(
    () => allYaplyFeatures.find(feature => feature.slug === activeFeatureSlug) ?? null,
    [activeFeatureSlug]
  );

  const activeFeatureImages = useMemo(() => {
    if (!activeFeature) return [];
    if (activeFeature.images && activeFeature.images.length > 0) return activeFeature.images;
    if (activeFeature.image) return [activeFeature.image];
    return [];
  }, [activeFeature]);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [activeFeatureSlug]);

  const showPrevImage = () => {
    setActiveImageIndex(prev => (prev - 1 + activeFeatureImages.length) % activeFeatureImages.length);
  };

  const showNextImage = () => {
    setActiveImageIndex(prev => (prev + 1) % activeFeatureImages.length);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Suspense fallback={<div className="h-16 border-b" />}>
        <Header />
      </Suspense>

      <main className="flex-1">
        <section className="py-10 md:py-16">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center text-center space-y-4 mb-10 md:mb-12">
              <Link href="/#features" className="text-sm text-muted-foreground hover:text-primary flex items-center mb-2">
                <ArrowLeft className="mr-1 h-4 w-4" />
                Back to Home
              </Link>
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight">All Yaply Features</h1>
              <p className="text-base md:text-lg text-muted-foreground max-w-2xl">
                Discover everything included in Yaply, from fast performance and moderation to customization, analytics,
                and community growth tools.
              </p>
            </div>

            <div className="max-w-6xl mx-auto space-y-12">
              {groupedFeatures.map(group => (
                <div key={group.category} className="space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl md:text-2xl font-semibold">{group.category}</h2>
                    <span className="text-sm text-muted-foreground">{group.items.length} features</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {group.items.map(feature => {
                      const Icon = feature.icon;
                      const previewImage = feature.images?.[0] ?? feature.image;

                      return (
                        <button
                          key={feature.id}
                          type="button"
                          onClick={() => setActiveFeatureSlug(feature.slug)}
                          className="group w-full text-left rounded-2xl border bg-card p-5 shadow-sm transition-colors hover:border-primary/35"
                        >
                          {previewImage && (
                            <div className="relative mb-4 w-full aspect-video overflow-hidden rounded-xl border bg-muted/40">
                              <Image
                                src={previewImage.src}
                                alt={previewImage.alt}
                                fill
                                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                              />
                            </div>
                          )}

                          <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                            <Icon className="h-5 w-5" />
                          </div>
                          <h3 className="text-lg font-semibold">{feature.title}</h3>
                          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{feature.description}</p>

                          <div className="mt-4 inline-flex items-center text-sm font-medium text-primary">
                            View details
                            <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-14 text-center">
              <Button size="lg" asChild>
                <Link href="/register">
                  Start with Yaply
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Dialog open={Boolean(activeFeature)} onOpenChange={open => !open && setActiveFeatureSlug(null)}>
        <DialogContent className="w-[calc(100%-1.25rem)] sm:w-full max-w-4xl max-h-[90vh] overflow-y-auto p-0 rounded-xl">
          {activeFeature && (
            <div className="p-5 md:p-8">
              <DialogHeader className="text-left">
                <div className="inline-flex w-fit items-center rounded-full bg-primary/10 text-primary text-xs font-medium px-3 py-1 mb-3">
                  {activeFeature.category}
                </div>
                <DialogTitle className="text-2xl md:text-3xl leading-tight">{activeFeature.title}</DialogTitle>
                <DialogDescription className="text-base">{activeFeature.description}</DialogDescription>
              </DialogHeader>

              {activeFeatureImages.length > 0 && (
                <div className="relative mt-6 w-full aspect-video overflow-hidden rounded-xl border bg-muted/40">
                  <Image
                    src={activeFeatureImages[activeImageIndex].src}
                    alt={activeFeatureImages[activeImageIndex].alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 960px"
                    className="object-cover"
                  />

                  {activeFeatureImages.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={showPrevImage}
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors flex items-center justify-center"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={showNextImage}
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors flex items-center justify-center"
                        aria-label="Next image"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>

                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
                        {activeFeatureImages.map((image, index) => (
                          <button
                            key={`${image.src}-${index}`}
                            type="button"
                            onClick={() => setActiveImageIndex(index)}
                            className={`h-2.5 w-2.5 rounded-full transition-colors ${
                              index === activeImageIndex ? "bg-white" : "bg-white/45 hover:bg-white/70"
                            }`}
                            aria-label={`Show image ${index + 1}`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              <p className="mt-6 text-muted-foreground leading-relaxed">{activeFeature.details}</p>

              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-3">What you get</h3>
                <ul className="space-y-2">
                  {activeFeature.highlights.map(highlight => (
                    <li key={highlight} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-primary mt-1 shrink-0" />
                      <span className="text-sm md:text-base text-muted-foreground">{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
