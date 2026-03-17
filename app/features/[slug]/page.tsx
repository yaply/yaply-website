import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { notFound } from "next/navigation";

import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { allYaplyFeatures, getYaplyFeatureBySlug } from "@/lib/yaply-features";

interface FeatureDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return allYaplyFeatures.map(feature => ({ slug: feature.slug }));
}

export default async function FeatureDetailPage({ params }: FeatureDetailPageProps) {
  const { slug } = await params;
  const feature = getYaplyFeatureBySlug(slug);

  if (!feature) {
    notFound();
  }

  const Icon = feature.icon;
  const previewImage = feature.images?.[0] ?? feature.image;

  return (
    <div className="flex flex-col min-h-screen">
      <Suspense fallback={<div className="h-16 border-b" />}>
        <Header />
      </Suspense>

      <main className="flex-1">
        <section className="py-10 md:py-16">
          <div className="container px-4 md:px-6">
            <div className="max-w-4xl mx-auto">
              <Link href="/features" className="text-sm text-muted-foreground hover:text-primary inline-flex items-center mb-6">
                <ArrowLeft className="mr-1 h-4 w-4" />
                Back to all features
              </Link>

              <div className="rounded-2xl border bg-card p-6 md:p-8 shadow-sm">
                <div className="inline-flex items-center rounded-full bg-primary/10 text-primary text-xs font-medium px-3 py-1 mb-4">
                  {feature.category}
                </div>

                <div className="flex items-start gap-3 mb-4">
                  <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h1 className="text-2xl md:text-4xl font-bold tracking-tight">{feature.title}</h1>
                    <p className="text-base md:text-lg text-muted-foreground mt-2">{feature.description}</p>
                  </div>
                </div>

                {previewImage && (
                  <div className="relative mt-6 w-full aspect-video overflow-hidden rounded-xl border bg-muted/40">
                    <Image
                      src={previewImage.src}
                      alt={previewImage.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 960px"
                      className="object-cover"
                    />
                  </div>
                )}

                <p className="text-muted-foreground leading-relaxed mt-6">{feature.details}</p>

                <div className="mt-6">
                  <h2 className="text-lg font-semibold mb-3">What you get</h2>
                  <ul className="space-y-2">
                    {feature.highlights.map(highlight => (
                      <li key={highlight} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-primary mt-1 shrink-0" />
                        <span className="text-sm md:text-base text-muted-foreground">{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 text-center">
                <Button size="lg" asChild>
                  <Link href="/register">
                    Start with Yaply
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
