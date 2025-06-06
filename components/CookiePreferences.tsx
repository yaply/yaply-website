"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { X, Cookie, Shield, BarChart, Target } from 'lucide-react';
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
  triggerSource?: 'banner' | 'footer' | 'settings';
}

interface CookieSettings {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
}

export function CookiePreferences({ isOpen, onOpenChange, triggerSource = 'footer' }: CookiePreferencesProps) {
  const [settings, setSettings] = useState<CookieSettings>({
    necessary: true, // Always true, can't be disabled
    analytics: false,
    marketing: false,
    functional: false,
  });

  useEffect(() => {
    // Load saved preferences from localStorage
    const saved = localStorage.getItem('yaply-cookie-preferences');
    if (saved) {
      const parsed = JSON.parse(saved);
      setSettings(prev => ({ ...prev, ...parsed }));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('yaply-cookie-preferences', JSON.stringify(settings));
    localStorage.setItem('yaply-cookie-consent-given', 'true');
    onOpenChange(false);
    
    // Here you would typically trigger your analytics/marketing scripts
    if (settings.analytics) {
      // Initialize analytics
      console.log('Analytics enabled');
    }
    if (settings.marketing) {
      // Initialize marketing pixels
      console.log('Marketing enabled');
    }
    if (settings.functional) {
      // Initialize functional cookies
      console.log('Functional enabled');
    }
  };

  const handleAcceptAll = () => {
    const allAccepted = {
      necessary: true,
      analytics: true,
      marketing: true,
      functional: true,
    };
    setSettings(allAccepted);
    localStorage.setItem('yaply-cookie-preferences', JSON.stringify(allAccepted));
    localStorage.setItem('yaply-cookie-consent-given', 'true');
    onOpenChange(false);
  };

  const handleRejectAll = () => {
    const onlyNecessary = {
      necessary: true,
      analytics: false,
      marketing: false,
      functional: false,
    };
    setSettings(onlyNecessary);
    localStorage.setItem('yaply-cookie-preferences', JSON.stringify(onlyNecessary));
    localStorage.setItem('yaply-cookie-consent-given', 'true');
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
            We use cookies to enhance your experience. Choose which cookies you'd like to allow.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-4 space-y-6">
          {/* Necessary Cookies */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-green-600" />
                <h4 className="font-medium">Necessary Cookies</h4>
              </div>
              <Switch 
                checked={true} 
                disabled 
                className="data-[state=checked]:bg-green-600"
              />
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              Essential for the website to function properly. These cookies enable basic functionality like page navigation and access to secure areas. The website cannot function properly without these cookies.
            </p>
          </div>

          {/* Analytics Cookies */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart className="h-4 w-4 text-blue-600" />
                <h4 className="font-medium">Analytics Cookies</h4>
              </div>
              <Switch 
                checked={settings.analytics}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, analytics: checked }))}
              />
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              Help us understand how visitors interact with our website by collecting and reporting information anonymously. This helps us improve our service.
            </p>
          </div>

          {/* Marketing Cookies */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-purple-600" />
                <h4 className="font-medium">Marketing Cookies</h4>
              </div>
              <Switch 
                checked={settings.marketing}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, marketing: checked }))}
              />
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              Used to deliver personalized advertisements and measure their effectiveness. These cookies track your browsing habits across different websites.
            </p>
          </div>

          {/* Functional Cookies */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cookie className="h-4 w-4 text-orange-600" />
                <h4 className="font-medium">Functional Cookies</h4>
              </div>
              <Switch 
                checked={settings.functional}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, functional: checked }))}
              />
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              Enable enhanced functionality and personalization, such as remembering your preferences and settings for a better user experience.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t pt-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Button 
              variant="outline" 
              onClick={handleRejectAll}
              className="flex-1 sm:flex-none"
            >
              Reject All
            </Button>
            <Button 
              onClick={handleAcceptAll}
              className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700"
            >
              Accept All
            </Button>
            <Button 
              onClick={handleSave}
              className="flex-1 sm:flex-none"
            >
              Save Preferences
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            You can change your preferences at any time by clicking the cookie icon in our footer.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}