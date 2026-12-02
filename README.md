# Deadline Graveyard

A project tracker where candles and lanterns encode deadline state.
[Open Deadline Graveyard](https://deadline-graveyard.vercel.app/).
[Judge proof and limits](PROOF.md).

A deadline and project tracker where a moonlit graveyard is the interface. Built for the Kiroween 2026 hackathon (Costume Contest category).

## What it is

Every element in the scene encodes real state:

- An active deadline is a candle that burns down in real time. Its flame flickers faster in the last 24 hours.
- A missed deadline becomes a tombstone with an epitaph you write about what you learned.
- A submitted deadline becomes a lit lantern.
- A project with no activity for 7 days becomes a ghost that drifts toward you until you revive it or bury it.
- The Séance is a weekly review: three questions whose answers become next week's plan.

Times are shown in your timezone. Data stays in your browser (IndexedDB), so it works offline and without an account.

### First visit and demo data

On the first visit to an empty graveyard the app adds 3 demo deadlines and plays a tour of at most 5 captioned steps, about 50 seconds if you just watch. All 3 are labelled Demo in the scene, the list view, the detail panel and the `.ics` export, and their titles start with "Demo:". One is a ghost the tour invites you to revive and then submit (a lantern), one is due within a few hours, and one is a missed tombstone with a demo epitaph. **Skip intro** or Escape ends it at any time; with reduced motion every step waits for **Next**. At the end you choose **Keep the demo** or **Clear demo**. **Export and settings > Demo and first visit** has **Clear demo** (deletes only items marked Demo) and **Replay the intro** (asks first if you already have deadlines).

## Who it is for

Students and builders who track many overlapping deadlines (hackathons, coursework, internship and grant applications) and lose track of which ones are close and which projects they quietly dropped.

## Working app URL

**[Open Deadline Graveyard](https://deadline-graveyard.vercel.app/)** · [GitHub Pages mirror](https://himanshu748.github.io/deadline-graveyard/) · [Watch the 0:50 walkthrough](https://youtu.be/vlgeK36kLIw) · [Judge instructions](docs/DEVPOST.md) · [Submitted Kiroween entry](https://devpost.com/software/deadline-graveyard-jraxov)

Both builds support the tour, deadline lifecycle, Séance, calendar export and offline reload. The Vercel build also serves `/api/fetch-meta`, so **Fill in from the link** works there. On the GitHub Pages mirror, use paste or manual entry for event details.

[Kiroween build article](https://dev.to/himanshu_748/when-a-deadline-becomes-a-ghost-building-deadline-graveyard-with-kiro-5g0m)

**Quick judge run:** Skip the intro, switch to **List only**, and open **Details** for **Demo: Weekend game jam submission**. Revive the ghost, export that one deadline, then mark it submitted. Look for **Submitted: lit lanterns** in the list, or switch back to the scene to see the lantern. [Expected results and the full demo route](docs/DEVPOST.md#try-the-browser-demo).

### Live screenshot gallery

Both captures use the labeled demo deadlines from the [public Pages build](https://himanshu748.github.io/deadline-graveyard/) in fresh browser sessions without an account. The [deployment run](https://github.com/himanshu748/deadline-graveyard/actions/runs/46170366312) identifies the source commit.

![Desktop Deadline Graveyard with the title, scene controls, and labeled demo deadlines in the moonlit graveyard](docs/live-gallery/desktop.jpg)

[Open the phone screenshot](docs/live-gallery/mobile.jpg) to see the list-only view after reviving the demo ghost and marking it submitted. The game jam deadline appears under **Submitted: lit lanterns**.

## How to run

Requirements: Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev        # dev server at http://localhost:5173
npm run build      # typecheck, then production build into dist/
npm run preview    # serve dist/ at http://localhost:4173
```

## How to test

```sh
npm run typecheck  # TypeScript, no emit
npm run lint       # ESLint
npm test           # Vitest unit and fast-check property-based tests
npx playwright install chromium   # once, before the first e2e run
npm run test:e2e -- --workers=2  # production-build browser tests with axe
npm run build && npm run audit:a11y  # writes reports/summary.md
```

## Getting deadlines in and out

All of these are in the add form or behind the **Export and settings** button. Nothing needs an account or a key.

### Add from a link

Paste an event URL in the add form and press **Fill in from the link**. The app asks `/api/fetch-meta`, which reads the page title and any dates the page exposes (Open Graph, schema.org JSON-LD `Event`, event meta tags, `<time>` elements) and returns only those fields. You check and edit everything before you save.

- **Public GitHub Pages demo:** adding a deadline with pasted event text or manual entry works in the browser. Automatic URL metadata needs the separate `/api/fetch-meta` endpoint. Run `npm run dev` to exercise that endpoint locally. The Vercel function is in the repository and has a local build check.
- Safety limits, for the first URL and every redirect: http or https on ports 80, 443, 8080 or 8443, no user name or password in the URL, the host must resolve only to public addresses (private, loopback, link-local, cloud metadata `169.254.169.254`, CGNAT, multicast and IPv6 unique-local are refused), the connection is pinned to the checked addresses, 5 seconds in total, at most 3 redirects, at most 1 MB read, HTML only.
- If the page cannot be read or has no date, the link is kept and you can **paste page text** (the app finds dates in it with rules, offline) or type the date yourself. The zone defaults to yours.
- Try it: `curl 'http://localhost:5173/api/fetch-meta?url=https://example.com'` while `npm run dev` runs returns `{"source":"https://example.com/","title":"Example Domain"}`.

### Calendar export (.ics)

From an unresolved deadline’s **Details**, choose **Export this deadline (.ics)** to download only that event. The bulk export remains in Tools.

**Export to calendar (.ics)** downloads one event per unresolved deadline. Timed deadlines are written in UTC, so any calendar app shows the right moment in your zone; date-only deadlines become all-day events. Demo items are marked `[Demo]`. The file has no `VTIMEZONE` blocks; the deadline's own zone is kept in a custom `X-DG-TZID` line that other apps ignore. A 29 November 2026 check imported the public demo’s download into an empty local khal 0.14.1 calendar set to Asia/Kolkata. The two unresolved deadlines appeared at the times shown in the app, and the submitted game jam was excluded. Importing the same file twice kept exactly two events.

### Add deadlines from a calendar

In **Export and settings → Calendar import**, choose **Preview calendar file (.ics)**, review the supported events and skipped count, then choose **Add calendar deadlines**. Files stay in the browser. Import adds missing deadlines by calendar event ID; importing again never replaces dates, titles, or statuses already saved.

This is an add-only import, not calendar sync. It supports one-off UTC and all-day events in files up to 1 MB, using the browser zone for external all-day dates. Recurring, cancelled, floating-time, and events with a `TZID` are skipped instead of guessing their schedules. Only titles and dates are imported, not calendar descriptions, reminders, or attachments. Use JSON backup for a full Graveyard restore.

### Backup and restore

**Download backup** saves every deadline and setting as JSON. **Restore backup** asks before replacing anything and, if the file is not a valid backup, says which field failed and changes nothing. AI keys are never in the backup.

### Reminders (browser notifications)

Off by default. Turning on **Browser reminders** is the only thing that asks for notification permission. You then get one notification when a candle enters its last 24 hours and one an hour before it burns out.

Limits, stated plainly:

- Reminders only fire while the app is open in a tab. There is no push server, so a closed tab cannot remind you.
- Browsers slow timers in background tabs, so a reminder can arrive a minute or more late.
- If you open the app for the first time inside a deadline's last hour, you get only the 1 hour reminder for it, not both.
- If notifications are blocked or unsupported, the app says so and the candles still show what is due.

The production service worker (`public/sw.js`) caches the built HTML, JavaScript, CSS, favicon and self-hosted fonts after the first online visit. The app can then reload at `/` offline and read or write deadlines in IndexedDB. Development mode does not cache the app. No API responses, external pages or user data enter this cache; there is no push subscription. Updates wait until old tabs close. Browser storage eviction or clearing site data removes the offline copy and deadlines, so download backups regularly.

### Optional AI helper

The default provider is **None**: rule-based, offline, no key. Everything in the app works with it. In **Export and settings > Optional AI helper** you can pick one of these free options instead. It is only used when you press **Ask ...** next to text you pasted in the add form, and its answer is filled in as a suggestion for you to check.

| Provider | What you need | Default model | Notes |
|---|---|---|---|
| Google Gemini | A free API key from [Google AI Studio](https://aistudio.google.com/apikey) | `gemini-3.5-flash-lite` | Free of charge on the free tier. Google's pricing page says free-tier content is used to improve its products. |
| Groq | A free API key from [console.groq.com](https://console.groq.com/keys) | `openai/gpt-oss-20b` | Listed in Groq's Free Plan rate limits (30 requests per minute, 1,000 per day). |
| Ollama | [Ollama](https://ollama.com) running on your computer and `ollama pull llama3.2` | `llama3.2` | Ollama accepts browser requests from `127.0.0.1` by default. For the hosted app, start it with `OLLAMA_ORIGINS=https://<app-domain> ollama serve`. |

Keys are stored only in this browser (`localStorage`) and sent only to that provider. If a call fails or returns something that does not parse, the app falls back to the rule-based result and tells you. The provider calls were tested with a fake `fetch` only; no real key was used while building.

## How we used Kiro

Kiro CLI 3.2.1 produced the initial plan, scaffold, specs and workspace configuration over ACP in T3 Code. The [deadline engine requirements](.kiro/specs/deadline-engine/requirements.md) and [domain steering](.kiro/steering/deadline-domain.md) connect that work to the deadline state machine, local day boundaries and DST behavior. [Property checks](src/domain/status.property.test.ts) exercise the due-soon boundary and terminal states.

Kiro CLI validated and listed both custom-agent definitions. The hook scripts were tested independently, including a commit-guard check in temporary repositories. [The Kiro evidence log](KIRO_USAGE.md) records the CLI evidence and remaining native IDE and automatic hook checks.

The evidence log also records the [spec-driven versus vibe-coding comparison](KIRO_USAGE.md#spec-driven-vs-vibe-coding) and [MCP checks](KIRO_USAGE.md#mcp). The MCP handshakes were standalone checks, not Kiro-agent tool calls.

### Kiro hook scripts

The hooks in `.kiro/hooks/` call Node scripts in `scripts/hooks/` that also run on their own. Their pure logic is unit-tested by `npm test` (`tests/hooks/`).

```sh
# commit guard: exit 2 blocks, exit 0 allows (add --static-only to skip typecheck/lint/test)
echo '{"hook_event_name":"PreToolUse","tool_name":"execute_bash","tool_input":{"command":"git commit -m x"}}' \
  | node scripts/hooks/commit-guard.mjs; echo $?

# tests on save: runs vitest related for one file
node scripts/hooks/tests-on-save.mjs src/ui/App.tsx

# audit after build: prints a notice until scripts/audit.mjs exists
echo '{"tool_name":"execute_bash","tool_input":{"command":"npm run build"}}' \
  | node scripts/hooks/a11y-lighthouse-on-build.mjs
```

## Pre-existing work

The project scaffold (package.json, tsconfig, Vite, Vitest, ESLint and Playwright configs, index.html) was written by hand for this project. No starter template or project generator was used.

Third-party libraries used, as listed in `package.json`:

### Runtime dependencies

| Package | Version | License | Purpose |
|---|---|---|---|
| [preact](https://preactjs.com) | 11.2.0 | MIT | UI components |
| [gsap](https://gsap.com) | 3.15.1 | GSAP Standard "no charge" license ([terms](https://gsap.com/standard-license)), not an OSI license | Scene animation |
| [temporal-polyfill](https://github.com/fullcalendar/temporal-polyfill) | 1.0.8 | MIT | Timezone and DST-aware date handling (Temporal API) |
| [idb](https://github.com/jakearchibald/idb) | 8.0.4 | ISC | Promise wrapper for IndexedDB |

### Development dependencies

| Package | Version | License | Purpose |
|---|---|---|---|
| [vite](https://vite.dev) | 8.3.8 | MIT | Dev server and bundler |
| [@preact/preset-vite](https://github.com/preactjs/preset-vite) | 2.10.6 | MIT | Preact support for Vite |
| [@babel/core](https://babeljs.io) | 7.29.13 | MIT | Required peer of @preact/preset-vite |
| [typescript](https://www.typescriptlang.org) | 6.0.3 | Apache-2.0 | Type checking |
| [@types/node](https://github.com/DefinitelyTyped/DefinitelyTyped) | 22.20.5 | MIT | Node.js types for config and scripts |
| [vitest](https://vitest.dev) | 5.1.0 | MIT | Unit test runner |
| [happy-dom](https://github.com/capricorn86/happy-dom) | 21.0.4 | MIT | DOM environment for UI unit tests |
| [fast-check](https://fast-check.dev) | 4.10.2 | MIT | Property-based testing |
| [fake-indexeddb](https://github.com/dumbmatter/fakeIndexedDB) | 6.2.8 | Apache-2.0 | In-memory IndexedDB for storage tests in Node |
| [@playwright/test](https://playwright.dev) | 1.65.1 | Apache-2.0 | End-to-end tests |
| [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm) | 4.14.0 | MPL-2.0 | Accessibility checks in e2e tests |
| [chrome-launcher](https://github.com/GoogleChrome/chrome-launcher) | 1.2.3 | Apache-2.0 | Starts isolated Chrome for Lighthouse |
| [lighthouse](https://github.com/GoogleChrome/lighthouse) | 12.8.2 | Apache-2.0 | Performance and accessibility audits |
| [eslint](https://eslint.org) | 10.15.0 | MIT | Linting |
| [@eslint/js](https://eslint.org) | 10.0.1 | MIT | ESLint recommended rules |
| [typescript-eslint](https://typescript-eslint.io) | 8.72.2 | MIT | TypeScript rules for ESLint |
| [globals](https://github.com/sindresorhus/globals) | 17.14.0 | MIT | Browser and Node global definitions for ESLint |

GSAP license, checked on 15 Nov 2026 at [gsap.com/standard-license](https://gsap.com/standard-license) (effective 30 Apr 2025): use on any website or web application is a "Permitted Use" at no charge, including commercial use. The only prohibited use is building a visual no-code animation tool that competes with Webflow, which this app is not. GSAP's own notices are left in place. This is not an OSI license, so it is listed here separately from the MIT code of this repo.

### Fonts

Self-hosted from `public/fonts/` (Latin subset, WOFF2). The license texts are next to the files.

| Font | Designer | License | Files | Source |
|---|---|---|---|---|
| IM Fell English (regular) | Igino Marini | SIL Open Font License 1.1 ([OFL-IMFellEnglish.txt](public/fonts/OFL-IMFellEnglish.txt), from [google/fonts](https://github.com/google/fonts/tree/main/ofl/imfellenglish)) | `im-fell-english-latin-400-normal.woff2` | WOFF2 from [@fontsource/im-fell-english 5.3.0](https://www.npmjs.com/package/@fontsource/im-fell-english) via jsDelivr |
| Atkinson Hyperlegible Next (400, 700) | Braille Institute of America | SIL Open Font License 1.1 ([OFL-AtkinsonHyperlegibleNext.txt](public/fonts/OFL-AtkinsonHyperlegibleNext.txt), from [google/fonts](https://github.com/google/fonts/tree/main/ofl/atkinsonhyperlegiblenext)) | `atkinson-hyperlegible-next-latin-{400,700}-normal.woff2` | WOFF2 from [@fontsource/atkinson-hyperlegible-next 5.3.0](https://www.npmjs.com/package/@fontsource/atkinson-hyperlegible-next) via jsDelivr |

The Fontsource packages are not dependencies; only the three font files were copied in.

### Sounds and artwork

- Sounds: none recorded. Wind and the lantern chime are synthesised at runtime with the Web Audio API (`src/scene/sound.ts`), so there are no audio files to license.
- Artwork: every scene shape (sky, moon, hills, fence, fog, candles, tombstones, lanterns, ghosts) is hand-written SVG in `src/scene/`. No icon set, illustration or image file is used.

### Development tools configured or used (not app dependencies)

| Tool | Version | License | Purpose |
|---|---|---|---|
| [Playwright MCP](https://github.com/microsoft/playwright-mcp) (`@playwright/mcp`) | 0.0.85, run with npx | Apache-2.0 | Browser automation for the design-review agent |
| [Context7](https://context7.com) remote MCP server | hosted service | Server package MIT; service used on its free keyless access | Library docs lookup for confirming APIs |
| [Vercel CLI](https://vercel.com/docs/cli) (`vercel`) | 65.16.0, run with `npx vercel@latest build` in a temp copy | Apache-2.0 | Local build check of `api/fetch-meta.ts` without logging in or deploying (steps in `.kiro/specs/capture-and-export/design.md`). Not a dependency. |

No library was added for add-from-URL, `.ics`, notifications or the AI helper: HTML extraction, the address checks, the iCalendar writer and parser, and the provider calls are written for this repo with Node built-ins (`node:dns`, `node:http`, `node:https`) and browser APIs (`fetch`, `Notification`, service workers).

## Try one complete journey

Choose **Skip intro** to explore the three labelled demo records. Revive the ghost, then mark it submitted: the scene changes to a lantern. Open the missed scholarship deadline and write an epitaph. Use **Hold a séance** to choose what needs attention, reflect on missed work and choose next week's priorities; apply a suggested action only after reviewing its confirmation. Switch to **List only** to do the same work without the scene.

For your own data, choose **Clear demo**, then **Add deadline**, enter a name and local date/time, and select **Light the candle**. Reload: the deadline should still appear. After one online visit to the production preview, turn networking off and reload again; you can still add and edit deadlines. URL fetching and remote AI need networking. Export a JSON backup before clearing browser storage.

## Architecture and boundaries

One Preact application derives the scene and accessible list from the same pure deadline engine. UTC instants plus IANA zones handle deadlines; IndexedDB stores records and settings. The production service worker stores only the app shell. `/api/fetch-meta` is a read-only page-metadata fetcher with address and resource limits. The default Séance is deterministic and has no LLM dependency; optional providers share one adapter.

There is no account, telemetry or cloud synchronization. Browser storage is not encrypted by this app. Optional provider keys stay in localStorage and are excluded from backups. Link capture sends the entered URL to the fetch endpoint; enabling a provider sends the relevant prompt to that provider. See the settings dialog and [capture design](.kiro/specs/capture-and-export/design.md) before enabling these options.

## Project status

Implemented locally: deadline states and DST handling, SVG scene, keyboard/list controls, first-visit tour, IndexedDB persistence and offline reload, URL capture with manual fallback, calendar export, backup/restore, opt-in reminders, and Séance planning. No runtime AI is required. `npm run lint`, production build, 470 unit/property tests and 23 Chromium browser tests passed on 17 November 2026. The UI was inspected at 1280×800 and 390×844; automated checks do not establish complete WCAG conformance.

See [audit results](reports/summary.md), [design review](docs/design-reviews/2026-11-17.md), [Kiro usage and remaining execution checks](KIRO_USAGE.md) and [submission checklist](SUBMISSION_CHECKLIST.md). The [submitted Devpost entry](https://devpost.com/software/deadline-graveyard-jraxov) links the published demo and video. The [story source](DEVPOST_STORY.md), [video shotlist](VIDEO_SHOTLIST.md), [blog draft](BLOG_DRAFT.md) and [social draft](SOCIAL_POST.md) remain available in this repository.

Not verified yet, and needing a person or a deploy:

- `api/fetch-meta.ts` on Vercel's servers. It is deployed at `https://deadline-graveyard.vercel.app/api/fetch-meta`; on 29 November 2026 it returned the title for `https://example.com` and `403 blocked-address` for `http://169.254.169.254/`. GitHub Pages serves a static mirror without it. Vercel warns that `"engines": { "node": ">=22.12.0" }` makes it use Node.js 26.x.
- Importing the `.ics` file into Google Calendar, Apple Calendar or Outlook.
- A real OS notification after granting permission.
- A live call to Gemini, Groq or Ollama with a real key or a running Ollama.

## License

[MIT](LICENSE)
