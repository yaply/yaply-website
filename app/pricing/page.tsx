import { Yaply } from "@/components/yaply-logo"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Check, HelpCircle } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { MobileNav } from "@/components/mobile-nav"

export default function PricingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="container z-40 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/">
              <Yaply className="h-8 w-auto" />
            </Link>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/#features" className="text-sm font-medium hover:text-primary transition-colors">
              Features
            </Link>
            <Link href="/how-it-works" className="text-sm font-medium hover:text-primary transition-colors">
              How It Works
            </Link>
            <Link href="/setup-guide" className="text-sm font-medium hover:text-primary transition-colors">
              Setup Guide
            </Link>
            <Link href="/pricing" className="text-sm font-medium text-primary">
              Pricing
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="hidden md:inline-block text-sm font-medium hover:underline underline-offset-4"
            >
              Log in
            </Link>
            <ThemeToggle />
            <Button className="hidden md:flex">
              Sign up
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <MobileNav />
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="py-10 md:py-16">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center text-center space-y-4 mb-10 md:mb-12">
              <Link href="/" className="text-sm text-muted-foreground hover:text-primary flex items-center mb-2">
                <ArrowLeft className="mr-1 h-4 w-4" />
                Back to Home
              </Link>
              <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tighter">
                Simple, Transparent Pricing
              </h1>
              <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto">
                Yaply is completely free to use, powered by unobtrusive ads.
              </p>
            </div>

            <div className="max-w-3xl mx-auto">
              <div className="bg-background rounded-xl p-6 md:p-8 shadow-md border border-border">
                <div className="flex flex-col items-center text-center mb-6">
                  <div className="bg-primary/10 text-primary font-medium px-4 py-1 rounded-full text-sm mb-4">
                    Free Forever
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold">Yaply Free</h2>
                  <p className="text-muted-foreground mt-2">Everything you need to engage your audience</p>
                  <div className="mt-4 flex items-baseline">
                    <span className="text-4xl md:text-5xl font-bold">$0</span>
                    <span className="text-muted-foreground ml-2">/month</span>
                  </div>
                </div>
                <div className="flex justify-center mb-8">
                  <Button size="lg" className="px-8 w-full sm:w-auto">
                    Get Started Now
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-medium">Core Features</h3>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span>Unlimited comments</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span>Unlimited websites</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span>Real-time updates</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span>Threaded conversations</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span>Media embeds</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span>Reactions</span>
                      </li>
                    </ul>
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-medium">Advanced Features</h3>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span>Moderation tools</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span>Spam filtering</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span>Customization options</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span>Analytics dashboard</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span>Email notifications</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span>User management</span>
                      </li>
                    </ul>
                  </div>
                </div>
                <div className="mt-8 pt-6 border-t border-border">
                  <div className="flex items-start gap-3">
                    <div className="bg-muted p-2 rounded-full">
                      <HelpCircle className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="font-medium">How is Yaply free?</h3>
                      <p className="text-muted-foreground text-sm mt-1">
                        Yaply is supported by small, unobtrusive ads that appear in the comment section. These ads are
                        designed to be non-disruptive to your users' experience while allowing us to provide all
                        features for free.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-12 md:mt-16">
                <h2 className="text-xl md:text-2xl font-bold mb-6">Frequently Asked Questions</h2>
                <Accordion type="single" collapsible className="w-full">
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
                      ads to ensure they're appropriate and relevant. The ads are clearly marked and don't interfere
                      with the commenting experience.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="item-3">
                    <AccordionTrigger>Can I remove the ads?</AccordionTrigger>
                    <AccordionContent>
                      Currently, all Yaply implementations include our unobtrusive ads, which allow us to provide the
                      service for free. We've designed them to be as non-disruptive as possible while still supporting
                      our operations.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="item-4">
                    <AccordionTrigger>Is there a limit to how many comments I can have?</AccordionTrigger>
                    <AccordionContent>
                      No, there's no limit to the number of comments your site can receive. Our infrastructure is built
                      to scale with your needs, whether you have a small blog or a large, active community.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="item-5">
                    <AccordionTrigger>Do you offer customer support?</AccordionTrigger>
                    <AccordionContent>
                      Yes, all Yaply users have access to our customer support team. We're here to help you with any
                      questions or issues you might have with your implementation.
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>

              <div className="mt-12 md:mt-16 text-center">
                <h2 className="text-xl md:text-2xl font-bold mb-4">Ready to get started?</h2>
                <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                  Join thousands of websites already using Yaply to build active communities and boost engagement.
                </p>
                <Button size="lg" className="px-8 w-full sm:w-auto">
                  Create Your Free Account
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t py-12 bg-muted/30">
        <div className="container px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Yaply className="h-6 w-auto" />
              </div>
              <p className="text-sm text-muted-foreground">The easiest way to add comments to your website.</p>
            </div>
            <div className="space-y-4">
              <h4 className="font-medium">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/#features" className="hover:text-foreground transition-colors">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-foreground transition-colors">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground transition-colors">
                    Integrations
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground transition-colors">
                    Changelog
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-medium">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/setup-guide" className="hover:text-foreground transition-colors">
                    Setup Guide
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground transition-colors">
                    API Reference
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground transition-colors">
                    Support
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground transition-colors">
                    Status
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-medium">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-foreground transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground transition-colors">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground transition-colors">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} Yaply. All rights reserved.</p>
            <div className="flex gap-4">
              <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Terms
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Privacy
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
