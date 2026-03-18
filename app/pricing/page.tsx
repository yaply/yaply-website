"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Header } from "@/components/Header";

interface LoggedInUserProfile {
  userId: string;
  userName: string | null;
  userDisplayName: string | null;
  userPfp: string | null;
  hasNotifications?: boolean;
}

const coreFeatures = [
  "Unlimited comments",
  "Unlimited websites",
  "Real-time updates",
  "Threaded conversations",
  "Media embeds",
  "Reactions",
];

const advancedFeatures = [
  "Moderation tools",
  "Spam filtering",
  "Customization options",
  "Analytics dashboard",
  "Email notifications",
  "User management",
];

export default function PricingPage() {
  const [userData, setUserData] = useState<LoggedInUserProfile | null>(null);

  const href = userData ? "/dashboard" : "/login";
  const text = userData ? "Go to Dashboard" : "Create Your Account";

  return (
    <div className="flex flex-col min-h-screen">
      <Suspense fallback={<div>Loading...</div>}>
        <Header setUserDataOutside={setUserData} />
      </Suspense>

      <main className="flex-1">
        <section className="py-10 md:py-16">
          <div className="container px-4 md:px-6">
            <div className="mx-auto max-w-5xl space-y-8 md:space-y-10">
              <Link
                href="/"
                className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                <ArrowLeft className="mr-1 h-4 w-4" />
                Back to Home
              </Link>

              <div className="rounded-2xl border bg-card p-6 md:p-10 text-center">
                <h1 className="text-3xl md:text-5xl font-bold tracking-tight">Simple, Transparent Pricing</h1>
                <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                  Yaply is completely free to use, powered by unobtrusive ads.
                </p>
              </div>

              <div className="rounded-2xl border bg-card p-6 md:p-8">
                <div className="text-center">
                  <div className="inline-flex items-center rounded-full bg-primary/10 text-primary font-medium px-4 py-1 text-sm">
                    Free Forever
                  </div>
                  <h2 className="mt-4 text-3xl font-bold tracking-tight">Yaply Free</h2>
                  <p className="mt-2 text-muted-foreground">Everything you need to engage your audience</p>
                  <div className="mt-4 flex items-baseline justify-center">
                    <span className="text-4xl md:text-5xl font-bold">$0</span>
                    <span className="text-muted-foreground ml-2">/month</span>
                  </div>
                </div>

                <div className="mt-6 flex justify-center">
                  <Link href={href}>
                    <Button size="lg" className="rounded-lg px-8 h-12">
                      {text}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border bg-background p-5">
                    <h3 className="font-semibold">Core Features</h3>
                    <ul className="mt-4 space-y-2.5">
                      {coreFeatures.map(feature => (
                        <li key={feature} className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                          <span className="text-sm text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border bg-background p-5">
                    <h3 className="font-semibold">Advanced Features</h3>
                    <ul className="mt-4 space-y-2.5">
                      {advancedFeatures.map(feature => (
                        <li key={feature} className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                          <span className="text-sm text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 rounded-xl border bg-background p-4 md:p-5">
                  <div className="flex items-start gap-3">
                    <div className="bg-muted p-2 rounded-full shrink-0">
                      <HelpCircle className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="font-semibold">How is Yaply free?</h3>
                      <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                        Yaply is supported by small, unobtrusive ads that appear in the comment section. These ads are
                        designed to be non-disruptive to your users&apos; experience while allowing us to provide all
                        features for free.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <section className="rounded-2xl border bg-card p-6 md:p-8">
                <h2 className="text-2xl font-bold tracking-tight">Frequently Asked Questions</h2>
                <Accordion type="single" collapsible className="w-full mt-4">
                  <AccordionItem value="item-1">
                    <AccordionTrigger>Are there any hidden fees?</AccordionTrigger>
                    <AccordionContent>
                      No, Yaply is completely free to use. There are no hidden fees, no premium tiers, and no usage
                      limits. All features are available to all users.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="item-2">
                    <AccordionTrigger>What kind of ads will appear in my comments?</AccordionTrigger>
                    <AccordionContent>
                      Yaply displays small, tasteful ads that are designed to be non-intrusive. We carefully review all
                      ads to ensure they&apos;re appropriate and relevant. The ads are clearly marked and don&apos;t interfere
                      with the commenting experience.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="item-3">
                    <AccordionTrigger>Can I remove the ads?</AccordionTrigger>
                    <AccordionContent>
                      Currently, all Yaply implementations include our unobtrusive ads, which allow us to provide the
                      service for free. We&apos;ve designed them to be as non-disruptive as possible while still supporting
                      our operations.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="item-4">
                    <AccordionTrigger>Is there a limit to how many comments I can have?</AccordionTrigger>
                    <AccordionContent>
                      No, there&apos;s no limit to the number of comments your site can receive. Our infrastructure is built
                      to scale with your needs, whether you have a small blog or a large, active community.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="item-5">
                    <AccordionTrigger>Do you offer customer support?</AccordionTrigger>
                    <AccordionContent>
                      Yes, all Yaply users have access to our customer support team. We&apos;re here to help you with any
                      questions or issues you might have with your implementation.
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </section>

              <section className="rounded-2xl border bg-card p-6 md:p-8 text-center">
                <h2 className="text-2xl font-bold tracking-tight">Ready to get started?</h2>
                <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
                  Join thousands of websites already using Yaply to build active communities and boost engagement.
                </p>
                <div className="mt-6">
                  <Link href={href}>
                    <Button size="lg" className="rounded-lg px-8 h-12">
                      {text}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </section>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
