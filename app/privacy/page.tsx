"use client";

import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";

export default function PrivacyPage() {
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
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">Privacy Policy</h1>
                <p className="mt-3 text-muted-foreground">Last updated: March 17, 2026</p>
                <p className="mt-4 text-muted-foreground max-w-3xl leading-relaxed">
                  This Privacy Policy explains how Yaply collects, uses, shares, and protects personal data when you use
                  our website, comment infrastructure, and related services.
                </p>
              </div>

              <div className="rounded-2xl border bg-card p-6 md:p-8">
                <h2 className="text-lg md:text-xl font-semibold tracking-tight">Quick Summary</h2>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground leading-relaxed">
                  <li>We collect account, content, and technical usage data needed to run and secure Yaply.</li>
                  <li>We do not sell your personal information.</li>
                  <li>We use AADS for ad delivery in free usage scenarios.</li>
                  <li>You have rights to access, correct, delete, and object to certain processing.</li>
                  <li>You can contact us at hey@yaply.chat for privacy requests.</li>
                </ul>
              </div>

              <div className="rounded-2xl border bg-card p-6 md:p-8">
                <h2 className="text-lg md:text-xl font-semibold tracking-tight">Contents</h2>
                <nav className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <a href="#intro" className="text-muted-foreground hover:text-primary transition-colors">1. Introduction</a>
                  <a href="#collect" className="text-muted-foreground hover:text-primary transition-colors">2. Information We Collect</a>
                  <a href="#use-basis" className="text-muted-foreground hover:text-primary transition-colors">3. How We Use Data and Legal Bases</a>
                  <a href="#sharing" className="text-muted-foreground hover:text-primary transition-colors">4. Information Sharing</a>
                  <a href="#ads" className="text-muted-foreground hover:text-primary transition-colors">5. Advertising and Third Parties</a>
                  <a href="#cookies" className="text-muted-foreground hover:text-primary transition-colors">6. Cookies and Similar Technologies</a>
                  <a href="#transfers" className="text-muted-foreground hover:text-primary transition-colors">7. International Transfers</a>
                  <a href="#retention" className="text-muted-foreground hover:text-primary transition-colors">8. Data Retention</a>
                  <a href="#rights" className="text-muted-foreground hover:text-primary transition-colors">9. Your Rights and Choices</a>
                  <a href="#security" className="text-muted-foreground hover:text-primary transition-colors">10. Data Security</a>
                  <a href="#children" className="text-muted-foreground hover:text-primary transition-colors">11. Children&apos;s Privacy</a>
                  <a href="#changes" className="text-muted-foreground hover:text-primary transition-colors">12. Changes to This Policy</a>
                  <a href="#contact" className="text-muted-foreground hover:text-primary transition-colors">13. Contact Us</a>
                </nav>
              </div>

              <div className="rounded-2xl border bg-card p-6 sm:p-8 md:p-10 space-y-8">
                <section id="intro" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">1. Introduction</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Yaply (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;) is committed to protecting personal data. This Policy applies to data
                    processed through Yaply products, integrations, and related support channels.
                  </p>
                </section>

                <section id="collect" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">2. Information We Collect</h2>
                  <p className="text-muted-foreground leading-relaxed">We collect information in three main categories:</p>
                  <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                    <li><strong>Account Data:</strong> email, username, display name, avatar, authentication metadata</li>
                    <li><strong>Content Data:</strong> comments, attachments, moderation actions, website integration settings</li>
                    <li><strong>Technical Data:</strong> IP address, user-agent, device/browser info, logs, diagnostics, security signals</li>
                  </ul>
                </section>

                <section id="use-basis" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">3. How We Use Data and Legal Bases</h2>
                  <p className="text-muted-foreground leading-relaxed mb-1">We use personal data to:</p>
                  <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                    <li>operate, maintain, and improve Yaply</li>
                    <li>authenticate users and secure accounts</li>
                    <li>moderate abuse, spam, and policy violations</li>
                    <li>deliver support and operational communications</li>
                    <li>comply with legal obligations and enforce our Terms</li>
                  </ul>
                  <p className="text-muted-foreground leading-relaxed">
                    For EEA/UK users, our legal bases typically include performance of a contract, legitimate interests
                    (security, abuse prevention, product reliability), consent where required, and legal compliance.
                  </p>
                </section>

                <section id="sharing" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">4. Information Sharing</h2>
                  <p className="text-muted-foreground leading-relaxed mb-1">We may share data with:</p>
                  <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                    <li><strong>Website owners/admins:</strong> for moderation and account management on their properties</li>
                    <li><strong>Service providers:</strong> hosting, analytics, email delivery, and infrastructure support</li>
                    <li><strong>Legal authorities:</strong> where required by law, court order, or to protect rights/safety</li>
                    <li><strong>Corporate transaction parties:</strong> in mergers, acquisitions, or asset transfers</li>
                  </ul>
                  <p className="text-muted-foreground leading-relaxed">
                    We do not sell personal information.
                  </p>
                </section>

                <section id="ads" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">5. Advertising and Third Parties</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Yaply may display limited advertising in free usage contexts. We currently use AADS as an ad provider.
                    Third-party ad services may process data under their own policies.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    AADS privacy policy:{" "}
                    <a
                      href="https://aads.com/privacy_policy/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      aads.com/privacy_policy
                    </a>
                  </p>
                </section>

                <section id="cookies" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">6. Cookies and Similar Technologies</h2>
                  <p className="text-muted-foreground leading-relaxed mb-1">We use cookies and similar technologies by category:</p>
                  <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                    <li><strong>Essential:</strong> login sessions, security, and core functionality</li>
                    <li><strong>Functional:</strong> user preferences (for example, theme/language)</li>
                    <li><strong>Analytics:</strong> service performance and usage understanding</li>
                    <li><strong>Advertising:</strong> where applicable through third-party ad delivery</li>
                  </ul>
                  <p className="text-muted-foreground leading-relaxed">
                    Browser settings can restrict cookies, but disabling essential cookies may break parts of the service.
                  </p>
                </section>

                <section id="transfers" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">7. International Transfers</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Data may be processed in countries other than your own. Where required, we use appropriate safeguards
                    such as contractual protections and access controls.
                  </p>
                </section>

                <section id="retention" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">8. Data Retention</h2>
                  <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                    <li><strong>Account data:</strong> retained while account is active; deletion requests processed within a reasonable period</li>
                    <li><strong>Comment content:</strong> retained until deleted by users, moderators, or website owners</li>
                    <li><strong>Operational logs:</strong> typically retained for up to 90 days unless needed longer for security/legal reasons</li>
                    <li><strong>Backups:</strong> may persist temporarily after deletion and are purged on backup rotation cycles</li>
                  </ul>
                </section>

                <section id="rights" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">9. Your Rights and Choices</h2>
                  <p className="text-muted-foreground leading-relaxed mb-1">Depending on your jurisdiction, you may have rights to:</p>
                  <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                    <li>access and obtain a copy of your personal data</li>
                    <li>correct inaccurate data</li>
                    <li>delete personal data</li>
                    <li>object to or restrict certain processing</li>
                    <li>data portability where applicable</li>
                  </ul>
                  <p className="text-muted-foreground leading-relaxed">
                    For applicable U.S. state privacy laws (such as California), you may also have rights to request
                    disclosure and deletion, and to opt out of certain data-sharing scenarios.
                  </p>
                </section>

                <section id="security" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">10. Data Security</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    We apply technical and organizational safeguards, including encryption in transit, access controls,
                    monitoring, and operational security practices. No system is perfectly secure, but we continuously
                    improve controls to reduce risk.
                  </p>
                </section>

                <section id="children" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">11. Children&apos;s Privacy</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Yaply is not directed to children under 13. If we become aware of personal data collected from a child
                    under 13 without valid consent, we will take steps to delete it.
                  </p>
                </section>

                <section id="changes" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">12. Changes to This Policy</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    We may update this Privacy Policy periodically. Material changes will be communicated through reasonable
                    notice methods, and the &quot;Last updated&quot; date will be revised accordingly.
                  </p>
                </section>

                <section id="contact" className="scroll-mt-24 space-y-3">
                  <h2 className="text-2xl font-semibold">13. Contact Us</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    For privacy questions or requests, contact us at{" "}
                    <a href="mailto:hey@yaply.chat" className="text-primary hover:underline">
                      hey@yaply.chat
                    </a>
                    .
                  </p>
                </section>

                <div className="pt-6 border-t">
                  <p className="text-sm text-muted-foreground text-center leading-relaxed">
                    This Policy is intended to provide a clear overview of how data is handled when using Yaply.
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
