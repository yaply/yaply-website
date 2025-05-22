"use client";

import { Yaply } from "@/components/yaply-logo"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight, MessageSquare, Shield, Zap, BarChart, Code, ThumbsUp } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { MobileNav } from "@/components/mobile-nav"
import { AnimatedBackground } from "@/components/animated-background"
import { FloatingComments } from "@/components/floating-comments"
import { TypingAnimation } from "@/components/typing-animation"
import { AnimatedGradientText } from "@/components/animated-gradient-text"
import { ScrollReveal } from "@/components/scroll-reveal"
import { FeatureCard } from "@/components/feature-card"
import { useEffect, useState, useCallback } from "react" // Added useCallback
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userData, setUserData] = useState<{
    userId: string;
    userName?: string | null;
    userDisplayName?: string | null;
    userPfp?: string | null;
  }>();

  const truncateString = (str: string | null | undefined, num: number): string => {
  if (!str) return "";
  if (str.length <= num) {
    return str;
  }
  return str.slice(0, num) + "...";
};

  // State for header visibility
  const [showHeader, setShowHeader] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isMounted, setIsMounted] = useState(false); // To prevent SSR issues with window

  useEffect(() => {
    setIsMounted(true); // Component is mounted, safe to use window
    const checkUserStatus = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/me`, {
          method: "POST",
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          setIsLoggedIn(true);
          setUserData(data);
        }
      } catch (error) {
        // do nothing
      }
    };

    checkUserStatus();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      window.location.reload();
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  // Scroll handler for header visibility
  const controlHeader = useCallback(() => {
    if (typeof window !== 'undefined') {
      const currentScrollY = window.scrollY;
      const headerHeight = 56; // Approx height of your header (h-14 is 56px)

      if (currentScrollY <= headerHeight) { // Always show if near top
        setShowHeader(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > headerHeight) { // Scrolling down
        setShowHeader(false);
      } else { // Scrolling up
        setShowHeader(true);
      }
      setLastScrollY(currentScrollY);
    }
  }, [lastScrollY]);

  useEffect(() => {
    if (isMounted && typeof window !== 'undefined') {
      window.addEventListener('scroll', controlHeader);
      return () => {
        window.removeEventListener('scroll', controlHeader);
      };
    }
  }, [isMounted, controlHeader]);


  return (
    <div className="flex flex-col min-h-screen">
      {/* Updated header classes */}
      <header 
        className={`sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-transform duration-300 ease-in-out ${
          showHeader ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="container relative flex h-14 items-center"> {/* Added relative for absolute positioning of children */}

          {/* Desktop Header Layout */}
          <div className="hidden md:flex w-full items-center">
            {/* Left: Logo (Absolutely positioned) */}
            <div className="absolute left-6 top-1/2 -translate-y-1/2">
              <Link href="/" aria-label="Yaply Home">
                <Yaply className="h-7 w-auto" />
              </Link>
            </div>

            {/* Center: Navigation Links (Centered within the full width) */}
            <nav className="flex w-full items-center justify-center gap-6 text-sm font-medium">
              <Link href="#features" className="text-muted-foreground transition-colors hover:text-foreground">
                Features
              </Link>
              <Link href="/how-it-works" className="text-muted-foreground transition-colors hover:text-foreground">
                How It Works
              </Link>
              <Link href="/setup-guide" className="text-muted-foreground transition-colors hover:text-foreground">
                Setup Guide
              </Link>
              <Link href="/pricing" className="text-muted-foreground transition-colors hover:text-foreground">
                Pricing
              </Link>
            </nav>

            {/* Right: Auth, Theme Toggle (Absolutely positioned) */}
<div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-3">
              {isLoggedIn && userData ? ( // Ensure userData is available
                <>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="relative h-8 w-8 rounded-full p-0">
                        <img
                          src={userData.userPfp || "/default-avatar.png"} // Use a default avatar in /public
                          alt={userData.userDisplayName || userData.userName || "User Profile"}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                        <span className="sr-only">Open user menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-46" align="end" forceMount >
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none truncate"> {/* Added truncate class */}
                            {truncateString(userData.userDisplayName || userData.userName, 20)}
                          </p>
                          {userData.userName && userData.userDisplayName && userData.userName !== userData.userDisplayName && ( // Show username if different and exists
                             <p className="text-xs leading-none text-muted-foreground truncate"> {/* Added truncate class */}
                              @{truncateString(userData.userName, 20)}
                            </p>
                          )}
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/user/edit">Edit Profile</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/user/settings">Settings</Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout} className="text-red-600 hover:!text-red-600 hover:!bg-red-500/10 focus:!text-red-600 focus:!bg-red-500/10 dark:text-red-500 dark:hover:!text-red-500 dark:focus:!text-red-500">
                        Log out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  
                  <Button size="sm" asChild>
                    <Link href="/dashboard">Dashboard</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/login">Log in</Link>
                  </Button>
                  <Button size="sm" asChild>
                    <Link href="/register">Sign up</Link>
                  </Button>
                </>
              )}
              <ThemeToggle />
            </div>
          </div>

          {/* Mobile Header Layout */}
          <div className="md:hidden flex w-full items-center justify-between">
            {/* Left: Logo */}
            <div className="flex items-center">
              <Link href="/" aria-label="Yaply Home">
                <Yaply className="h-7 w-auto" />
              </Link>
            </div>
            {/* Right: Theme Toggle & MobileNav trigger */}
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <MobileNav isLoggedIn={isLoggedIn} userData={userData} handleLogout={handleLogout} />
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="relative overflow-hidden py-16 md:py-32">
          <AnimatedBackground />
          <FloatingComments />
          <div className="curved-shape-top"></div>
          <div className="curved-shape-bottom"></div>
          <div className="container relative z-10 px-4 md:px-6">
            <div className="flex flex-col items-center text-center space-y-8 md:space-y-12">
              <div className="animate-fade-in space-y-4 md:space-y-6">
                <Yaply className="h-20 md:h-32 w-auto mx-auto animate-float" />
                <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tighter max-w-3xl mx-auto animate-reveal">
                  The <AnimatedGradientText text="easiest" /> way to bring your community closer.
                </h1>
                <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto animate-reveal-delay min-h-20 md:min-h-[5.25rem]">
                  A powerful, lightning-fast commenting system that{" "}
                  <TypingAnimation
                    texts={[
                      "engages your audience.",
                      "builds community.",
                      "increases user retention.",
                      "boosts interaction.",
                      "you can set up in minutes.",
                    ]}
                    className="text-primary font-medium"
                  />
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 animate-fade-up w-full sm:w-auto">
                <Button size="lg" className="px-8 w-full sm:w-auto group relative overflow-hidden">
                  <span className="relative z-10">Get Started for Free</span>
                  <span className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                </Button>
                <Button size="lg" variant="outline" className="px-8 w-full sm:w-auto">
                  See Demo
                </Button>
              </div>

              <div className="w-full max-w-4xl mx-auto mt-12 relative">
                <div className="bg-background/80 backdrop-blur-sm rounded-xl border border-border shadow-lg overflow-hidden">
                  <div className="flex items-center gap-2 p-3 border-b border-border bg-muted/50">
                    <div className="h-3 w-3 rounded-full bg-red-500"></div>
                    <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                    <div className="h-3 w-3 rounded-full bg-green-500"></div>
                    <div className="ml-2 text-xs text-muted-foreground">Yaply Comments</div>
                  </div>
                  <div className="p-4 md:p-6">
                    <div className="space-y-4">
                      {/* Main comment */}
                      <div className="flex items-start gap-3">
                        <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs text-gray-500">S</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">shiki</span>
                            <span className="text-xs text-muted-foreground">• 2 days ago</span>
                            <button className="ml-auto text-muted-foreground">
                              <span className="sr-only">Menu</span>
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 16 16"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M8 8.5C8.27614 8.5 8.5 8.27614 8.5 8C8.5 7.72386 8.27614 7.5 8 7.5C7.72386 7.5 7.5 7.72386 7.5 8C7.5 8.27614 7.72386 8.5 8 8.5Z"
                                  fill="currentColor"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                <path
                                  d="M8 3.5C8.27614 3.5 8.5 3.27614 8.5 3C8.5 2.72386 8.27614 2.5 8 2.5C7.72386 2.5 7.5 2.72386 7.5 3C7.5 3.27614 7.72386 3.5 8 3.5Z"
                                  fill="currentColor"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                <path
                                  d="M8 13.5C8.27614 13.5 8.5 13.2761 8.5 13C8.5 12.7239 8.27614 12.5 8 12.5C7.72386 12.5 7.5 12.7239 7.5 13C7.5 13.2761 7.72386 13.5 8 13.5Z"
                                  fill="currentColor"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </button>
                          </div>
                          <p className="mt-1">hey!</p>
                          <div className="flex items-center gap-4 mt-2">
                            <div className="flex items-center">
                              <button className="text-muted-foreground hover:text-primary transition-colors">
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M12 4L12 20M12 4L18 10M12 4L6 10"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </button>
                              <span className="mx-1.5 text-sm">2</span>
                              <button className="text-muted-foreground hover:text-primary transition-colors">
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M12 20L12 4M12 20L6 14M12 20L18 14"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </button>
                            </div>
                            <button className="text-sm text-muted-foreground hover:text-primary transition-colors">
                              Reply
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Reply comment */}
                      <div className="flex items-start gap-3 pl-8 ml-3 border-l-2 border-border">
                        <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs text-gray-500">S</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">shiki</span>
                            <span className="text-xs text-muted-foreground">replying to @shiki</span>
                            <span className="text-xs text-muted-foreground">• 2 days ago</span>
                            <button className="ml-auto text-muted-foreground">
                              <span className="sr-only">Menu</span>
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 16 16"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M8 8.5C8.27614 8.5 8.5 8.27614 8.5 8C8.5 7.72386 8.27614 7.5 8 7.5C7.72386 7.5 7.5 7.72386 7.5 8C7.5 8.27614 7.72386 8.5 8 8.5Z"
                                  fill="currentColor"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                <path
                                  d="M8 3.5C8.27614 3.5 8.5 3.27614 8.5 3C8.5 2.72386 8.27614 2.5 8 2.5C7.72386 2.5 7.5 2.72386 7.5 3C7.5 3.27614 7.72386 3.5 8 3.5Z"
                                  fill="currentColor"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                <path
                                  d="M8 13.5C8.27614 13.5 8.5 13.2761 8.5 13C8.5 12.7239 8.27614 12.5 8 12.5C7.72386 12.5 7.5 12.7239 7.5 13C7.5 13.2761 7.72386 13.5 8 13.5Z"
                                  fill="currentColor"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </button>
                          </div>
                          <p className="mt-1">hello!</p>
                          <div className="flex items-center gap-4 mt-2">
                            <div className="flex items-center">
                              <button className="text-primary">
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M12 4L12 20M12 4L18 10M12 4L6 10"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </button>
                              <span className="mx-1.5 text-sm">2</span>
                              <button className="text-muted-foreground hover:text-primary transition-colors">
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M12 20L12 4M12 20L6 14M12 20L18 14"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </button>
                            </div>
                            <button className="text-sm text-muted-foreground hover:text-primary transition-colors">
                              Reply
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Reply input */}
                      <div className="flex items-start gap-3 mt-4 pl-8 ml-3 border-l-2 border-border">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs text-blue-500">??</span>
                        </div>
                        <div className="flex-1">
                          <div className="relative">
                            <div className="border border-border rounded-md overflow-hidden">
                              <input
                                type="text"
                                placeholder="Write a reply..."
                                className="w-full px-3 py-2 text-sm focus:outline-none"
                              />
                              <div className="text-xs text-muted-foreground text-right pr-2 pb-1">0/1000</div>
                            </div>
                            <div className="flex items-center gap-1 mt-2 border-t border-border pt-2">
                              <button className="p-1 text-muted-foreground hover:text-foreground transition-colors">
                                <span className="sr-only">Bold</span>
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M6 12H14C16.2091 12 18 10.2091 18 8C18 5.79086 16.2091 4 14 4H6V12ZM6 12H15C17.2091 12 19 13.7909 19 16C19 18.2091 17.2091 20 15 20H6V12Z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </button>
                              <button className="p-1 text-muted-foreground hover:text-foreground transition-colors">
                                <span className="sr-only">Italic</span>
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M19 4H10M14 20H5M15 4L9 20"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </button>
                              <button className="p-1 text-muted-foreground hover:text-foreground transition-colors">
                                <span className="sr-only">Underline</span>
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M7 4V10C7 13.3137 9.68629 16 13 16C16.3137 16 19 13.3137 19 10V4M5 20H19"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </button>
                              <button className="p-1 text-muted-foreground hover:text-foreground transition-colors">
                                <span className="sr-only">Strikethrough</span>
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M4 12H20M7 16C7 18.2091 9.23858 20 12 20C14.7614 20 17 18.2091 17 16C17 13.7909 14.7614 12 12 12M9.5 8C9.5 5.79086 10.5 4 12 4C13.5 4 14.5 5.79086 14.5 8"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </button>
                              <div className="h-4 w-px bg-border mx-1"></div>
                              <button className="p-1 text-muted-foreground hover:text-foreground transition-colors">
                                <span className="sr-only">Link</span>
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M10 13C10.8631 13.6225 11.9348 14 13.0636 14C16.0796 14 18.5263 11.3137 18.5263 8C18.5263 4.68629 16.0796 2 13.0636 2C10.0476 2 7.60089 4.68629 7.60089 8C7.60089 8.25108 7.61724 8.49824 7.64893 8.74C7.7353 9.4395 7.94493 10.0977 8.26066 10.6877M14 11C13.1369 10.3775 12.0652 10 10.9364 10C7.92037 10 5.47367 12.6863 5.47367 16C5.47367 19.3137 7.92037 22 10.9364 22C13.9524 22 16.3991 19.3137 16.3991 16C16.3991 15.7489 16.3828 15.5018 16.3511 15.26C16.2647 14.5605 16.0551 13.9023 15.7393 13.3123"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </button>
                              <button className="p-1 text-muted-foreground hover:text-foreground transition-colors">
                                <span className="sr-only">Code</span>
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M16 18L22 12L16 6M8 6L2 12L8 18"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </button>
                              <button className="p-1 text-muted-foreground hover:text-foreground transition-colors">
                                <span className="sr-only">Quote</span>
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M3 20.2V5.09C3.00006 4.80364 3.11731 4.5295 3.32733 4.32358C3.53736 4.11766 3.8233 4.00001 4.12 4H19.88C20.1767 4.00001 20.4626 4.11766 20.6727 4.32358C20.8827 4.5295 20.9999 4.80364 21 5.09V20.2L18.92 18.24C18.7224 18.0557 18.4773 17.9472 18.22 17.93H4.12C3.8233 17.93 3.53736 17.8123 3.32733 17.6064C3.11731 17.4005 3.00006 17.1264 3 16.84V20.2Z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </button>
                              <button className="p-1 text-muted-foreground hover:text-foreground transition-colors">
                                <span className="sr-only">Image</span>
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M21 12V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H16M9.5 11L13 8L15 10L18 7M17 3H21V7"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </button>
                              <div className="ml-auto flex items-center gap-2 text-xs">
                                <span className="text-muted-foreground">Press</span>
                                <span className="px-1.5 py-0.5 bg-muted rounded border border-border">Shift</span>
                                <span className="text-muted-foreground">+</span>
                                <span className="px-1.5 py-0.5 bg-muted rounded border border-border">Enter</span>
                                <span className="text-muted-foreground">to submit</span>
                              </div>
                            </div>
                            <div className="flex justify-end mt-2 gap-2">
                              <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                                Cancel
                              </button>
                              <button className="text-sm bg-blue-500 text-white px-4 py-1 rounded-md hover:bg-blue-600 transition-colors">
                                Reply
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute -top-6 -left-6 h-12 w-12 rounded-full bg-purple-500/20 backdrop-blur-sm animate-pulse"></div>
                <div className="absolute -bottom-4 -right-4 h-8 w-8 rounded-full bg-pink-500/20 backdrop-blur-sm animate-pulse delay-700"></div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-16 md:py-20 bg-muted/50">
          <div className="container px-4 md:px-6">
            <ScrollReveal>
              <div className="text-center mb-10 md:mb-12">
                <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tighter">
                  Everything you need in a comment system
                </h2>
                <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-3xl mx-auto">
                  Yaply provides a complete solution for adding comments to your website, with all the features you need
                  to engage your audience.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 mt-10 md:mt-12">
              <ScrollReveal delay={0.1}>
                <FeatureCard
                  icon={<Zap className="h-6 w-6 text-primary" />}
                  title="Lightning Fast"
                  description="Optimized for speed with minimal impact on your site's performance and load times."
                />
              </ScrollReveal>

              <ScrollReveal delay={0.2}>
                <FeatureCard
                  icon={<Code className="h-6 w-6 text-primary" />}
                  title="Easy Integration"
                  description="Simply copy and paste a few lines of code to add Yaply comments to any website."
                />
              </ScrollReveal>

              <ScrollReveal delay={0.3}>
                <FeatureCard
                  icon={<Shield className="h-6 w-6 text-primary" />}
                  title="Powerful Moderation"
                  description="Comprehensive tools to keep discussions civil and productive with minimal effort."
                />
              </ScrollReveal>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 mt-6 md:mt-8">
              <ScrollReveal delay={0.4}>
                <FeatureCard
                  icon={<BarChart className="h-6 w-6 text-primary" />}
                  title="Detailed Analytics"
                  description="Track engagement and understand your audience with comprehensive activity dashboards."
                />
              </ScrollReveal>

              <ScrollReveal delay={0.5}>
                <FeatureCard
                  icon={<MessageSquare className="h-6 w-6 text-primary" />}
                  title="Rich Features"
                  description="Support for media embeds, reactions, threading, and more to enhance discussions."
                />
              </ScrollReveal>

              <ScrollReveal delay={0.6}>
                <FeatureCard
                  icon={<ThumbsUp className="h-6 w-6 text-primary" />}
                  title="Modern UI"
                  description="A sleek, responsive interface that looks great on any device and integrates with your site's design."
                />
              </ScrollReveal>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-16 md:py-20">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col md:flex-row items-center gap-10 md:gap-12">
              <ScrollReveal className="md:w-1/2 space-y-6">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tighter">
                  Simple to implement, powerful to use
                </h2>
                <p className="text-base md:text-lg text-muted-foreground">
                  Yaply makes it incredibly easy to add a full-featured comment system to your website, blog, or
                  application.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="font-medium text-primary">1</span>
                    </div>
                    <div>
                      <h3 className="font-medium">Sign up for Yaply</h3>
                      <p className="text-muted-foreground">
                        Create your account and set up your first site in minutes.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="font-medium text-primary">2</span>
                    </div>
                    <div>
                      <h3 className="font-medium">Copy your unique code</h3>
                      <p className="text-muted-foreground">Get your personalized embed code from the dashboard.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="font-medium text-primary">3</span>
                    </div>
                    <div>
                      <h3 className="font-medium">Paste it into your site</h3>
                      <p className="text-muted-foreground">Add the code where you want comments to appear.</p>
                    </div>
                  </div>
                </div>
                <Button className="mt-4 w-full sm:w-auto">
                  Setup Guide
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </ScrollReveal>

              <ScrollReveal className="md:w-1/2 bg-muted rounded-xl p-4 md:p-6 overflow-hidden w-full" delay={0.3}>
                <div className="bg-background rounded-md p-4 shadow-sm border border-border">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-3 w-3 rounded-full bg-red-500"></div>
                    <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                    <div className="h-3 w-3 rounded-full bg-green-500"></div>
                    <div className="ml-2 text-xs text-muted-foreground">index.html</div>
                  </div>
                  <pre className="text-xs md:text-sm overflow-x-auto p-2 bg-muted rounded">
                    <code className="text-foreground">
                      {`<html>
  <head>
    <title>My Awesome Website</title>
  </head>
  <body>
    <article>
      <!-- Your content here -->
    </article>

    <!-- Yaply Comments -->
    <div id="yaply-comments"></div>
    <script>
      (function() {
        var d = document, s = d.createElement('script');
        s.src = 'https://cdn.yaply.com/embed.js';
        s.setAttribute('data-yaply-id', 'YOUR-SITE-ID');
        (d.head || d.body).appendChild(s);
      })();
    </script>
  </body>
</html>`}
                    </code>
                  </pre>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-20 bg-primary/5 relative overflow-hidden">
          <div className="curved-shape-cta-top"></div>
          <div className="curved-shape-cta-bottom"></div>
          <div className="container relative z-10 px-4 md:px-6 text-center">
            <ScrollReveal>
              <div className="max-w-2xl mx-auto space-y-6">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tighter">
                  Ready to engage your audience?
                </h2>
                <p className="text-base md:text-lg text-muted-foreground">
                  Join thousands of websites already using Yaply to build active communities and boost engagement.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                  <Button size="lg" className="px-8 w-full sm:w-auto group relative overflow-hidden">
                    <span className="relative z-10">Get Started for Free</span>
                    <span className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                  </Button>
                  <Button size="lg" variant="outline" className="px-8 w-full sm:w-auto">
                    View Pricing
                  </Button>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>
      <footer className="border-t border-border/50 bg-muted/20">
        <div className="container px-4 md:px-6 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 md:gap-10">
            {/* Logo */}
            <div className="flex-shrink-0">
              <Link href="/" aria-label="Yaply Home">
                <Yaply className="h-7 w-auto" />
              </Link>
            </div>

            {/* Navigation Links */}
            <nav className="flex flex-wrap justify-center md:justify-end gap-x-5 sm:gap-x-6 gap-y-2 text-sm">
              <Link href="#features" className="text-muted-foreground hover:text-primary transition-colors">
                Features
              </Link>
              <Link href="/pricing" className="text-muted-foreground hover:text-primary transition-colors">
                Pricing
              </Link>
              <Link href="/setup-guide" className="text-muted-foreground hover:text-primary transition-colors">
                Setup Guide
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                API Reference
              </Link>
            </nav>
          </div>

          {/* Bottom Bar: Copyright and Legal Links */}
          <div className="mt-8 pt-6 border-t border-border/50 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4"> {/* Group copyright and social links */}
              <p className="text-xs text-muted-foreground">
                © {new Date().getFullYear()} Yaply. All rights reserved.
              </p>
              <div className="flex items-center gap-3">
                <Link href="https://github.com/your-github-repo" target="_blank" rel="noopener noreferrer" aria-label="Yaply on GitHub" className="text-muted-foreground hover:text-primary transition-colors">
                  {/* GitHub SVG */}
                  <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="currentColor" className="h-4 w-4">
                    <title>GitHub</title>
                    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
                  </svg>
                </Link>
                <Link href="https://discord.gg/your-discord-invite" target="_blank" rel="noopener noreferrer" aria-label="Yaply Discord Community" className="text-muted-foreground hover:text-primary transition-colors">
                  {/* Discord SVG */}
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-discord" viewBox="0 0 16 16">
                <title>Discord</title>
                  <path d="M13.545 2.907a13.2 13.2 0 0 0-3.257-1.011.05.05 0 0 0-.052.025c-.141.25-.297.577-.406.833a12.2 12.2 0 0 0-3.658 0 8 8 0 0 0-.412-.833.05.05 0 0 0-.052-.025c-1.125.194-2.22.534-3.257 1.011a.04.04 0 0 0-.021.018C.356 6.024-.213 9.047.066 12.032q.003.022.021.037a13.3 13.3 0 0 0 3.995 2.02.05.05 0 0 0 .056-.019q.463-.63.818-1.329a.05.05 0 0 0-.01-.059l-.018-.011a9 9 0 0 1-1.248-.595.05.05 0 0 1-.02-.066l.015-.019q.127-.095.248-.195a.05.05 0 0 1 .051-.007c2.619 1.196 5.454 1.196 8.041 0a.05.05 0 0 1 .053.007q.121.1.248.195a.05.05 0 0 1-.004.085 8 8 0 0 1-1.249.594.05.05 0 0 0-.03.03.05.05 0 0 0 .003.041c.24.465.515.909.817 1.329a.05.05 0 0 0 .056.019 13.2 13.2 0 0 0 4.001-2.02.05.05 0 0 0 .021-.037c.334-3.451-.559-6.449-2.366-9.106a.03.03 0 0 0-.02-.019m-8.198 7.307c-.789 0-1.438-.724-1.438-1.612s.637-1.613 1.438-1.613c.807 0 1.45.73 1.438 1.613 0 .888-.637 1.612-1.438 1.612m5.316 0c-.788 0-1.438-.724-1.438-1.612s.637-1.613 1.438-1.613c.807 0 1.451.73 1.438 1.613 0 .888-.631 1.612-1.438 1.612"/>
                </svg>
                </Link>
              </div>
            </div>
            <div className="flex flex-wrap justify-center sm:justify-end gap-x-4 gap-y-1 text-xs">
              <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                Terms of Service
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                Privacy Policy
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                Cookie Policy
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}