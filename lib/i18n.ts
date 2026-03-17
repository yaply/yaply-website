export const supportedLocales = ["en", "sr"] as const;

export type Locale = (typeof supportedLocales)[number];

export const defaultLocale: Locale = "en";
export const localeStorageKey = "yaply.locale";

export interface AppTranslations {
  hero: {
    languageLabel: string;
    description: string;
    ctaCreateAccount: string;
    ctaGoToDashboard: string;
    liveDemo: string;
  };
  home: {
    features: {
      title: string;
      description: string;
      more: string;
      initialCards: {
        blazingFast: {
          title: string;
          description: string;
          imageLabel: string;
          imageAlt: string;
          highlights: [string, string, string];
        };
        advancedModeration: {
          title: string;
          description: string;
          imageLabel: string;
          imageAlt: string;
        };
        inDepthAnalytics: {
          title: string;
          description: string;
          imageLabel: string;
          imageAlt: string;
        };
      };
    };
  };
  header: {
    languageLabel: string;
    appearanceMenu: {
      openPreferences: string;
      language: string;
      theme: string;
      languageOptions: {
        en: string;
        sr: string;
      };
      themeOptions: {
        light: string;
        dark: string;
        system: string;
      };
    };
    homeAriaLabel: string;
    publicNav: {
      features: string;
      howItWorks: string;
      about: string;
      pricing: string;
    };
    settingsNav: {
      editProfile: string;
      account: string;
      notifications: string;
    };
    userMenu: {
      openUserMenu: string;
      copyUsername: string;
      notifications: string;
      edit: string;
      manage: string;
      verifyEmail: string;
      logOut: string;
      dashboard: string;
    };
    auth: {
      logIn: string;
      signUp: string;
    };
    mobile: {
      toggleMenu: string;
      navigationMenu: string;
      close: string;
      myAccount: string;
      viewProfile: string;
      settingsAccount: string;
    };
  };
  footer: {
    homeAriaLabel: string;
    githubAriaLabel: string;
    nav: {
      features: string;
      pricing: string;
      about: string;
    };
    legal: {
      termsOfService: string;
      privacyPolicy: string;
      cookiePolicy: string;
      allRightsReserved: string;
    };
  };
}

export const translations: Record<Locale, AppTranslations> = {
  en: {
    hero: {
      languageLabel: "Language",
      description:
        "A lightning-fast, highly customizable commenting system that boosts engagement and builds community. Set it up in minutes.",
      ctaCreateAccount: "Create Your Account",
      ctaGoToDashboard: "Go to Dashboard",
      liveDemo: "Live Demo",
    },
    home: {
      features: {
        title: "Everything you need",
        description:
          "Explore the capabilities that make Yaply the most powerful and intuitive commenting platform.",
        more: "More",
        initialCards: {
          blazingFast: {
            title: "Lightning Fast",
            description:
              "Optimized for speed to ensure zero impact on your site's performance.",
            imageLabel: "Performance",
            imageAlt: "Blazing fast Yaply performance preview",
            highlights: [
              "Loads in under 2 seconds",
              "Just 10KB embed script",
              "Zero performance impact",
            ],
          },
          advancedModeration: {
            title: "Advanced Moderation",
            description:
              "Equipped with robust tools to keep your community safe, clean, and completely spam-free.",
            imageLabel: "Moderation",
            imageAlt: "Advanced moderation dashboard preview",
          },
          inDepthAnalytics: {
            title: "In-Depth Analytics",
            description:
              "Gain valuable insights into your community's engagement trends and growth metrics.",
            imageLabel: "Analytics",
            imageAlt: "In-depth analytics dashboard preview",
          },
        },
      },
    },
    header: {
      languageLabel: "Language",
      appearanceMenu: {
        openPreferences: "Open display preferences",
        language: "Language",
        theme: "Theme",
        languageOptions: {
          en: "English",
          sr: "Serbian",
        },
        themeOptions: {
          light: "Light",
          dark: "Dark",
          system: "System",
        },
      },
      homeAriaLabel: "Yaply Home",
      publicNav: {
        features: "Features",
        howItWorks: "How It Works",
        about: "About",
        pricing: "Pricing",
      },
      settingsNav: {
        editProfile: "Edit Profile",
        account: "Account",
        notifications: "Notifications",
      },
      userMenu: {
        openUserMenu: "Open user menu",
        copyUsername: "Copy username",
        notifications: "Notifications",
        edit: "Edit",
        manage: "Manage",
        verifyEmail: "Verify Email",
        logOut: "Log out",
        dashboard: "Dashboard",
      },
      auth: {
        logIn: "Log in",
        signUp: "Sign up",
      },
      mobile: {
        toggleMenu: "Toggle menu",
        navigationMenu: "Navigation Menu",
        close: "Close",
        myAccount: "My Account",
        viewProfile: "View profile",
        settingsAccount: "Settings & Account",
      },
    },
    footer: {
      homeAriaLabel: "Yaply Home",
      githubAriaLabel: "Yaply on GitHub",
      nav: {
        features: "Features",
        pricing: "Pricing",
        about: "About",
      },
      legal: {
        termsOfService: "Terms of Service",
        privacyPolicy: "Privacy Policy",
        cookiePolicy: "Cookie Policy",
        allRightsReserved: "All rights reserved.",
      },
    },
  },
  sr: {
    hero: {
      languageLabel: "Jezik",
      description:
        "Munjevito brz i potpuno prilagodljiv sistem za komentarisanje koji podstice angazovanje i gradi zajednicu. Podesi ga za nekoliko minuta.",
      ctaCreateAccount: "Napravi nalog",
      ctaGoToDashboard: "Idi na kontrolnu tablu",
      liveDemo: "Demo uzivo",
    },
    home: {
      features: {
        title: "Sve sto ti treba",
        description:
          "Istrazite mogucnosti koje Yaply cine najjacom i najintuitivnijom platformom za komentarisanje.",
        more: "Vise",
        initialCards: {
          blazingFast: {
            title: "Munjevito brzo",
            description:
              "Optimizovano za brzinu kako ne bi uticalo na performanse vaseg sajta.",
            imageLabel: "Performanse",
            imageAlt: "Pregled Yaply performansi velike brzine",
            highlights: [
              "Ucita se za manje od 2 sekunde",
              "Samo 10KB embed skripta",
              "Bez uticaja na performanse",
            ],
          },
          advancedModeration: {
            title: "Napredna moderacija",
            description:
              "Opremljen mocnim alatima koji drze zajednicu bezbednom, urednom i bez spama.",
            imageLabel: "Moderacija",
            imageAlt: "Pregled kontrolne table za naprednu moderaciju",
          },
          inDepthAnalytics: {
            title: "Detaljna analitika",
            description:
              "Dobijte vredne uvide u trendove angazovanja zajednice i metrike rasta.",
            imageLabel: "Analitika",
            imageAlt: "Pregled kontrolne table za detaljnu analitiku",
          },
        },
      },
    },
    header: {
      languageLabel: "Jezik",
      appearanceMenu: {
        openPreferences: "Otvori podesavanja prikaza",
        language: "Jezik",
        theme: "Tema",
        languageOptions: {
          en: "Engleski",
          sr: "Srpski",
        },
        themeOptions: {
          light: "Svetla",
          dark: "Tamna",
          system: "Sistemska",
        },
      },
      homeAriaLabel: "Yaply pocetna",
      publicNav: {
        features: "Funkcije",
        howItWorks: "Kako radi",
        about: "O nama",
        pricing: "Cene",
      },
      settingsNav: {
        editProfile: "Izmeni profil",
        account: "Nalog",
        notifications: "Obavestenja",
      },
      userMenu: {
        openUserMenu: "Otvori korisnicki meni",
        copyUsername: "Kopiraj korisnicko ime",
        notifications: "Obavestenja",
        edit: "Izmeni",
        manage: "Upravljaj",
        verifyEmail: "Verifikuj email",
        logOut: "Odjavi se",
        dashboard: "Kontrolna tabla",
      },
      auth: {
        logIn: "Prijavi se",
        signUp: "Registruj se",
      },
      mobile: {
        toggleMenu: "Otvori meni",
        navigationMenu: "Navigacioni meni",
        close: "Zatvori",
        myAccount: "Moj nalog",
        viewProfile: "Pogledaj profil",
        settingsAccount: "Podesavanja i nalog",
      },
    },
    footer: {
      homeAriaLabel: "Yaply pocetna",
      githubAriaLabel: "Yaply na GitHub-u",
      nav: {
        features: "Funkcije",
        pricing: "Cene",
        about: "O nama",
      },
      legal: {
        termsOfService: "Uslovi koriscenja",
        privacyPolicy: "Politika privatnosti",
        cookiePolicy: "Politika kolacica",
        allRightsReserved: "Sva prava zadrzana.",
      },
    },
  },
};

export function normalizeLocale(value: string | null | undefined): Locale {
  if (!value) return defaultLocale;

  const normalized = value.toLowerCase();
  if (normalized.startsWith("sr")) return "sr";
  if (normalized.startsWith("en")) return "en";

  return defaultLocale;
}
