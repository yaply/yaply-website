"use client";

import { useI18n } from "@/components/i18n-provider";
import { supportedLocales } from "@/lib/i18n";

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className = "" }: LanguageSwitcherProps) {
  const { locale, setLocale, copy } = useI18n();
  const languageLabel = copy.header.languageLabel;

  return (
    <div
      role="group"
      aria-label={languageLabel}
      className={`inline-flex items-center gap-1 rounded-md border bg-background p-1 ${className}`.trim()}
    >
      {supportedLocales.map(value => {
        const isActive = locale === value;

        return (
          <button
            key={value}
            type="button"
            onClick={() => setLocale(value)}
            aria-pressed={isActive}
            className={`rounded-sm px-2.5 py-1 text-[11px] font-semibold leading-none transition-colors ${
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            {value.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
