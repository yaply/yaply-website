"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Cookie, Shield, BarChart, Target, Settings2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CookiePreferencesProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

interface CookieSettings {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
}

const COOKIE_PREFERENCES_KEY = "yaply-cookie-preferences";
const COOKIE_CONSENT_KEY = "yaply-cookie-consent-given";
const COOKIE_PREFERENCES_UPDATED_EVENT = "yaply-cookie-preferences-updated";

const defaultSettings: CookieSettings = {
  necessary: true,
  analytics: false,
  marketing: false,
  functional: true,
};

function persistCookieSettings(settings: CookieSettings) {
  localStorage.setItem(COOKIE_PREFERENCES_KEY, JSON.stringify(settings));
  localStorage.setItem(COOKIE_CONSENT_KEY, "true");
  window.dispatchEvent(new Event(COOKIE_PREFERENCES_UPDATED_EVENT));
}

export function CookiePreferences({ isOpen, onOpenChange }: CookiePreferencesProps) {
  const [settings, setSettings] = useState<CookieSettings>(defaultSettings);

  useEffect(() => {
    const saved = localStorage.getItem(COOKIE_PREFERENCES_KEY);
    if (!saved) return;

    try {
      const parsed = JSON.parse(saved) as Partial<CookieSettings>;
      setSettings({
        necessary: true,
        analytics: Boolean(parsed.analytics),
        marketing: Boolean(parsed.marketing),
        functional: parsed.functional ?? true,
      });
    } catch {
      setSettings(defaultSettings);
    }
  }, []);

  const handleSave = () => {
    persistCookieSettings({ ...settings, necessary: true });
    onOpenChange(false);
  };

  const handleAcceptAll = () => {
    const allAccepted: CookieSettings = {
      necessary: true,
      analytics: true,
      marketing: true,
      functional: true,
    };
    setSettings(allAccepted);
    persistCookieSettings(allAccepted);
    onOpenChange(false);
  };

  const handleRejectOptional = () => {
    const onlyNecessary: CookieSettings = {
      necessary: true,
      analytics: false,
      marketing: false,
      functional: false,
    };
    setSettings(onlyNecessary);
    persistCookieSettings(onlyNecessary);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col rounded-xl sm:rounded-2xl cookie-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Cookie className="h-5 w-5" />
            Cookie Preferences
          </DialogTitle>
          <DialogDescription>
            Choose what optional cookies you allow. Necessary cookies are always enabled because Yaply cannot run without them.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-4 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-green-600" />
                <h4 className="font-medium">Necessary Cookies</h4>
              </div>
              <Switch checked disabled className="data-[state=checked]:bg-green-600" />
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              Required for authentication, security, rate-limiting, and core comment functionality.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings2 className="h-4 w-4 text-orange-600" />
                <h4 className="font-medium">Functional Preferences</h4>
              </div>
              <Switch
                checked={settings.functional}
                onCheckedChange={checked => setSettings(prev => ({ ...prev, functional: checked }))}
              />
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              Stores optional preferences such as non-essential personalization and convenience settings.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart className="h-4 w-4 text-blue-600" />
                <h4 className="font-medium">Analytics Cookies</h4>
              </div>
              <Switch
                checked={settings.analytics}
                onCheckedChange={checked => setSettings(prev => ({ ...prev, analytics: checked }))}
              />
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              Helps us understand product usage and reliability. We only load analytics tooling when this is enabled.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-purple-600" />
                <h4 className="font-medium">Advertising Cookies</h4>
              </div>
              <Switch
                checked={settings.marketing}
                onCheckedChange={checked => setSettings(prev => ({ ...prev, marketing: checked }))}
              />
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              Supports ad delivery and measurement through third-party providers such as AADS.
            </p>
          </div>

          <p className="text-xs text-muted-foreground">
            Learn more in our{" "}
            <Link href="/privacy" className="text-primary hover:underline">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <a
              href="https://aads.com/privacy_policy/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              AADS Privacy Policy
            </a>
            .
          </p>
        </div>

        <div className="border-t pt-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Button variant="outline" onClick={handleRejectOptional} className="flex-1 sm:flex-none">
              Reject Optional
            </Button>
            <Button onClick={handleAcceptAll} className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700">
              Accept All
            </Button>
            <Button onClick={handleSave} className="flex-1 sm:flex-none">
              Save Preferences
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            You can reopen this dialog any time from the Cookie Policy link in the footer.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
