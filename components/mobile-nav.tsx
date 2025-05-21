"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet"

export function MobileNav() {
  const [open, setOpen] = React.useState(false)
  const pathname = usePathname()

  const routes = [
    {
      href: "/#features",
      label: "Features",
      active: pathname === "/#features",
    },
    {
      href: "/how-it-works",
      label: "How It Works",
      active: pathname === "/how-it-works",
    },
    {
      href: "/setup-guide",
      label: "Setup Guide",
      active: pathname === "/setup-guide",
    },
    {
      href: "/pricing",
      label: "Pricing",
      active: pathname === "/pricing",
    },
  ]

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" className="md:hidden px-2">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="pr-0">
        <div className="flex flex-col space-y-4 py-4">
          <div className="flex items-center justify-between px-4">
            <Link href="/" onClick={() => setOpen(false)}>
              <span className="sr-only">Yaply</span>
            </Link>
            <SheetClose asChild>
              <Button variant="ghost" className="px-2">
                <X className="h-5 w-5" />
                <span className="sr-only">Close</span>
              </Button>
            </SheetClose>
          </div>
          <div className="px-4 py-2">
            <nav className="flex flex-col space-y-4">
              {routes.map((route) => (
                <Link
                  key={route.href}
                  href={route.href}
                  className={`text-base font-medium transition-colors hover:text-primary ${
                    route.active ? "text-primary" : "text-foreground"
                  }`}
                  onClick={() => setOpen(false)}
                >
                  {route.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="border-t border-border px-4 pt-6 pb-2">
            <div className="flex flex-col space-y-3">
              <Link
                href="/login"
                className="text-base font-medium transition-colors hover:text-primary"
                onClick={() => setOpen(false)}
              >
                Log in
              </Link>
              <Button onClick={() => setOpen(false)}>Sign up</Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
