import { Yaply } from "@/components/yaply-logo"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Check,
  ExternalLink,
  Settings,
  LayoutDashboard,
  MessageSquare,
} from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { MobileNav } from "@/components/mobile-nav"

export default function SetupGuidePage() {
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
            <Link href="/setup-guide" className="text-sm font-medium text-primary">
              Setup Guide
            </Link>
            <Link href="/pricing" className="text-sm font-medium hover:text-primary transition-colors">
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
                How to Set Up Yaply Comments
              </h1>
              <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto">
                Follow this simple guide to add Yaply comments to your website in just a few minutes.
              </p>
            </div>

            <div className="max-w-3xl mx-auto space-y-12 md:space-y-16">
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-primary text-lg">1</span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold">Create a Yaply Account</h2>
                </div>
                <div className="ml-0 md:ml-13 pl-0 md:pl-10 border-l-0 md:border-l border-border py-2 space-y-4">
                  <p>Start by signing up for a Yaply account. It's free to get started and only takes a minute.</p>
                  <div className="bg-muted rounded-lg p-4 md:p-6 space-y-4">
                    <h3 className="font-medium">What happens when you sign up:</h3>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2">
                        <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="h-3 w-3 text-primary" />
                        </div>
                        <span>You'll create your account with email or social login</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="h-3 w-3 text-primary" />
                        </div>
                        <span>You'll be guided through a simple onboarding process</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="h-3 w-3 text-primary" />
                        </div>
                        <span>You'll get access to your dashboard where you can manage your sites</span>
                      </li>
                    </ul>
                  </div>
                  <div className="flex justify-center">
                    <Button size="lg" className="w-full sm:w-auto">
                      Create Your Account
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-primary text-lg">2</span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold">Add Your Website</h2>
                </div>
                <div className="ml-0 md:ml-13 pl-0 md:pl-10 border-l-0 md:border-l border-border py-2 space-y-4">
                  <p>After creating your account, you'll need to register your website in the Yaply dashboard.</p>
                  <div className="bg-muted rounded-lg p-4 md:p-6 space-y-4">
                    <h3 className="font-medium">How to add your website:</h3>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2">
                        <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <LayoutDashboard className="h-3 w-3 text-primary" />
                        </div>
                        <span>Go to your Yaply dashboard</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Settings className="h-3 w-3 text-primary" />
                        </div>
                        <span>Click "Add New Site" button</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="h-3 w-3 text-primary" />
                        </div>
                        <span>Enter your website URL and name</span>
                      </li>
                    </ul>
                  </div>
                  <div className="bg-background rounded-md p-4 shadow-sm border border-border">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm font-medium">Dashboard Preview</div>
                    </div>
                    <div className="bg-muted rounded p-4 text-center">
                      <p className="text-muted-foreground text-sm">Dashboard interface preview</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-primary text-lg">3</span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold">Get Your Embed Code</h2>
                </div>
                <div className="ml-0 md:ml-13 pl-0 md:pl-10 border-l-0 md:border-l border-border py-2 space-y-4">
                  <p>
                    Once your site is registered, you'll receive a unique embed code that's specifically generated for
                    your website.
                  </p>
                  <div className="bg-background rounded-md p-4 shadow-sm border border-border">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm font-medium">Your Embed Code</div>
                      <Button variant="ghost" size="sm" className="h-8 gap-1">
                        <Copy className="h-4 w-4" />
                        Copy
                      </Button>
                    </div>
                    <pre className="text-xs md:text-sm overflow-x-auto p-2 bg-muted rounded">
                      <code className="text-foreground">
                        {`<!-- Yaply Comments -->
<div id="yaply-comments"></div>
<script>
  (function() {
    var d = document, s = d.createElement('script');
    s.src = 'https://cdn.yaply.com/embed.js';
    s.setAttribute('data-yaply-id', 'YOUR-SITE-ID');
    (d.head || d.body).appendChild(s);
  })();
</script>`}
                      </code>
                    </pre>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Your unique site ID will be automatically inserted into the code when you copy it from your
                    dashboard.
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-primary text-lg">4</span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold">Add the Code to Your Website</h2>
                </div>
                <div className="ml-0 md:ml-13 pl-0 md:pl-10 border-l-0 md:border-l border-border py-2 space-y-4">
                  <p>
                    Add the embed code to your website where you want the comments to appear. This is typically at the
                    bottom of blog posts or articles.
                  </p>
                  <div className="bg-muted rounded-lg p-4 md:p-6 space-y-4">
                    <h3 className="font-medium">Where to place the code:</h3>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2">
                        <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <MessageSquare className="h-3 w-3 text-primary" />
                        </div>
                        <span>At the end of blog posts or articles</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <MessageSquare className="h-3 w-3 text-primary" />
                        </div>
                        <span>On product pages for customer reviews</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <MessageSquare className="h-3 w-3 text-primary" />
                        </div>
                        <span>On any page where you want user discussions</span>
                      </li>
                    </ul>
                  </div>
                  <div className="bg-background rounded-md p-4 shadow-sm border border-border">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm font-medium">Implementation Example</div>
                    </div>
                    <div className="bg-muted rounded p-4">
                      <p className="text-sm mb-4">Your article or content would go here...</p>
                      <div className="border-t border-border pt-4">
                        <div className="bg-background rounded p-3 text-center">
                          <p className="text-muted-foreground text-sm">Yaply comments will appear here</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-primary text-lg">5</span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold">Customize and Moderate</h2>
                </div>
                <div className="ml-0 md:ml-13 pl-0 md:pl-10 border-l-0 md:border-l border-border py-2 space-y-4">
                  <p>Use the Yaply dashboard to customize the appearance of your comments and moderate discussions.</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-muted rounded-lg p-4 md:p-6 space-y-4">
                      <h3 className="font-medium">Customization Options:</h3>
                      <ul className="space-y-2">
                        <li className="flex items-start gap-2">
                          <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Check className="h-3 w-3 text-primary" />
                          </div>
                          <span>Color scheme to match your brand</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Check className="h-3 w-3 text-primary" />
                          </div>
                          <span>Font styles and sizes</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Check className="h-3 w-3 text-primary" />
                          </div>
                          <span>Comment threading options</span>
                        </li>
                      </ul>
                    </div>
                    <div className="bg-muted rounded-lg p-4 md:p-6 space-y-4">
                      <h3 className="font-medium">Moderation Tools:</h3>
                      <ul className="space-y-2">
                        <li className="flex items-start gap-2">
                          <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Check className="h-3 w-3 text-primary" />
                          </div>
                          <span>Approve/reject comments</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Check className="h-3 w-3 text-primary" />
                          </div>
                          <span>Spam filtering</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Check className="h-3 w-3 text-primary" />
                          </div>
                          <span>User management</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 md:mt-16 text-center">
              <h2 className="text-xl md:text-2xl font-bold mb-4">Ready to get started?</h2>
              <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                Join thousands of websites already using Yaply to build active communities and boost engagement.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="px-8 w-full sm:w-auto">
                  Create Your Account
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button size="lg" variant="outline" className="px-8 w-full sm:w-auto">
                  View Demo
                  <ExternalLink className="ml-2 h-4 w-4" />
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
