"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet"
import { Yaply } from "./yaply-logo" // Assuming you have this component

// Define the interface for the props
interface MobileNavProps {
  isLoggedIn: boolean;
  userData?: {
    userId: string;
    userName: string | null; 
    userDisplayName: string | null; 
    userPfp: string | null;
  } | null;
  handleLogout: () => Promise<void>;
  hasNewNotifications: boolean;
}

export function MobileNav({ isLoggedIn, userData, handleLogout, hasNewNotifications }: MobileNavProps) {
  const [open, setOpen] = React.useState(false)
  const pathname = usePathname()

  const routes = [
    {
      href: "/#features",
      label: "Features",
    },
    {
      href: "/how-it-works",
      label: "How It Works",
    },
    {
      href: "/setup-guide",
      label: "Setup Guide",
    },
    {
      href: "/pricing",
      label: "Pricing",
    },
  ]

  React.useEffect(() => {
    console.log("Has new notification", hasNewNotifications);
  }, [hasNewNotifications])

  // Helper to close sheet and then execute an action (like logout)
  const handleActionAndClose = async (action?: () => Promise<void> | void) => {
    if (action) {
      await action();
    }
    setOpen(false);
  };

  async function logOut()  {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      console.log("Logged out successfully.");
      window.location.reload(); 
    } catch (error) {
      alert("Logout failed");
      console.error("Logout failed", error);
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" className="md:hidden px-2 text-foreground hover:bg-accent hover:text-accent-foreground">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full max-w-xs sm:max-w-sm p-0 mobile-nav-custom-sheet">
        <div className="flex flex-col h-full">
          <SheetHeader className="p-4 border-b border-border/50 flex flex-row items-center justify-between">
            <Link href="/" onClick={() => setOpen(false)} className="flex items-center">
              <Yaply className="h-6 w-auto" />
            </Link>
            {/* SheetTitle is important for accessibility, even if visually simple */}
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <SheetClose asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <X className="h-5 w-5" />
                <span className="sr-only">Close</span>
              </Button>
            </SheetClose>
          </SheetHeader>

          <nav className="flex-grow p-4 space-y-1 overflow-y-auto">
            {routes.map((route) => (
              <Link
                key={route.href}
                href={route.href}
                className={`block px-3 py-2.5 rounded-md text-base font-medium transition-colors ${
                  pathname === route.href
                    ? "bg-primary/10 text-primary"
                    : "text-foreground hover:bg-muted hover:text-foreground"
                }`}
                onClick={() => setOpen(false)}
              >
                {route.label}
              </Link>
            ))}
          </nav>

          <div className="border-t border-border/50 p-4 space-y-3">
            {isLoggedIn ? (
              <>
                {userData && (
                  <Link
                    href={`/user/${userData.userName}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 p-2 rounded-md hover:bg-muted group"
                  >
                    <Image
                      src={userData.userPfp || "/default-avatar.png"} // Ensure you have a default avatar in /public
                      alt="User Profile"
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-full object-cover transition-transform group-hover:scale-105"
                    />
                    <div>
                      <span className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                        {userData.userDisplayName || userData.userName || "My Account"}
                      </span>
                      <p className="text-xs text-muted-foreground">View profile</p>
                    </div>
                  </Link>
                )}

                <Link
                  href="/settings"
                  className="block px-3 py-2.5 rounded-md text-base font-medium text-foreground hover:bg-muted hover:text-foreground"
                  onClick={() => setOpen(false)}
                >
                  Settings & Account
                </Link>
                <Link
                  href="/notifications"
                  className="relative flex items-center gap-2 px-3 py-2.5 rounded-md text-base font-medium text-foreground hover:bg-muted hover:text-foreground"
                  onClick={() => setOpen(false)}
                >
                  Notifications
                  {hasNewNotifications && (
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75"></span>
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500"></span>
                    </span>
                  )}
                </Link>
                <Link
                  href="/dashboard"
                  className="block px-3 py-2.5 rounded-md text-base font-medium text-foreground hover:bg-muted hover:text-foreground"
                  onClick={() => setOpen(false)}
                >
                  Dashboard
                </Link>
                <Button
                  variant="ghost"
                  onClick={() => handleActionAndClose(logOut)}
                  className="w-full justify-start px-3 py-2.5 text-base font-medium text-red-600 hover:bg-red-500/10 hover:text-red-700 dark:text-red-500 dark:hover:text-red-500"
                >
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" asChild className="w-full text-base py-2.5 h-auto">
                  <Link href="/login" onClick={() => setOpen(false)}>Log in</Link>
                </Button>
                <Button asChild className="w-full text-base py-2.5 h-auto">
                  <Link href="/register" onClick={() => setOpen(false)}>Sign up</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}