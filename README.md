<div align="center">
  <a href="https://yaply.net"><img src="docs/assets/yaply-wordmark.svg" alt="Yaply — The publisher experience" width="860" /></a>
  <h3>everything you need to bring conversations to your website.</h3>
  <p>
  <a href="https://github.com/Shikiiii/yaply-website/actions/workflows/ci.yml"><img alt="CI and tests" src="https://img.shields.io/github/actions/workflow/status/Shikiiii/yaply-website/ci.yml?branch=main&style=flat-square&logo=githubactions&logoColor=white&label=CI%20%2F%20tests" /></a>
  <a href="https://github.com/Shikiiii/yaply-website/commits/main/"><img alt="Last update" src="https://img.shields.io/github/last-commit/Shikiiii/yaply-website/main?style=flat-square&color=8b5cf6&label=last%20update" /></a>
  <a href="https://github.com/Shikiiii/yaply-website/issues"><img alt="Open issues" src="https://img.shields.io/github/issues/Shikiiii/yaply-website?style=flat-square&color=64748b" /></a>
  <a href="https://github.com/Shikiiii/yaply-website/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/Shikiiii/yaply-website?style=flat-square&color=eab308" /></a>
  <a href="https://github.com/Shikiiii/yaply-website/graphs/contributors"><img alt="Contributors" src="https://img.shields.io/github/contributors/Shikiiii/yaply-website?style=flat-square&color=64748b" /></a>
  </p>
  <p>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-087ea4?style=flat-square&logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178c6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind%20CSS-0891b2?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-43853d?style=flat-square&logo=nodedotjs&logoColor=white" />
  </p>
  <p><a href="https://yaply.net"><strong>Visit Yaply</strong></a> &nbsp;·&nbsp; <a href="#features">Features</a> &nbsp;·&nbsp; <a href="#getting-started">Quick start</a> &nbsp;·&nbsp; <a href="#development">Development</a></p>
</div>

---

## about :::

Yaply makes it easy for websites to host their own discussions with a fast, clean and embeddable comment experience. This repository is the public-facing website and publisher control centre: it introduces Yaply, manages accounts and websites, and distributes the JavaScript embed loader.

The actual comment interface and shared API live in the companion [`disqus-alternative`](https://github.com/Shikiiii/disqus-alternative) repository. Both applications are needed for a complete local platform.

> **In active development.** We're actively working on Yaply to make it even better for you. ❤️

## features :::

| | |
| :--- | :--- |
| **Publisher dashboard** — create and manage websites | **Moderation** — review reports, bans and warnings |
| **Analytics** — explore engagement and activity | **Appearance** — customize themes and site rules |
| **Accounts** — profiles, notifications and settings | **Embeds** — distribute the lightweight JavaScript loader |

<!-- Add product screenshots here when ready.
![Yaply landing page](docs/screenshots/landing.png)
![Publisher dashboard](docs/screenshots/dashboard.png)
![Moderation tools](docs/screenshots/moderation.png)
![Analytics dashboard](docs/screenshots/analytics.png)
-->

## getting started :::

**Prerequisites:** Node.js 22, npm and the companion Yaply backend. Start the API and embedded comment frontend using their repository's README before testing end-to-end flows.

From this repository's root:

```bash
npm ci --legacy-peer-deps
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

<details>
<summary><strong>Environment & integration configuration</strong></summary>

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

</details>

## embedding yaply :::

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

## development :::

This repository provides the public website, dashboard and embed loader. The companion [comment platform](https://github.com/Shikiiii/disqus-alternative) provides the embedded interface and API.

<details>
<summary><strong>Repository structure & technology stack</strong></summary>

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

### technology stack :::

| Layer | Technologies |
| --- | --- |
| Application | Next.js 15 (App Router), React 19, TypeScript |
| UI | Tailwind CSS 3, Radix UI, Lucide, Framer Motion |
| Forms and data display | React Hook Form, Zod, Recharts |
| Localization | Application translation dictionaries and language provider |
| Quality | Node.js test runner, JSDOM, GitHub Actions |

</details>

### testing :::

```bash
npm test                    # Unit and regression tests
npm run test:coverage       # Native Node coverage report
npm run test:integration    # JSDOM integration tests
npx tsc --noEmit            # Type checking
```

Tests exercise embed origin/source validation, theme and link sharing, localization, anti-framing headers and iframe construction. GitHub Actions runs the test suites, type checks and production build. Real browser authentication and cross-origin publisher checks are still required before release.

See [TESTING.md](TESTING.md) for the full guide.

<details>
<summary><strong>Deployment</strong></summary>

```bash
npm run build
npm start
```

The start script listens on port 3001. Configure the production API and website URLs, HTTPS and public Turnstile key before building. Deploy compatible versions of the API, comment frontend and website together. Purge any CDN cache for `public/embed/s.js` when updating the loader.

</details>

## contributing ❤️ :::

Keep changes focused, use the existing component patterns, add tests for new behaviour and coordinate changes to API contracts and embed authentication with the companion repository. See [TESTING.md](TESTING.md) for test conventions.

---

<div align="center"><sub>Made for better conversations. &nbsp;·&nbsp; <a href="https://yaply.net">yaply.net</a></sub></div>

<div align="center"><sub>created by <a href="https://github.com/Shikiiii">ceco</a> & <a href="https://github.com/artixi-a">marko</a> with ❤️💕
