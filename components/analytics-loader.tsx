"use client";

import { useEffect } from "react";

const COOKIE_CONSENT_KEY = "yaply-cookie-consent-given";
const COOKIE_PREFERENCES_KEY = "yaply-cookie-preferences";
const COOKIE_PREFERENCES_UPDATED_EVENT = "yaply-cookie-preferences-updated";

const ANALYTICS_SCRIPT_ID = "analysticly-script";
const ANALYTICS_SCRIPT_URL = "http://localhost:3000/tracker.js";
const ANALYTICS_ID = "AL_NJWMULJZ4";

type AnalysticlyFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    analysticly?: AnalysticlyFn;
  }
}

function hasAnalyticsConsent() {
  const consentGiven = localStorage.getItem(COOKIE_CONSENT_KEY) === "true";
  if (!consentGiven) return false;

  const savedPreferences = localStorage.getItem(COOKIE_PREFERENCES_KEY);
  if (!savedPreferences) return false;

  try {
    const parsed = JSON.parse(savedPreferences) as { analytics?: boolean };
    return Boolean(parsed.analytics);
  } catch {
    return false;
  }
}

function initializeAnalytics() {
  if (!window.analysticly) return;
  window.analysticly("init", ANALYTICS_ID);
  window.analysticly("track", "pageview");
}

function ensureAnalyticsScript() {
  if (document.getElementById(ANALYTICS_SCRIPT_ID)) {
    initializeAnalytics();
    return;
  }

  const script = document.createElement("script");
  script.id = ANALYTICS_SCRIPT_ID;
  script.src = ANALYTICS_SCRIPT_URL;
  script.async = true;
  script.onload = initializeAnalytics;
  document.head.appendChild(script);
}

function removeAnalyticsScript() {
  const existingScript = document.getElementById(ANALYTICS_SCRIPT_ID);
  if (existingScript) {
    existingScript.remove();
  }
}

export function AnalyticsLoader() {
  useEffect(() => {
    const syncAnalyticsScript = () => {
      if (hasAnalyticsConsent()) {
        ensureAnalyticsScript();
      } else {
        removeAnalyticsScript();
      }
    };

    syncAnalyticsScript();

    window.addEventListener("storage", syncAnalyticsScript);
    window.addEventListener(COOKIE_PREFERENCES_UPDATED_EVENT, syncAnalyticsScript);

    return () => {
      window.removeEventListener("storage", syncAnalyticsScript);
      window.removeEventListener(COOKIE_PREFERENCES_UPDATED_EVENT, syncAnalyticsScript);
    };
  }, []);

  return null;
}
