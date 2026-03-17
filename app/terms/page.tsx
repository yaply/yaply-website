"use client";

import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";

export default function TermsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Suspense fallback={<div>Loading...</div>}>
        <Header />
      </Suspense>

      <main className="flex-1">
        <section className="py-8 sm:py-12 md:py-16">
          <div className="container px-4 md:px-6">
            <div className="mx-auto max-w-5xl space-y-6 md:space-y-8">
              <Link href="/">
                <Button variant="outline" className="rounded-lg">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Home
                </Button>
              </Link>

              <div className="rounded-2xl border bg-card p-6 md:p-10">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">Terms of Service</h1>
                <p className="mt-3 text-muted-foreground">Last updated: March 17, 2026</p>
                <p className="mt-4 text-muted-foreground max-w-3xl leading-relaxed">
                  These Terms govern your access to and use of Yaply. By using Yaply, you agree to these Terms and our{" "}
                  <Link href="/privacy" className="text-primary hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>

              <div className="rounded-2xl border bg-card p-6 md:p-8">
                <h2 className="text-lg md:text-xl font-semibold tracking-tight">Quick Summary</h2>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground leading-relaxed">
                  <li>Yaply is provided on an as-is and as-available basis.</li>
                  <li>You are responsible for account security and lawful use of the service.</li>
                  <li>You keep ownership of your content and grant Yaply a limited license to operate the service.</li>
                  <li>Yaply may show ads through AADS to support the free plan.</li>
                  <li>Yaply may suspend accounts that violate these Terms.</li>
                </ul>
              </div>

              <div className="rounded-2xl border bg-card p-6 md:p-8">
                <h2 className="text-lg md:text-xl font-semibold tracking-tight">Contents</h2>
                <nav className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <a href="#agreement" className="text-muted-foreground hover:text-primary transition-colors">1. Agreement to Terms</a>
                  <a href="#service" className="text-muted-foreground hover:text-primary transition-colors">2. Description of Service</a>
                  <a href="#accounts" className="text-muted-foreground hover:text-primary transition-colors">3. User Accounts</a>
                  <a href="#acceptable-use" className="text-muted-foreground hover:text-primary transition-colors">4. Acceptable Use</a>
                  <a href="#content-ip" className="text-muted-foreground hover:text-primary transition-colors">5. Content and Intellectual Property</a>
                  <a href="#ads" className="text-muted-foreground hover:text-primary transition-colors">6. Advertising and Third-Party Services</a>
                  <a href="#privacy" className="text-muted-foreground hover:text-primary transition-colors">7. Privacy Policy</a>
                  <a href="#availability" className="text-muted-foreground hover:text-primary transition-colors">8. Service Availability</a>
                  <a href="#disclaimer" className="text-muted-foreground hover:text-primary transition-colors">9. Disclaimer of Warranties</a>
                  <a href="#liability" className="text-muted-foreground hover:text-primary transition-colors">10. Limitation of Liability</a>
                  <a href="#termination" className="text-muted-foreground hover:text-primary transition-colors">11. Termination and Data Retention</a>
                  <a href="#changes" className="text-muted-foreground hover:text-primary transition-colors">12. Changes to Terms</a>
                  <a href="#governing-law" className="text-muted-foreground hover:text-primary transition-colors">13. Governing Law and Venue</a>
                  <a href="#contact" className="text-muted-foreground hover:text-primary transition-colors">14. Contact Information</a>
                </nav>
              </div>

              <div className="rounded-2xl border bg-card p-6 sm:p-8 md:p-10 space-y-8">
                <section id="agreement" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">1. Agreement to Terms</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    By accessing or using Yaply (the Service), you agree to be bound by these Terms. If you do not agree
                    to these Terms, do not use the Service.
                  </p>
                </section>

                <section id="service" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">2. Description of Service</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Yaply provides comment infrastructure and moderation capabilities for websites, including integration
                    tools, account features, real-time updates, moderation workflows, and analytics.
                  </p>
                </section>

                <section id="accounts" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">3. User Accounts</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    You agree to provide accurate account information, maintain credential security, and remain
                    responsible for activity under your account. Notify us promptly about unauthorized use.
                  </p>
                </section>

                <section id="acceptable-use" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">4. Acceptable Use</h2>
                  <p className="text-muted-foreground leading-relaxed">You agree not to use Yaply to:</p>
                  <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                    <li>Post unlawful, harmful, threatening, abusive, or hateful content</li>
                    <li>Impersonate any person or entity</li>
                    <li>Distribute spam, malware, or malicious code</li>
                    <li>Interfere with, disrupt, or attempt to bypass service protections</li>
                    <li>Violate applicable law or third-party rights</li>
                  </ul>
                </section>

                <section id="content-ip" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">5. Content and Intellectual Property</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    You retain ownership of content you submit to Yaply. You grant Yaply a worldwide, non-exclusive,
                    royalty-free license to host, store, process, display, reproduce, and distribute your content only as
                    needed to operate, maintain, and improve the Service. This license ends when your content is deleted,
                    except for limited retention in backups, legal compliance, or dispute resolution.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    Yaply software, branding, and service materials are owned by Yaply and protected by intellectual
                    property laws.
                  </p>
                </section>

                <section id="ads" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">6. Advertising and Third-Party Services</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Yaply may display ads to support free usage. We currently use AADS as an ad provider. Third-party ad
                    services may use cookies or similar technologies and may process data under their own policies.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    You can review AADS policies here:{" "}
                    <a
                      href="https://aads.com/privacy_policy/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      aads.com/privacy_policy
                    </a>
                    .
                  </p>
                </section>

                <section id="privacy" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">7. Privacy Policy</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Our{" "}
                    <Link href="/privacy" className="text-primary hover:underline">
                      Privacy Policy
                    </Link>{" "}
                    explains how we collect, use, and protect information. By using Yaply, you also agree to that policy.
                  </p>
                </section>

                <section id="availability" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">8. Service Availability</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    We aim for high availability, but uptime is not guaranteed. Maintenance, updates, outages, and
                    third-party disruptions may affect access.
                  </p>
                </section>

                <section id="disclaimer" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">9. Disclaimer of Warranties</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    To the fullest extent permitted by law, Yaply is provided on an as-is and as-available basis without
                    warranties of any kind, express or implied, including fitness for a particular purpose,
                    non-infringement, and uninterrupted or error-free operation.
                  </p>
                </section>

                <section id="liability" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">10. Limitation of Liability</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    To the fullest extent permitted by law, Yaply will not be liable for indirect, incidental, special,
                    consequential, exemplary, or punitive damages, or for loss of profits, data, goodwill, or business
                    opportunities arising from or related to your use of the Service.
                  </p>
                </section>

                <section id="termination" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">11. Termination and Data Retention</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    We may suspend or terminate access for violations of these Terms or abuse of the Service. After
                    termination, we may retain data for limited periods as necessary for security, backup integrity, legal
                    compliance, fraud prevention, and dispute handling.
                  </p>
                </section>

                <section id="changes" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">12. Changes to Terms</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    We may update these Terms from time to time. For material changes, we will provide reasonable notice
                    before they take effect. Continued use after the effective date means you accept the revised Terms.
                  </p>
                </section>

                <section id="governing-law" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">13. Governing Law and Venue</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Unless mandatory law requires otherwise, these Terms are governed by the laws of the jurisdiction in
                    which Yaply is established, and disputes will be brought in the courts of that jurisdiction.
                  </p>
                </section>

                <section id="contact" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">14. Contact Information</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    If you have questions about these Terms, contact us at{" "}
                    <a href="mailto:hey@yaply.chat" className="text-primary hover:underline">
                      hey@yaply.chat
                    </a>
                    .
                  </p>
                </section>

                <div className="pt-6 border-t">
                  <p className="text-sm text-muted-foreground text-center leading-relaxed">
                    By using Yaply, you acknowledge that you have read and understood these Terms and agree to be bound by
                    them.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
