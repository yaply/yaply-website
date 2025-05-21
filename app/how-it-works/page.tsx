import { Yaply } from "@/components/yaply-logo"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, ArrowRight, ExternalLink, Server, Globe, Database, Shield } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { MobileNav } from "@/components/mobile-nav"

export default function HowItWorksPage() {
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
            <Link href="/how-it-works" className="text-sm font-medium text-primary">
              How It Works
            </Link>
            <Link href="/setup-guide" className="text-sm font-medium hover:text-primary transition-colors">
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
              <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tighter">How Yaply Works</h1>
              <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto">
                A simple explanation of how our commenting system brings your community closer.
              </p>
            </div>

            <div className="max-w-4xl mx-auto space-y-12 md:space-y-16">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
                <div className="space-y-6">
                  <h2 className="text-xl md:text-2xl font-bold">Lightweight Embedding</h2>
                  <p className="text-muted-foreground">
                    Yaply uses a lightweight JavaScript snippet that you add to your website. This snippet is designed
                    to load quickly and not slow down your site.
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Globe className="h-3 w-3 text-primary" />
                      </div>
                      <span>The snippet is just a few lines of code</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Globe className="h-3 w-3 text-primary" />
                      </div>
                      <span>It loads asynchronously, so it doesn't block your page</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Globe className="h-3 w-3 text-primary" />
                      </div>
                      <span>The main Yaply script only loads when a user scrolls to the comments section</span>
                    </li>
                  </ul>
                </div>
                <div className="bg-muted rounded-xl p-4 md:p-6 overflow-hidden">
                  <div className="bg-background rounded-md p-4 shadow-sm border border-border">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="h-3 w-3 rounded-full bg-red-500"></div>
                      <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                      <div className="h-3 w-3 rounded-full bg-green-500"></div>
                      <div className="ml-2 text-xs text-muted-foreground">embed-code.html</div>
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
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
                <div className="order-2 md:order-1 bg-muted rounded-xl p-4 md:p-6 overflow-hidden">
                  <div className="bg-background rounded-md p-4 shadow-sm border border-border h-48 md:h-64 flex items-center justify-center">
                    <div className="text-center space-y-2">
                      <Server className="h-10 md:h-12 w-10 md:w-12 text-primary/50 mx-auto" />
                      <p className="text-sm text-muted-foreground">
                        Yaply's cloud infrastructure processes and serves comments
                      </p>
                    </div>
                  </div>
                </div>
                <div className="order-1 md:order-2 space-y-6">
                  <h2 className="text-xl md:text-2xl font-bold">Cloud-Based Processing</h2>
                  <p className="text-muted-foreground">
                    When a user visits your page, Yaply loads comments from our secure cloud servers. All the heavy
                    lifting happens on our end, not on your website.
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Server className="h-3 w-3 text-primary" />
                      </div>
                      <span>Comments are stored on our secure, scalable servers</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Server className="h-3 w-3 text-primary" />
                      </div>
                      <span>We handle all the database operations and scaling</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Server className="h-3 w-3 text-primary" />
                      </div>
                      <span>Global CDN ensures fast loading for users worldwide</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
                <div className="space-y-6">
                  <h2 className="text-xl md:text-2xl font-bold">Real-Time Updates</h2>
                  <p className="text-muted-foreground">
                    Yaply uses WebSockets to provide real-time updates. When someone posts a new comment, it appears
                    instantly for all users without requiring a page refresh.
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Database className="h-3 w-3 text-primary" />
                      </div>
                      <span>Comments appear in real-time as they're posted</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Database className="h-3 w-3 text-primary" />
                      </div>
                      <span>Reactions and replies update instantly</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Database className="h-3 w-3 text-primary" />
                      </div>
                      <span>Efficient data transfer minimizes bandwidth usage</span>
                    </li>
                  </ul>
                </div>
                <div className="bg-muted rounded-xl p-4 md:p-6 overflow-hidden">
                  <div className="bg-background rounded-md p-4 shadow-sm border border-border h-48 md:h-64 flex items-center justify-center">
                    <div className="text-center space-y-2">
                      <div className="flex justify-center">
                        <div className="animate-ping h-3 w-3 rounded-full bg-primary/75 absolute"></div>
                        <div className="h-3 w-3 rounded-full bg-primary relative"></div>
                      </div>
                      <p className="text-sm text-muted-foreground mt-4">Real-time updates via WebSockets</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
                <div className="order-2 md:order-1 bg-muted rounded-xl p-4 md:p-6 overflow-hidden">
                  <div className="bg-background rounded-md p-4 shadow-sm border border-border h-48 md:h-64 flex items-center justify-center">
                    <div className="text-center space-y-2">
                      <Shield className="h-10 md:h-12 w-10 md:w-12 text-primary/50 mx-auto" />
                      <p className="text-sm text-muted-foreground">Advanced security and moderation systems</p>
                    </div>
                  </div>
                </div>
                <div className="order-1 md:order-2 space-y-6">
                  <h2 className="text-xl md:text-2xl font-bold">Security & Moderation</h2>
                  <p className="text-muted-foreground">
                    Yaply includes built-in security features and moderation tools to keep your comment section safe and
                    productive.
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Shield className="h-3 w-3 text-primary" />
                      </div>
                      <span>Automatic spam detection filters out unwanted content</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Shield className="h-3 w-3 text-primary" />
                      </div>
                      <span>Profanity filters can be customized to your community standards</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Shield className="h-3 w-3 text-primary" />
                      </div>
                      <span>Moderation dashboard gives you complete control</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-muted rounded-xl p-6 md:p-8 text-center">
                <h2 className="text-xl md:text-2xl font-bold mb-4">The Technical Flow</h2>
                <div className="max-w-2xl mx-auto">
                  <ol className="space-y-4 md:space-y-6 text-left">
                    <li className="flex items-start gap-3">
                      <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="font-medium text-primary">1</span>
                      </div>
                      <div>
                        <h3 className="font-medium">User visits your website</h3>
                        <p className="text-muted-foreground text-sm">
                          The lightweight Yaply script is loaded asynchronously
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="font-medium text-primary">2</span>
                      </div>
                      <div>
                        <h3 className="font-medium">Script identifies your site</h3>
                        <p className="text-muted-foreground text-sm">
                          Using your unique site ID, it connects to Yaply's servers
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="font-medium text-primary">3</span>
                      </div>
                      <div>
                        <h3 className="font-medium">Comments are loaded</h3>
                        <p className="text-muted-foreground text-sm">
                          Yaply retrieves comments specific to the current page URL
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="font-medium text-primary">4</span>
                      </div>
                      <div>
                        <h3 className="font-medium">Real-time connection established</h3>
                        <p className="text-muted-foreground text-sm">
                          WebSocket connection keeps comments up-to-date in real-time
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="font-medium text-primary">5</span>
                      </div>
                      <div>
                        <h3 className="font-medium">Users interact with comments</h3>
                        <p className="text-muted-foreground text-sm">
                          All interactions are processed by Yaply's servers, not your website
                        </p>
                      </div>
                    </li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="mt-12 md:mt-16 text-center">
              <h2 className="text-xl md:text-2xl font-bold mb-4">Ready to add Yaply to your website?</h2>
              <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                It only takes a few minutes to set up, and it's completely free.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="px-8 w-full sm:w-auto">
                  Get Started for Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button size="lg" variant="outline" className="px-8 w-full sm:w-auto" asChild>
                  <Link href="/setup-guide">
                    View Setup Guide
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Link>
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
