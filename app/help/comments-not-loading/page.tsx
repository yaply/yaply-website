"use client";

import { Suspense } from "react";
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, AlertTriangle, CheckCircle, Clock } from "lucide-react"
import { ArticleRating } from "@/components/article-rating"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"

export default function CommentsNotLoadingPage() {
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
                <div className="text-sm text-muted-foreground">Troubleshooting</div>
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tighter mb-4">Comments Not Loading</h1>
              <p className="text-lg text-muted-foreground">
                Fix issues with comments not appearing on your website with these troubleshooting steps.
              </p>
            </div>

            <div className="prose prose-gray dark:prose-invert max-w-none">
              <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg p-6 mb-8">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-2">Common Issue</h3>
                    <p className="text-red-800 dark:text-red-200 mb-0">
                      If your comments aren&apos;t loading, don&apos;t worry! This is usually a quick fix. Follow the steps below
                      to diagnose and resolve the issue.
                    </p>
                  </div>
                </div>
              </div>

              <h2>Quick Checklist</h2>
              <p>Before diving into detailed troubleshooting, check these common issues:</p>

              <div className="space-y-4 my-6">
                <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium mb-1">Verify your embed code is correct</h4>
                    <p className="text-sm text-muted-foreground">
                      Make sure you copied the complete embed code from your dashboard
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium mb-1">Check your site URL matches</h4>
                    <p className="text-sm text-muted-foreground">
                      The URL in your Yaply dashboard should match your website&apos;s URL
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium mb-1">Wait for the page to fully load</h4>
                    <p className="text-sm text-muted-foreground">
                      Comments load after the page content, so give it a few seconds
                    </p>
                  </div>
                </div>
              </div>

              <h2>Step 1: Check Browser Console</h2>
              <p>
                Open your browser&apos;s developer tools (F12 or right-click → &quot;Inspect&quot;) and look at the Console tab for any
                error messages related to Yaply. Yaply errors will usually start with <code>Yaply:</code>.
              </p>

              <h3>Common Console Errors:</h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-foreground mt-2 flex-shrink-0"></div>
                  <span>
                    <strong>404 Error:</strong> The embed script couldn&apos;t be loaded
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-foreground mt-2 flex-shrink-0"></div>
                  <span>
                    <strong>CORS Error:</strong> Your domain isn&apos;t authorized
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-foreground mt-2 flex-shrink-0"></div>
                  <span>
                    <strong>Invalid Site ID:</strong> Your site ID is incorrect
                  </span>
                </li>
              </ul>

              <h2>Step 2: Verify Your Site Configuration</h2>
              <p>Log into your Yaply dashboard and check:</p>
              <ol className="space-y-2">
                <li className="flex items-start gap-2">
                  <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-medium text-primary">1</span>
                  </div>
                  <span>Your site URL is exactly correct (including https:// or http://)</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-medium text-primary">2</span>
                  </div>
                  <span>Your site is active and not paused</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-medium text-primary">3</span>
                  </div>
                  <span>You&apos;re using the correct Site ID in your embed code</span>
                </li>
              </ol>

              <h2>Step 3: Test in Different Browsers</h2>
              <p>
                Try loading your website in different browsers (Chrome, Firefox, Safari) to see if the issue is
                browser-specific. Also test in an incognito/private window to rule out browser extensions.
              </p>

              <h2>Step 4: Check for JavaScript Conflicts</h2>
              <p>Other JavaScript on your page might be interfering with Yaply. Try:</p>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-foreground mt-2 flex-shrink-0"></div>
                  <span>Temporarily disabling other plugins or scripts</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-foreground mt-2 flex-shrink-0"></div>
                  <span>Moving the Yaply embed code to different locations on your page</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-foreground mt-2 flex-shrink-0"></div>
                  <span>Loading Yaply after other scripts have finished loading</span>
                </li>
              </ul>

              <h2>Step 5: Verify Network Connectivity</h2>
              <p>Make sure your website can reach Yaply&apos;s servers:</p>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-foreground mt-2 flex-shrink-0"></div>
                  <span>
                    Check if <code>embed.yaply.com</code> and <code>api.yaply.com</code> are accessible from your server
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-foreground mt-2 flex-shrink-0"></div>
                  <span>Verify there are no firewall rules blocking the connection</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-foreground mt-2 flex-shrink-0"></div>
                  <span>Test from different networks (mobile data, different WiFi)</span>
                </li>
              </ul>

              <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-6 my-8">
                <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">💡 Pro Tip</h3>
                <p className="text-blue-800 dark:text-blue-200 mb-0">
                  If you&apos;re using a Content Security Policy (CSP), make sure to whitelist <code>embed.yaply.com</code> and{" "}
                  <code>api.yaply.com</code> in your policy.
                </p>
              </div>

              <h2>Still Having Issues?</h2>
              <p>If none of the above steps resolve the issue, here&apos;s what to do next:</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
                <div className="p-4 border border-border rounded-lg">
                  <h4 className="font-medium mb-2">Contact Support</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Our support team can help diagnose the specific issue with your setup.
                  </p>
                  <Button size="sm" className="w-full" asChild>
                    <Link href="/contact">Contact Support</Link>
                  </Button>
                </div>

                <div className="p-4 border border-border rounded-lg">
                  <h4 className="font-medium mb-2">Join Community</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Get help from other Yaply users who might have faced similar issues.
                  </p>
                  <Button variant="outline" size="sm" className="w-full bg-transparent" disabled>
                    Community (Coming Soon)
                  </Button>
                </div>
              </div>

              <h3>When contacting support, please include:</h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-foreground mt-2 flex-shrink-0"></div>
                  <span>Your website URL</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-foreground mt-2 flex-shrink-0"></div>
                  <span>Your Yaply Site ID</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-foreground mt-2 flex-shrink-0"></div>
                  <span>Any console error messages</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-foreground mt-2 flex-shrink-0"></div>
                  <span>Screenshots of the issue</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-foreground mt-2 flex-shrink-0"></div>
                  <span>What troubleshooting steps you&apos;ve already tried</span>
                </li>
              </ul>
            </div>

            <div className="mt-12 pt-8 border-t">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <ArticleRating articleId="comments-not-loading" />
                <div className="text-right">
                  <p className="text-sm text-muted-foreground mb-2">Related articles</p>
                  <div className="space-y-1">
                    <Link href="/help/performance-issues" className="block text-primary hover:underline text-sm">
                      Performance Issues
                    </Link>
                    <Link href="/help/html-integration" className="block text-primary hover:underline text-sm">
                      HTML Integration Guide
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
