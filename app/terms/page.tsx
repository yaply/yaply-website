"use client";

import { Suspense } from 'react';
import { Header } from '@/components/Header';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function TermsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Suspense fallback={<div>Loading...</div>}>
        <Header />
      </Suspense>
      <main className="flex-1">
        <section className="py-8 sm:py-12 md:py-16">
          <div className="container px-4 md:px-6">
            <div className="max-w-4xl mx-auto">
              {/* Back Button */}
              <Link href="/">
                <Button variant="outline" className="mb-6 sm:mb-8">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Home
                </Button>
              </Link>

              {/* Header */}
              <div className="text-center mb-8 sm:mb-12">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4">
                  Terms of Service
                </h1>
                <p className="text-lg text-muted-foreground">
                  Last updated: December 2024
                </p>
              </div>

              {/* Content */}
              <div className="bg-card border rounded-lg p-6 sm:p-8 md:p-10 shadow-sm">
                <div className="space-y-8">
                  
                  <section>
                    <h2 className="text-2xl font-semibold mb-4">1. Agreement to Terms</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      By accessing and using Yaply (&quot;the Service&quot;), you accept and agree to be bound by the terms and provision of this agreement. 
                      If you do not agree to abide by the above, please do not use this service.
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">2. Description of Service</h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      Yaply is a commenting platform that allows website owners to integrate comment functionality into their websites. 
                      Our service includes:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                      <li>Comment widget integration</li>
                      <li>User authentication and management</li>
                      <li>Moderation tools and analytics</li>
                      <li>Real-time commenting features</li>
                      <li>Spam filtering and content moderation</li>
                    </ul>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">3. User Accounts</h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      To use certain features of Yaply, you must create an account. You agree to:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                      <li>Provide accurate and complete information</li>
                      <li>Maintain the security of your account credentials</li>
                      <li>Accept responsibility for all activities under your account</li>
                      <li>Notify us immediately of any unauthorized use</li>
                    </ul>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">4. Acceptable Use</h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      You agree not to use Yaply to:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                      <li>Post content that is illegal, harmful, threatening, abusive, or hateful</li>
                      <li>Impersonate any person or entity</li>
                      <li>Distribute spam, viruses, or malicious code</li>
                      <li>Violate any applicable laws or regulations</li>
                      <li>Interfere with or disrupt the service</li>
                      <li>Attempt to gain unauthorized access to our systems</li>
                    </ul>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">5. Content and Intellectual Property</h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      You retain ownership of content you post through Yaply. However, by posting content, you grant us:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-4">
                      <li>A worldwide, non-exclusive license to use, display, and distribute your content</li>
                      <li>The right to moderate, edit, or remove content that violates our terms</li>
                      <li>Permission to backup and store your content for service operation</li>
                    </ul>
                    <p className="text-muted-foreground leading-relaxed">
                      Yaply and its original content, features, and functionality are owned by Yaply and are protected by 
                      international copyright, trademark, and other intellectual property laws.
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">6. Privacy Policy</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      Your privacy is important to us. Our{' '}
                      <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>{' '}
                      explains how we collect, use, and protect your information when you use our service. 
                      By using Yaply, you agree to the collection and use of information in accordance with our Privacy Policy.
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">7. Service Availability</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      We strive to maintain high service availability, but we do not guarantee that Yaply will be 
                      available at all times. We may experience downtime for maintenance, updates, or due to factors 
                      beyond our control. We are not liable for any damages resulting from service interruptions.
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">8. Limitation of Liability</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      To the fullest extent permitted by law, Yaply shall not be liable for any indirect, incidental, 
                      special, consequential, or punitive damages, including but not limited to loss of profits, data, 
                      use, goodwill, or other intangible losses resulting from your use of the service.
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">9. Termination</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      We may terminate or suspend your account and access to Yaply immediately, without prior notice or 
                      liability, for any reason, including breach of these Terms of Service. Upon termination, your right 
                      to use the service will cease immediately.
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">10. Changes to Terms</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      We reserve the right to modify or replace these Terms at any time. If a revision is material, 
                      we will provide at least 30 days notice prior to any new terms taking effect. Your continued use 
                      of the service after such changes constitutes acceptance of the new Terms.
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">11. Governing Law</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      These Terms shall be interpreted and governed by the laws of [Your Jurisdiction], without regard 
                      to its conflict of law provisions. Any legal action or proceeding arising under these Terms will 
                      be brought exclusively in the courts of [Your Jurisdiction].
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">12. Contact Information</h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      If you have any questions about these Terms of Service, please contact us:
                    </p>
                    <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                      <p className="text-sm text-muted-foreground">
                        <strong>Email:</strong> legal@yaply.com
                      </p>
                      <p className="text-sm text-muted-foreground">
                        <strong>Address:</strong> [Your Business Address]
                      </p>
                    </div>
                  </section>

                </div>

                {/* Footer note */}
                <div className="mt-12 pt-8 border-t">
                  <p className="text-sm text-muted-foreground text-center">
                    By using Yaply, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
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