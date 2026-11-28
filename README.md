<div align="center">
  <a href="https://yaply.net"><img src="docs/assets/yaply-wordmark.svg" width="320" alt="Yaply logo" /></a>
  <h1>Yaply · Website & Dashboard</h1>
  <p><strong>The home of Yaply, and the control centre for publishers.</strong></p>
  <p><img src="https://img.shields.io/badge/Next.js-15-191825?style=flat-square" alt="Next.js 15" /> <img src="https://img.shields.io/badge/React-19-087EA4?style=flat-square" alt="React 19" /> <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square" alt="TypeScript" /> <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square" alt="Tailwind CSS" /> <img src="https://img.shields.io/badge/Node.js-22-339933?style=flat-square" alt="Node.js 22" /></p>
  <p><a href="#features">Features</a> · <a href="#getting-started">Getting started</a> · <a href="#embedding-yaply">Embedding</a> · <a href="#testing">Testing</a></p>
</div>

---

Yaply makes it easy for websites to host their own discussions with a fast, clean and embeddable comment experience. This repository is the public-facing website and publisher control centre: it introduces Yaply, manages accounts and websites, and distributes the JavaScript embed loader.

The actual comment interface and shared API live in the companion [`disqus-alternative`](https://github.com/Shikiiii/disqus-alternative) repository. Both applications are needed for a complete local platform.

> **Project status:** In active development. Screens and integrations are evolving; verify the full platform in staging before a public release.

## Features

| Area | Capabilities |
| --- | --- |
| Public website | Landing page, feature overview, pricing, help and onboarding |
| Publisher dashboard | Website creation, configuration and integration guidance |
| Moderation | Comment review, reports, bulk actions, user bans and warnings |
| Analytics | Engagement and moderation metrics, charts and activity views |
| Appearance | Theme previews, website rules and site settings |
| Accounts | Login, registration, profile settings, notifications and administration |
| Embed distribution | JavaScript loader, iframe construction, theme messaging and comment links |

## Architecture

```mermaid
flowchart LR
    U[Publisher / account owner] --> W[Website and dashboard]
    W --> A[Shared Yaply API]
    P[Publisher page] --> S[public/embed/s.js]
    S --> F[Embedded comment frontend]
    F --> A
    A --> D[(PostgreSQL)]
```

### Repository layout

```text
.
├── app/                        # Next.js App Router pages
│   ├── dashboard/              # Website management
│   ├── auth/                   # Authentication flows
│   ├── settings/               # Account settings
│   ├── user/                   # User profiles
│   ├── notifications/          # Notifications
│   └── admin/                  # Administration
├── components/
│   ├── dashboard/              # Analytics, moderation and site controls
│   └── ui/                     # Shared UI primitives
├── hooks/                      # Reusable React hooks
├── lib/                        # Utilities and localization
├── public/
│   ├── embed/s.js              # Publisher-facing embed loader
│   └── preview/                # Preview assets
├── tests/                      # Unit and DOM integration tests
├── tools/                      # Local tooling
├── .github/workflows/           # Continuous integration
└── TESTING.md                  # Testing guide
```

### Technology stack

| Layer | Technologies |
| --- | --- |
| Application | Next.js 15 (App Router), React 19, TypeScript |
| UI | Tailwind CSS 3, Radix UI, Lucide, Framer Motion |
| Forms and data display | React Hook Form, Zod, Recharts |
| Localization | Application translation dictionaries and language provider |
| Quality | Node.js test runner, JSDOM, GitHub Actions |

## Getting started

**Prerequisites:** Node.js 22, npm and the companion Yaply backend. Start the API and embedded comment frontend using their repository's README before testing end-to-end flows.

From this repository's root:

```bash
npm ci --legacy-peer-deps
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

### Environment variables

See [`.env.example`](.env.example) for the supplied configuration.

| Variable | Local example | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_BACKEND_URL` | `http://localhost:4000` | Shared API origin |
| `NEXT_PUBLIC_LANDING_PAGE_URL` | `http://localhost:3001` | Website origin |
| `NEXT_PUBLIC_NODE_ENV` | `dev` | Application environment flag |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Your public site key | Authentication verification widget |

Keep private credentials in the backend. Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser.

| Service | Default local URL |
| --- | --- |
| Website and dashboard | `http://localhost:3001` |
| Comment frontend | `http://localhost:3000` |
| Shared API | `http://localhost:4000` |

## Embedding Yaply

Register a website in the publisher dashboard, then use its website ID in the embed loader. The following example matches the checked-in production loader API:

```html
<div id="yaply-comments" style="min-height: 600px"></div>
<script src="https://yaply.net/embed/s.js"></script>
<script>
  const discussion = Yaply.create("yaply-comments");
  discussion.init({
    website_id: "YOUR_WEBSITE_ID",
    url: window.location.href,
    theme: "white"
  });
</script>
```

The loader verifies the discussion section, constructs the comment iframe and handles supported cross-window messages. Use a stable page URL (and optional `unique_identicator` for distinct discussions on the same URL). The current script targets production Yaply API and embed origins directly; a fully local publisher test requires a locally configured copy of the loader with matching trusted origins.

Authentication opens on Yaply's own domain. The loader permits authentication tabs to escape the iframe sandbox and validates message origins and window identity; session tokens are not passed through the publisher page.

## Testing

```bash
npm test                    # Unit and regression tests
npm run test:coverage       # Native Node coverage report
npm run test:integration    # JSDOM integration tests
npx tsc --noEmit            # Type checking
```

Tests exercise embed origin/source validation, theme and link sharing, localization, anti-framing headers and iframe construction. GitHub Actions runs the test suites, type checks and production build. Real browser authentication and cross-origin publisher checks are still required before release.

See [TESTING.md](TESTING.md) for the full guide.

## Deployment

```bash
npm run build
npm start
```

The start script listens on port 3001. Configure the production API and website URLs, HTTPS and public Turnstile key before building. Deploy compatible versions of the API, comment frontend and website together. Purge any CDN cache for `public/embed/s.js` when updating the loader.

## Screenshots

<!-- Optional: uncomment after adding real screenshots.
![Yaply landing page](docs/screenshots/landing.png)
![Publisher dashboard](docs/screenshots/dashboard.png)
![Moderation tools](docs/screenshots/moderation.png)
![Analytics dashboard](docs/screenshots/analytics.png)
-->

Screenshots will be added as the interface evolves.

## Contributing

Keep changes focused, use the existing component patterns, add tests for new behaviour and coordinate changes to API contracts and embed authentication with the companion repository. See [TESTING.md](TESTING.md) for test conventions.

---

<div align="center"><sub>Yaply · Built for better conversations.</sub></div>
