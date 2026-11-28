# Website testing

Use Node.js 22 and the npm lockfile. Run:

```sh
npm ci --legacy-peer-deps
npm test
npm run test:coverage
npm run test:integration
```

The built-in Node runner executes the actual embed script in an isolated VM, exercises localization and anti-framing headers, and uses the existing JSDOM dependency to test iframe creation, sandbox permissions and the section verification request. Network requests are stubbed. CI runs all tests, TypeScript checks and the Next.js build for pushes and pull requests.

Native coverage describes loaded/transpiled files, not the whole website; VM-executed embed code may not appear in the report. No coverage threshold is imposed yet. Full browser E2E testing with a staging third-party publisher, real authentication popup and dashboard remains a separate release check. Do not use production account credentials in tests.
