"use client";

import { Suspense } from 'react';
import { Header } from '@/components/Header';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function PrivacyPage() {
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
                  Privacy Policy
                </h1>
                <p className="text-lg text-muted-foreground">
                  Last updated: December 2024
                </p>
              </div>

              {/* Content */}
              <div className="bg-card border rounded-lg p-6 sm:p-8 md:p-10 shadow-sm">
                <div className="space-y-8">
                  
                  <section>
                    <h2 className="text-2xl font-semibold mb-4">1. Introduction</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      Yaply (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) is committed to protecting your privacy. This Privacy Policy explains 
                      how we collect, use, disclose, and safeguard your information when you use our commenting platform 
                      service, including our website and related services (collectively, the &quot;Service&quot;).
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">2. Information We Collect</h2>
                    
                    <h3 className="text-lg font-medium mb-3">Information You Provide</h3>
                    <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-4">
                      <li><strong>Account Information:</strong> Username, email address, display name, and profile picture</li>
                      <li><strong>Comments and Content:</strong> Text, images, and other content you post through our service</li>
                      <li><strong>Website Integration:</strong> Website name, domain, and integration settings</li>
                      <li><strong>Communication:</strong> Messages you send to our support team</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-3">Information We Collect Automatically</h3>
                    <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-4">
                      <li><strong>Usage Data:</strong> Pages visited, features used, time spent on service</li>
                      <li><strong>Device Information:</strong> IP address, browser type, operating system, device identifiers</li>
                      <li><strong>Log Data:</strong> Server logs, error reports, performance metrics</li>
                      <li><strong>Cookies and Tracking:</strong> Session data, preferences, authentication tokens</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-3">Information from Third Parties</h3>
                    <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                      <li><strong>Authentication Providers:</strong> Information from Google, GitHub, or other OAuth providers</li>
                      <li><strong>Website Owners:</strong> Information about comment moderation and user behavior</li>
                    </ul>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">3. How We Use Your Information</h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      We use the information we collect for the following purposes:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                      <li><strong>Service Operation:</strong> Provide, maintain, and improve our commenting platform</li>
                      <li><strong>User Authentication:</strong> Verify identity and manage user accounts</li>
                      <li><strong>Content Moderation:</strong> Detect spam, abuse, and policy violations</li>
                      <li><strong>Communication:</strong> Send service updates, security alerts, and support responses</li>
                      <li><strong>Analytics:</strong> Understand usage patterns and improve service performance</li>
                      <li><strong>Legal Compliance:</strong> Comply with applicable laws and regulations</li>
                      <li><strong>Security:</strong> Protect against fraud, abuse, and security threats</li>
                    </ul>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">4. Information Sharing</h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      We do not sell, trade, or rent your personal information. We may share your information in the following circumstances:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                      <li><strong>Public Comments:</strong> Your comments and profile information are visible to users of websites where you comment</li>
                      <li><strong>Website Owners:</strong> Site administrators can see comments and basic user information on their websites</li>
                      <li><strong>Service Providers:</strong> Third-party vendors who help us operate our service (hosting, analytics, email)</li>
                      <li><strong>Legal Requirements:</strong> When required by law or to protect our rights and safety</li>
                      <li><strong>Business Transfers:</strong> In connection with mergers, acquisitions, or asset sales</li>
                      <li><strong>With Consent:</strong> When you explicitly agree to share information</li>
                    </ul>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">5. Data Security</h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      We implement appropriate technical and organizational measures to protect your information:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-4">
                      <li>Encryption of data in transit and at rest</li>
                      <li>Regular security assessments and updates</li>
                      <li>Access controls and authentication measures</li>
                      <li>Secure hosting infrastructure</li>
                      <li>Regular backups and disaster recovery procedures</li>
                    </ul>
                    <p className="text-muted-foreground leading-relaxed">
                      However, no method of transmission over the internet or electronic storage is 100% secure. 
                      While we strive to protect your information, we cannot guarantee absolute security.
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">6. Data Retention</h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      We retain your information for as long as necessary to provide our services and comply with legal obligations:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                      <li><strong>Account Data:</strong> Until you delete your account or request deletion</li>
                      <li><strong>Comments:</strong> Indefinitely unless deleted by you or website moderators</li>
                      <li><strong>Log Data:</strong> Typically 90 days for security and performance analysis</li>
                      <li><strong>Legal Hold:</strong> Longer periods may apply for legal or regulatory requirements</li>
                    </ul>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">7. Your Rights and Choices</h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      Depending on your location, you may have the following rights regarding your personal information:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-4">
                      <li><strong>Access:</strong> Request access to your personal information</li>
                      <li><strong>Correction:</strong> Update or correct inaccurate information</li>
                      <li><strong>Deletion:</strong> Request deletion of your personal information</li>
                      <li><strong>Portability:</strong> Request a copy of your data in a structured format</li>
                      <li><strong>Restriction:</strong> Limit how we process your information</li>
                      <li><strong>Objection:</strong> Object to certain types of processing</li>
                    </ul>
                    <p className="text-muted-foreground leading-relaxed">
                      To exercise these rights, please contact us using the information provided below. 
                      We will respond to your request within 30 days.
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">8. Cookies and Tracking Technologies</h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      We use cookies and similar technologies to:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-4">
                      <li>Maintain user sessions and authentication</li>
                      <li>Remember user preferences and settings</li>
                      <li>Analyze service usage and performance</li>
                      <li>Provide security features and fraud protection</li>
                    </ul>
                    <p className="text-muted-foreground leading-relaxed">
                      You can control cookies through your browser settings, but disabling certain cookies may affect 
                      service functionality.
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">9. International Data Transfers</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      Your information may be transferred to and processed in countries other than your country of residence. 
                      We ensure appropriate safeguards are in place to protect your information in accordance with this 
                      Privacy Policy and applicable data protection laws.
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">10. Children&apos;s Privacy</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      Our service is not intended for children under 13 years of age. We do not knowingly collect 
                      personal information from children under 13. If you believe we have collected information from 
                      a child under 13, please contact us immediately so we can delete such information.
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">11. Changes to This Privacy Policy</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      We may update this Privacy Policy from time to time. We will notify you of any material changes 
                      by posting the new Privacy Policy on our website and updating the &quot;Last updated&quot; date. Your 
                      continued use of the service after such changes constitutes acceptance of the updated policy.
                    </p>
                  </section>

                  <section>
                    <h2 className="text-2xl font-semibold mb-4">12. Contact Us</h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      If you have any questions about this Privacy Policy or our privacy practices, please contact us:
                    </p>
                    <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                      <p className="text-sm text-muted-foreground">
                        <strong>Email:</strong> privacy@yaply.com
                      </p>
                      <p className="text-sm text-muted-foreground">
                        <strong>Address:</strong> [Your Business Address]
                      </p>
                      <p className="text-sm text-muted-foreground">
                        <strong>Data Protection Officer:</strong> dpo@yaply.com
                      </p>
                    </div>
                  </section>

                </div>

                {/* Footer note */}
                <div className="mt-12 pt-8 border-t">
                  <p className="text-sm text-muted-foreground text-center">
                    This Privacy Policy helps you understand how Yaply collects, uses, and protects your information 
                    when you use our commenting platform service.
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