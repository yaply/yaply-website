"use client"

import { useState, useMemo } from "react"
import { Yaply } from "@/components/yaply-logo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { ArrowRight, Search, Book, Settings, Shield, Code, MessageSquare, HelpCircle, ExternalLink } from "lucide-react"
import { ScrollReveal } from "@/components/scroll-reveal"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"

const helpCategories = [
  {
    title: "Getting Started",
    description: "Everything you need to know to get up and running with Yaply",
    icon: <Book className="h-6 w-6 text-primary" />,
    articles: [
      {
        title: "Quick Start Guide",
        description: "Get Yaply comments running on your website in under 5 minutes",
        href: "/help/quick-start-guide",
        readTime: "3 min read",
        keywords: ["setup", "install", "quick", "start", "begin", "new"],
      },
      {
        title: "Creating Your First Site",
        description: "Step-by-step guide to setting up your first website with Yaply",
        href: "/help/creating-first-site",
        readTime: "5 min read",
        keywords: ["site", "website", "create", "first", "new", "setup"],
      },
      {
        title: "Understanding the Dashboard",
        description: "Navigate your Yaply dashboard like a pro",
        href: "/help/dashboard-overview",
        readTime: "4 min read",
        keywords: ["dashboard", "navigate", "overview", "interface", "admin"],
      },
    ],
  },
  {
    title: "Installation & Setup",
    description: "Technical guides for implementing Yaply on your website",
    icon: <Code className="h-6 w-6 text-primary" />,
    articles: [
      {
        title: "HTML/JavaScript Integration",
        description: "Add Yaply to any HTML website with our JavaScript embed",
        href: "/help/html-integration",
        readTime: "6 min read",
        keywords: ["html", "javascript", "embed", "integration", "code"],
      },
      {
        title: "WordPress Plugin Setup",
        description: "Install and configure the Yaply WordPress plugin",
        href: "/help/wordpress-setup",
        readTime: "4 min read",
        keywords: ["wordpress", "plugin", "cms", "install"],
      },
      {
        title: "React/Next.js Integration",
        description: "Integrate Yaply into your React or Next.js application",
        href: "/help/react-integration",
        readTime: "8 min read",
        keywords: ["react", "nextjs", "next.js", "javascript", "framework"],
      },
    ],
  },
  {
    title: "Customization",
    description: "Make Yaply match your brand and website design",
    icon: <Settings className="h-6 w-6 text-primary" />,
    articles: [
      {
        title: "Styling Your Comments",
        description: "Customize colors, fonts, and layout to match your brand",
        href: "/help/styling-comments",
        readTime: "7 min read",
        keywords: ["style", "css", "design", "brand", "colors", "fonts"],
      },
      {
        title: "Custom CSS Guide",
        description: "Advanced styling with custom CSS overrides",
        href: "/help/custom-css",
        readTime: "10 min read",
        keywords: ["css", "custom", "advanced", "styling", "override"],
      },
      {
        title: "Theme Configuration",
        description: "Set up light and dark themes for your comments",
        href: "/help/theme-configuration",
        readTime: "5 min read",
        keywords: ["theme", "dark", "light", "mode", "configuration"],
      },
    ],
  },
  {
    title: "Moderation",
    description: "Keep your community safe and discussions productive",
    icon: <Shield className="h-6 w-6 text-primary" />,
    articles: [
      {
        title: "Moderation Best Practices",
        description: "Learn how to effectively moderate your comment sections",
        href: "/help/moderation-best-practices",
        readTime: "6 min read",
        keywords: ["moderation", "moderate", "community", "safety", "best practices"],
      },
      {
        title: "Spam Prevention",
        description: "Configure automatic spam detection and prevention",
        href: "/help/spam-prevention",
        readTime: "4 min read",
        keywords: ["spam", "prevention", "filter", "automatic", "detection"],
      },
      {
        title: "User Management",
        description: "Manage user accounts, bans, and permissions",
        href: "/help/user-management",
        readTime: "5 min read",
        keywords: ["users", "accounts", "bans", "permissions", "management"],
      },
    ],
  },
  {
    title: "Troubleshooting",
    description: "Solutions to common issues and problems",
    icon: <HelpCircle className="h-6 w-6 text-primary" />,
    articles: [
      {
        title: "Comments Not Loading",
        description: "Fix issues with comments not appearing on your website",
        href: "/help/comments-not-loading",
        readTime: "3 min read",
        keywords: ["loading", "not working", "broken", "fix", "troubleshoot"],
      },
      {
        title: "Performance Issues",
        description: "Optimize Yaply for better loading times and performance",
        href: "/help/performance-issues",
        readTime: "5 min read",
        keywords: ["performance", "slow", "optimization", "speed", "loading"],
      },
      {
        title: "Common Error Messages",
        description: "Understand and resolve common Yaply error messages",
        href: "/help/common-errors",
        readTime: "4 min read",
        keywords: ["errors", "messages", "common", "resolve", "fix"],
      },
    ],
  },
  {
    title: "API & Advanced",
    description: "Advanced features and API documentation",
    icon: <MessageSquare className="h-6 w-6 text-primary" />,
    articles: [
      {
        title: "REST API Documentation",
        description: "Complete reference for the Yaply REST API",
        href: "/help/api-documentation",
        readTime: "15 min read",
        keywords: ["api", "rest", "documentation", "reference", "advanced"],
      },
      {
        title: "Webhooks Setup",
        description: "Configure webhooks to receive real-time notifications",
        href: "/help/webhooks-setup",
        readTime: "8 min read",
        keywords: ["webhooks", "notifications", "real-time", "configure"],
      },
      {
        title: "Single Sign-On (SSO)",
        description: "Integrate Yaply with your existing authentication system",
        href: "/help/sso-integration",
        readTime: "12 min read",
        keywords: ["sso", "authentication", "single sign-on", "integration"],
      },
    ],
  },
]

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("")

  // Flatten all articles for searching
  const allArticles = useMemo(() => {
    return helpCategories.flatMap((category) =>
      category.articles.map((article) => ({
        ...article,
        category: category.title,
        categoryIcon: category.icon,
      })),
    )
  }, [])

  // Filter articles based on search query
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) {
      return helpCategories
    }

    const query = searchQuery.toLowerCase()

    return helpCategories
      .map((category) => ({
        ...category,
        articles: category.articles.filter((article) => {
          const searchableText = [article.title, article.description, category.title, ...(article.keywords || [])]
            .join(" ")
            .toLowerCase()

          return searchableText.includes(query)
        }),
      }))
      .filter((category) => category.articles.length > 0)
  }, [searchQuery])

  // Show search results if there's a query
  const showSearchResults = searchQuery.trim().length > 0

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <section className="py-10 md:py-16">
          <div className="container px-4 md:px-6">
            <ScrollReveal>
              <div className="text-center mb-10 md:mb-12">
                <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tighter mb-4">
                  How can we help you?
                </h1>
                <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
                  Find answers to your questions, learn how to use Yaply, and get the most out of your commenting
                  system.
                </p>

                {/* Search Bar */}
                <div className="max-w-md mx-auto relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    type="text"
                    placeholder="Search help articles..."
                    className="pl-10 pr-4 py-2 w-full"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {/* Search Results Count */}
                {showSearchResults && (
                  <p className="text-sm text-muted-foreground mt-4">
                    {filteredCategories.reduce((acc, cat) => acc + cat.articles.length, 0)} results found for "
                    {searchQuery}"
                  </p>
                )}
              </div>
            </ScrollReveal>

            {/* Quick Links - Only show when not searching */}
            {!showSearchResults && (
              <ScrollReveal delay={0.1}>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-12 md:mb-16">
                  <Link href="/help/quick-start-guide" className="group">
                    <div className="bg-background rounded-lg p-4 border border-border hover:border-primary transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Book className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-medium group-hover:text-primary transition-colors">Quick Start</h3>
                          <p className="text-sm text-muted-foreground">Get started in 5 minutes</p>
                        </div>
                      </div>
                    </div>
                  </Link>

                  <Link href="/help/html-integration" className="group">
                    <div className="bg-background rounded-lg p-4 border border-border hover:border-primary transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Code className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-medium group-hover:text-primary transition-colors">Installation</h3>
                          <p className="text-sm text-muted-foreground">Add to your website</p>
                        </div>
                      </div>
                    </div>
                  </Link>

                  <Link href="/help/styling-comments" className="group">
                    <div className="bg-background rounded-lg p-4 border border-border hover:border-primary transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Settings className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-medium group-hover:text-primary transition-colors">Customization</h3>
                          <p className="text-sm text-muted-foreground">Match your brand</p>
                        </div>
                      </div>
                    </div>
                  </Link>

                  <Link href="/help/comments-not-loading" className="group">
                    <div className="bg-background rounded-lg p-4 border border-border hover:border-primary transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <HelpCircle className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-medium group-hover:text-primary transition-colors">Troubleshooting</h3>
                          <p className="text-sm text-muted-foreground">Fix common issues</p>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              </ScrollReveal>
            )}

            {/* Help Categories or Search Results */}
            <div className="space-y-12">
              {filteredCategories.length === 0 && showSearchResults ? (
                <div className="text-center py-12">
                  <HelpCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No articles found</h3>
                  <p className="text-muted-foreground mb-4">
                    We couldn't find any articles matching your search. Try different keywords or browse our categories
                    below.
                  </p>
                  <Button variant="outline" onClick={() => setSearchQuery("")}>
                    Clear Search
                  </Button>
                </div>
              ) : (
                filteredCategories.map((category, categoryIndex) => (
                  <ScrollReveal key={category.title} delay={showSearchResults ? 0 : categoryIndex * 0.1}>
                    <div>
                      <div className="flex items-center gap-3 mb-6">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          {category.icon}
                        </div>
                        <div className="min-w-0">
                          <h2 className="text-xl md:text-2xl font-bold">{category.title}</h2>
                          <p className="text-muted-foreground">{category.description}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {category.articles.map((article) => (
                          <Link key={article.title} href={article.href} className="group">
                            <div className="bg-background rounded-lg p-6 border border-border hover:border-primary hover:shadow-md transition-all duration-300 h-full">
                              <h3 className="font-medium mb-2 group-hover:text-primary transition-colors">
                                {article.title}
                              </h3>
                              <p className="text-sm text-muted-foreground mb-3 line-clamp-2 flex-1">
                                {article.description}
                              </p>
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-muted-foreground">{article.readTime}</span>
                                <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </ScrollReveal>
                ))
              )}
            </div>

            {/* Contact Support */}
            <ScrollReveal delay={0.3}>
              <div className="mt-16 text-center">
                <div className="bg-muted/50 rounded-xl p-8 md:p-12">
                  <h2 className="text-xl md:text-2xl font-bold mb-4">Still need help?</h2>
                  <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                    Can't find what you're looking for? Our support team is here to help you get the most out of Yaply.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button size="lg" className="px-8" asChild>
                      <Link href="/contact">
                        Contact Support
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                    <Button size="lg" variant="outline" className="px-8 bg-transparent" disabled>
                      Community (Coming Soon)
                    </Button>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
