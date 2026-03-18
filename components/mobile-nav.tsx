"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Menu, X, Sun, Moon, Monitor } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import { useI18n } from "@/components/i18n-provider"
import { supportedLocales } from "@/lib/i18n"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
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
  const { copy, locale, setLocale } = useI18n()
  const headerCopy = copy.header
  const appearanceCopy = headerCopy.appearanceMenu
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)
  const pathname = usePathname()

  const routes = [
    {
      href: "/#features",
      label: headerCopy.publicNav.features,
    },
    {
      href: "/how-it-works",
      label: headerCopy.publicNav.howItWorks,
    },
    {
      href: "/pricing",
      label: headerCopy.publicNav.pricing,
    },
  ]

  // Helper to close sheet and then execute an action (like logout)
  const handleActionAndClose = async (action?: () => Promise<void> | void) => {
    if (action) {
      await action();
    }
    setOpen(false);
  };

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const selectedTheme = mounted && theme ? theme : "system"
  const themeOptions = [
    { value: "light", label: appearanceCopy.themeOptions.light, Icon: Sun },
    { value: "dark", label: appearanceCopy.themeOptions.dark, Icon: Moon },
    { value: "system", label: appearanceCopy.themeOptions.system, Icon: Monitor },
  ] as const

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="md:hidden h-9 w-9">
          <Menu className="h-4 w-4" />
          <span className="sr-only">{headerCopy.mobile.toggleMenu}</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full max-w-xs sm:max-w-sm p-0 mobile-nav-custom-sheet">
        <div className="flex flex-col h-full">
          <SheetHeader className="p-4 border-b border-border/50 flex flex-row items-center justify-start">
            <Link href="/" onClick={() => setOpen(false)} className="flex items-center">
              <Yaply className="h-6 w-auto" />
            </Link>
            {/* SheetTitle is important for accessibility, even if visually simple */}
            <SheetTitle className="sr-only">{headerCopy.mobile.navigationMenu}</SheetTitle>
          </SheetHeader>

          <div className="flex-1" />

          <div className="border-t border-border/50 p-4 space-y-4">
            <div className="space-y-1">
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
            </div>

            <div className="h-px bg-border/50" />

            <div className="space-y-3">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {appearanceCopy.language}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {supportedLocales.map(value => {
                    const isActive = value === locale
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setLocale(value)}
                        className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                          isActive
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border text-muted-foreground hover:bg-muted"
                        }`}
                      >
                        {value.toUpperCase()}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {appearanceCopy.theme}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {themeOptions.map(({ value, label, Icon }) => {
                    const isActive = selectedTheme === value
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setTheme(value)}
                        className={`flex items-center justify-center gap-1 rounded-md border px-2 py-2 text-xs font-medium transition-colors ${
                          isActive
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border text-muted-foreground hover:bg-muted"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="h-px bg-border/50" />

            {isLoggedIn ? (
              <div className="space-y-3">
                {userData && (
                  <Link
                    href={`/user/${userData.userName}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 p-2 rounded-md hover:bg-muted group"
                  >
                    <Image
                      src={userData.userPfp || "/default-avatar.png"} // Ensure you have a default avatar in /public
                      alt={headerCopy.mobile.myAccount}
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-full object-cover transition-transform group-hover:scale-105"
                    />
                    <div>
                      <span className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                        {userData.userDisplayName || userData.userName || headerCopy.mobile.myAccount}
                      </span>
                      <p className="text-xs text-muted-foreground">{headerCopy.mobile.viewProfile}</p>
                    </div>
                  </Link>
                )}

                <Link
                  href="/settings"
                  className="block px-3 py-2.5 rounded-md text-base font-medium text-foreground hover:bg-muted hover:text-foreground"
                  onClick={() => setOpen(false)}
                >
                  {headerCopy.mobile.settingsAccount}
                </Link>
                <Link
                  href="/notifications"
                  className="relative flex items-center gap-2 px-3 py-2.5 rounded-md text-base font-medium text-foreground hover:bg-muted hover:text-foreground"
                  onClick={() => setOpen(false)}
                >
                  {headerCopy.userMenu.notifications}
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
                  {headerCopy.userMenu.dashboard}
                </Link>
                <Button
                  variant="ghost"
                  onClick={() => handleActionAndClose(handleLogout)}
                  className="w-full justify-start px-3 py-2.5 text-base font-medium text-red-600 hover:bg-red-500/10 hover:text-red-700 dark:text-red-500 dark:hover:text-red-500"
                >
                  {headerCopy.userMenu.logOut}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <Button variant="outline" asChild className="w-full text-base py-2.5 h-auto">
                  <Link href="/login" onClick={() => setOpen(false)}>{headerCopy.auth.logIn}</Link>
                </Button>
                <div className="flex items-center gap-2">
                  <Button asChild className="flex-1 text-sm py-2.5 h-auto">
                    <Link href="/register" onClick={() => setOpen(false)}>{headerCopy.auth.signUp}</Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 shrink-0"
                    onClick={() => setOpen(false)}
                  >
                    <X className="h-4 w-4" />
                    <span className="sr-only">{headerCopy.mobile.close}</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
