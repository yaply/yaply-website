"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Yaply } from "@/components/yaply-logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileNav } from "@/components/mobile-nav";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Copy, Check, Bell } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";

// Helper function to truncate strings
const truncateString = (
  str: string | null | undefined,
  num: number
): string => {
  if (!str) return "";
  if (str.length <= num) {
    return str;
  }
  return str.slice(0, num) + "...";
};

const HEADER_HEIGHT = 88;
const MOUSE_TOP_THRESHOLD = 100;

interface LoggedInUserProfile {
  userId: string;
  userName: string | null;
  userDisplayName: string | null;
  userPfp: string | null;
  hasNotifications?: boolean;
  has_verified: boolean; // ✨ ADDED
  left_comments_before_verification: number;
  verification_limit_expires_on: string;
}

interface HeaderProps {
  setUserDataOutside?: (value: LoggedInUserProfile | null) => void;
  setReceivedData?: (value: string) => void;
  activeSetting?: string;
}

export function Header({
  setUserDataOutside,
  setReceivedData,
  activeSetting,
}: HeaderProps) {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userData, setUserData] = useState<LoggedInUserProfile | null>(null);
  const [hasNewNotifications, setHasNewNotifications] =
    useState<boolean>(false);
  const [showHeader, setShowHeader] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isMouseNearTop, setIsMouseNearTop] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const prevScrollYRef = useRef(0);
  const [copiedUsername, setCopiedUsername] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isSettingsPage =
    pathname.startsWith("/settings") || pathname.startsWith("/user");

  useEffect(() => {
    const checkForNotifications = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/notifications/check`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        if (response.ok) {
          const data = await response.json();
          setHasNewNotifications(data.hasUnread || false);
        } else {
          setHasNewNotifications(false);
        }
      } catch {
        setHasNewNotifications(false);
      }
    };

    checkForNotifications();
  }, []);

  const setUserDataCallback = useCallback(
    (data: LoggedInUserProfile | null) => {
      if (setUserDataOutside) {
        setUserDataOutside(data);
      }
    },
    [setUserDataOutside]
  );

  const setReceivedDataCallback = useCallback(
    (status: string) => {
      if (setReceivedData) {
        setReceivedData(status);
      }
    },
    [setReceivedData]
  );

  useEffect(() => {
    setUserDataCallback(userData);
  }, [userData, setUserDataCallback]);

  useEffect(() => {
    setIsMounted(true);
    const checkUserStatus = async () => {
      try {
        let primaryResponse = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/me`,
          {
            method: "POST",
            credentials: "include",
          }
        );

        if (!primaryResponse.ok) {
          const refreshTokenResponse = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/refresh`,
            {
              method: "POST",
              credentials: "include",
            }
          );

          if (refreshTokenResponse.ok) {
            primaryResponse = await fetch(
              `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/me`,
              {
                method: "POST",
                credentials: "include",
              }
            );
          } else {
            setIsLoggedIn(false);
            setUserData(null);
            setUserDataCallback(null);
            setReceivedDataCallback("failed");
            return;
          }
        }

        if (primaryResponse.ok) {
          const rawData = await primaryResponse.json();
          const dataWithNotifications = {
            ...rawData,
            hasNotifications: true,
          };
          setIsLoggedIn(true);
          setUserData(dataWithNotifications);
          setUserDataCallback(dataWithNotifications);
          setReceivedDataCallback("logged_in");
        } else {
          setIsLoggedIn(false);
          setUserData(null);
          setUserDataCallback(null);
          setReceivedDataCallback("failed");
        }
      } catch {
        setIsLoggedIn(false);
        setUserData(null);
        setUserDataCallback(null);
        setReceivedDataCallback("failed");
      }
    };
    checkUserStatus();
  }, [setUserDataCallback, setReceivedDataCallback]);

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

  const getAvatarSrc = (userPfp: string | null, userName: string | null) => {
    if (userPfp) return userPfp;

    const initials = userName ? userName.charAt(0).toUpperCase() : "U";
    return `https://ui-avatars.com/api/?name=${initials}&background=6366f1&color=fff&size=32`;
  };

  const scrollYRef = useRef(0);
  const lastUpdateRef = useRef(0);

  const handleScroll = useCallback(() => {
    if (typeof window !== "undefined") {
      const now = Date.now();
      if (now - lastUpdateRef.current > 16) {
        const currentScrollY = window.scrollY;
        scrollYRef.current = currentScrollY;
        setLastScrollY(currentScrollY);
        lastUpdateRef.current = now;
      }
    }
  }, []);

  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      const nearTop = event.clientY < MOUSE_TOP_THRESHOLD;
      if (nearTop !== isMouseNearTop) {
        setIsMouseNearTop(nearTop);
      }
    },
    [isMouseNearTop]
  );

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
  }, [isMounted, lastScrollY, isMouseNearTop, showHeader]);

  useEffect(() => {
    if (isMounted && typeof window !== "undefined") {
      const initialScrollY = window.scrollY;
      setLastScrollY(initialScrollY);
      scrollYRef.current = initialScrollY;
      prevScrollYRef.current = initialScrollY;

      window.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("mousemove", handleMouseMove, { passive: true });

      return () => {
        window.removeEventListener("scroll", handleScroll);
        window.removeEventListener("mousemove", handleMouseMove);
      };
    }
  }, [isMounted, handleScroll, handleMouseMove]);

  const handleCopyUsername = async () => {
    if (userData?.userName) {
      try {
        await navigator.clipboard.writeText(userData.userName);
        setCopiedUsername(true);
        setTimeout(() => setCopiedUsername(false), 2000);
      } catch (err) {
        console.error("Failed to copy username to clipboard: ", err);
      }
    }
  };

  return (
    <div
      className={`sticky top-0 z-50 w-full transition-transform duration-300 ease-in-out ${
        showHeader ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="w-full bg-red-600 text-white text-center text-sm py-1">
        Yaply is still in development. This is a public beta test.
      </div>

      <header className="w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container relative flex h-14 items-center">
          {/* Desktop Header Layout */}
          <div className="hidden md:flex w-full items-center">
            <div className="absolute left-6 top-1/2 -translate-y-1/2">
              <Link href="/" aria-label="Yaply Home">
                <Yaply className="h-7 w-auto" />
              </Link>
            </div>

            <nav className="flex w-full items-center justify-center gap-6 text-sm font-medium">
              {isSettingsPage ? (
                <>
                  <Link
                    href="/settings?tab=edit"
                    className={`transition-colors hover:text-foreground ${
                      activeSetting === "Profile"
                        ? "text-foreground font-semibold"
                        : "text-muted-foreground"
                    }`}
                  >
                    Edit Profile
                  </Link>
                  <Link
                    href="/settings?tab=manage"
                    className={`transition-colors hover:text-foreground ${
                      activeSetting === "Account"
                        ? "text-foreground font-semibold"
                        : "text-muted-foreground"
                    }`}
                  >
                    Account
                  </Link>
                  <Link
                    href="/notifications"
                    className={`transition-colors hover:text-foreground ${
                      searchParams.get("tab") === "notifications"
                        ? "text-foreground font-semibold"
                        : "text-muted-foreground"
                    }`}
                  >
                    Notifications
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/#features"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Features
                  </Link>
                  <Link
                    href="/#how-it-works"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    How It Works
                  </Link>
                  <Link
                    href="/about"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    About
                  </Link>
                  <Link
                    href="/setup-guide"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Setup Guide
                  </Link>
                  <Link
                    href="/pricing"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Pricing
                  </Link>
                  <Link
                    href="/status"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Status
                  </Link>
                </>
              )}
            </nav>

            <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-3">
              {isLoggedIn && userData ? (
                <>
                  <DropdownMenu
                    onOpenChange={(open) => !open && setCopiedUsername(false)}
                  >
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className="relative h-8 w-8 rounded-full p-0"
                      >
                        <Image
                          src={getAvatarSrc(
                            userData.userPfp,
                            userData.userName
                          )}
                          alt={
                            userData.userDisplayName ||
                            userData.userName ||
                            "User Profile"
                          }
                          width={32}
                          height={32}
                          className="h-full w-full rounded-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src =
                              "https://ui-avatars.com/api/?name=U&background=6366f1&color=fff&size=32";
                          }}
                        />

                        {/* 🔔 Notification Indicator */}
                        {hasNewNotifications && (
                          <>
                            <span className="absolute -inset-0.5 rounded-full border-2 border-primary opacity-75 animate-ping"></span>
                            <span className="absolute -inset-0.5 rounded-full border border-primary/50"></span>
                            <span
                              className="absolute bottom-0 right-0 flex items-center justify-center h-4.5 w-4.5 rounded-full bg-primary text-primary-foreground shadow-md"
                              style={{ transform: "translate(30%, 30%)" }}
                            >
                              <Bell className="h-1.5 w-1.5" strokeWidth={2} />
                            </span>
                          </>
                        )}

                        {/* 🔴 Email not verified badge */}
                        {!userData.has_verified && (
                          <span
                            className="absolute bottom-0 right-0 flex items-center justify-center h-4 w-4 rounded-full bg-red-600 text-white text-[10px] font-bold shadow-md"
                            style={{ transform: "translate(30%, 30%)" }}
                          >
                            !
                          </span>
                        )}

                        <span className="sr-only">Open user menu</span>
                      </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                      className="w-30"
                      align="end"
                      forceMount
                    >
                      {userData && (
                        <DropdownMenuItem
                          asChild
                          className="focus:bg-accent cursor-pointer p-0"
                        >
                          <Link
                            href={`/user/${userData.userName}`}
                            className="w-full px-2 py-1.5"
                          >
                            <div className="flex flex-col space-y-0.5 text-right w-full">
                              <p className="text-sm font-medium leading-none truncate">
                                {truncateString(
                                  userData.userDisplayName || userData.userName,
                                  20
                                )}
                              </p>
                              {userData.userName && (
                                <div className="flex items-center justify-end gap-1.5">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-5 w-5 text-muted-foreground hover:text-foreground"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleCopyUsername();
                                    }}
                                    aria-label="Copy username"
                                  >
                                    {copiedUsername ? (
                                      <Check className="h-3 w-3 text-green-500" />
                                    ) : (
                                      <Copy className="h-3 w-3" />
                                    )}
                                  </Button>
                                  <p className="text-xs leading-none text-muted-foreground truncate">
                                    @{truncateString(userData.userName, 10)}
                                  </p>
                                </div>
                              )}
                            </div>
                          </Link>
                        </DropdownMenuItem>
                      )}

                      <DropdownMenuSeparator />

                      {/* Notifications Link */}
                      <DropdownMenuItem
                        asChild
                        className="focus:bg-accent cursor-pointer p-0"
                      >
                        <Link
                          href="/notifications"
                          className="w-full px-2 py-1.5 flex items-center justify-end"
                        >
                          {hasNewNotifications && (
                            <span className="mr-2 h-2 w-2 flex-shrink-0 rounded-full bg-primary"></span>
                          )}
                          <span>Notifications</span>
                        </Link>
                      </DropdownMenuItem>

                      {/* Account Section */}
                      <DropdownMenuItem
                        asChild
                        className="text-right justify-end"
                      >
                        <Link href="/settings?tab=edit">Edit</Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        asChild
                        className="text-right justify-end"
                      >
                        <Link href="/settings?tab=manage">Manage</Link>
                      </DropdownMenuItem>

                      {/* ✨ NEW: Verify Email Link */}
                      {!userData.has_verified && (
                        <DropdownMenuItem
                          asChild
                          className="focus:bg-accent cursor-pointer p-0"
                        >
                          <Link
                            href="/settings?tab=account"
                            className="w-full px-2 py-1.5 flex items-center justify-end text-red-600"
                          >
                            <span className="mr-2 h-2 w-2 flex-shrink-0 rounded-full bg-red-600"></span>
                            <span>Verify Email</span>
                          </Link>
                        </DropdownMenuItem>
                      )}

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

          {/* Mobile Layout */}
          <div className="md:hidden flex w-full items-center justify-between">
            <div className="flex items-center">
              <Link href="/" aria-label="Yaply Home">
                <Yaply className="h-7 w-auto" />
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <MobileNav
                isLoggedIn={isLoggedIn}
                userData={userData}
                handleLogout={handleLogout}
                hasNewNotifications={hasNewNotifications}
              />
            </div>
          </div>
        </div>
      </header>
    </div>
  );
}
