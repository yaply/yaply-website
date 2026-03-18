"use client";

import { useEffect, useState } from "react";
import { Menu, Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "next-themes";
import { useI18n } from "@/components/i18n-provider";
import { supportedLocales } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AppearanceMenu() {
  const { copy, locale, setLocale } = useI18n();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const appearanceCopy = copy.header.appearanceMenu;

  useEffect(() => {
    setMounted(true);
  }, []);

  const selectedTheme = mounted && theme ? theme : "system";
  const themeOptions = [
    { value: "light", label: appearanceCopy.themeOptions.light, Icon: Sun },
    { value: "dark", label: appearanceCopy.themeOptions.dark, Icon: Moon },
    { value: "system", label: appearanceCopy.themeOptions.system, Icon: Monitor },
  ] as const;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="h-9 w-9">
          <Menu className="h-4 w-4" />
          <span className="sr-only">{appearanceCopy.openPreferences}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[240px] p-2">
        <div className="space-y-2">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {appearanceCopy.language}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {supportedLocales.map(value => {
                const isActive = value === locale;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setLocale(value)}
                    className={`rounded-md border px-2.5 py-1.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {value.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-border/50" />

          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {appearanceCopy.theme}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {themeOptions.map(({ value, label, Icon }) => {
                const isActive = selectedTheme === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTheme(value)}
                    className={`flex items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
