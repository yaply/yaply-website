"use client";

import { Suspense } from "react";
import { Yaply } from "@/components/yaply-logo"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Copy, Clock } from "lucide-react"
import { ArticleRating } from "@/components/article-rating"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"

export default function QuickStartGuidePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Suspense fallback={<div>Loading...</div>}>
        <Header />
      </Suspense>

      <main className="flex-1">
        <section className="py-10 md:py-16">
          <div className="container px-4 md:px-6 max-w-4xl mx-auto">
            <div className="mb-8">
              <Link href="/help" className="text-sm text-muted-foreground hover:text-primary flex items-center mb-4">
                <ArrowLeft className="mr-1 h-4 w-4" />
                Back to Help Center
              </Link>

              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />3 min read
                </div>
                <div className="text-sm text-muted-foreground">Getting Started</div>
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tighter mb-4">Quick Start Guide</h1>
              <p className="text-lg text-muted-foreground">
                Get Yaply comments running on your website in under 5 minutes with this step-by-step guide.
              </p>
            </div>

            <div className="prose prose-gray dark:prose-invert max-w-none">
              <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-8">
                <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">This tutorial has moved to Onboarding.</h3>
                <ul className="text-blue-800 dark:text-blue-200 mb-0 space-y-1">
                  <li className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400 mt-2 flex-shrink-0"></div>
                    <span>You may now check how to embed your comments, taillored to your website, via the Dashboard.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
