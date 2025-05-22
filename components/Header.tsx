"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { Yaply } from "@/components/yaply-logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileNav } from "@/components/mobile-nav";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Helper function to truncate strings
const truncateString = (str: string | null | undefined, num: number): string => {
  if (!str) return "";
  if (str.length <= num) {
    return str;
  }
  return str.slice(0, num) + "...";
};

const HEADER_HEIGHT = 56; // Approx height of your header (h-14 is 56px)
const MOUSE_TOP_THRESHOLD = 60; // Pixels from top to trigger header show on mouse hover

export function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userData, setUserData] = useState<{
    userId: string;
    userName?: string | null;
    userDisplayName?: string | null;
    userPfp?: string | null;
  }>();

  const [showHeader, setShowHeader] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isMouseNearTop, setIsMouseNearTop] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const prevScrollYRef = useRef(0);

  useEffect(() => {
    setIsMounted(true);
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
        // console.error("Failed to fetch user status", error);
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

  const handleScroll = useCallback(() => {
    if (typeof window !== 'undefined') {
      setLastScrollY(window.scrollY);
    }
  }, []);

  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (event.clientY < MOUSE_TOP_THRESHOLD) {
      setIsMouseNearTop(true);
    } else {
      setIsMouseNearTop(false);
    }
  }, [MOUSE_TOP_THRESHOLD]); 

  useEffect(() => {
    if (!isMounted) return;

    const currentActualScrollY = lastScrollY;
    const previousActualScrollY = prevScrollYRef.current;
    let newShouldShow = showHeader;

    if (isMouseNearTop) {
      newShouldShow = true;
    } else {
      if (currentActualScrollY <= HEADER_HEIGHT) {
        newShouldShow = true;
      } else if (currentActualScrollY > previousActualScrollY) {
        newShouldShow = false;
      } else if (currentActualScrollY < previousActualScrollY) {
        newShouldShow = true;
      }
    }

    if (newShouldShow !== showHeader) {
      setShowHeader(newShouldShow);
    }
    prevScrollYRef.current = currentActualScrollY;
  }, [isMounted, lastScrollY, isMouseNearTop, showHeader, HEADER_HEIGHT]);

  useEffect(() => {
    if (isMounted && typeof window !== 'undefined') {
      const initialScrollY = window.scrollY;
      setLastScrollY(initialScrollY);
      prevScrollYRef.current = initialScrollY;

      window.addEventListener('scroll', handleScroll);
      window.addEventListener('mousemove', handleMouseMove);
      
      return () => {
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('mousemove', handleMouseMove);
      };
    }
  }, [isMounted, handleScroll, handleMouseMove]);

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-transform duration-300 ease-in-out ${
        showHeader ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      <div className="container relative flex h-14 items-center">
        {/* Desktop Header Layout */}
        <div className="hidden md:flex w-full items-center">
          <div className="absolute left-6 top-1/2 -translate-y-1/2">
            <Link href="/" aria-label="Yaply Home">
              <Yaply className="h-7 w-auto" />
            </Link>
          </div>
          <nav className="flex w-full items-center justify-center gap-6 text-sm font-medium">
            <Link href="/#features" className="text-muted-foreground transition-colors hover:text-foreground">
              Features
            </Link>
            <Link href="/#how-it-works" className="text-muted-foreground transition-colors hover:text-foreground">
              How It Works
            </Link>
            <Link href="/setup-guide" className="text-muted-foreground transition-colors hover:text-foreground">
              Setup Guide
            </Link>
            <Link href="/pricing" className="text-muted-foreground transition-colors hover:text-foreground">
              Pricing
            </Link>
          </nav>
          <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-3">
            {isLoggedIn && userData ? (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full p-0">
                      <img
                        src={userData.userPfp || "/default-avatar.png"}
                        alt={userData.userDisplayName || userData.userName || "User Profile"}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                      <span className="sr-only">Open user menu</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-46" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal text-right">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none truncate">
                          {truncateString(userData.userDisplayName || userData.userName, 20)}
                        </p>
                        {userData.userName && userData.userDisplayName && userData.userName !== userData.userDisplayName && (
                           <p className="text-xs leading-none text-muted-foreground truncate">
                            @{truncateString(userData.userName, 20)}
                          </p>
                        )}
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="text-right justify-end">
                      <Link href="/dashboard">Dashboard</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="text-right justify-end">
                      <Link href="/user/edit">Edit Profile</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="text-right justify-end">
                      <Link href="/user/settings">Settings</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={handleLogout} 
                      className="text-red-600 hover:!text-red-600 hover:!bg-red-500/10 focus:!text-red-600 focus:!bg-red-500/10 dark:text-red-500 dark:hover:!text-red-500 dark:focus:!text-red-500 text-right justify-end"
                    >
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
          <div className="flex items-center">
            <Link href="/" aria-label="Yaply Home">
              <Yaply className="h-7 w-auto" />
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <MobileNav isLoggedIn={isLoggedIn} userData={userData} handleLogout={handleLogout} />
          </div>
        </div>
      </div>
    </header>
  );
}