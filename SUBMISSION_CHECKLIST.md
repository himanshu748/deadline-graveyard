# Submission checklist

## Final public status

Checked December 4, 2026: Deadline Graveyard is publicly submitted to Kiroween 2026 in Costume Contest. The [Devpost entry](https://devpost.com/software/deadline-graveyard-jraxov), [public repository](https://github.com/himanshu748/deadline-graveyard), [Vercel demo](https://deadline-graveyard.vercel.app/), [GitHub Pages mirror](https://himanshu748.github.io/deadline-graveyard/), [0:50 YouTube demo](https://youtu.be/vlgeK36kLIw), and [Kiroween build article](https://dev.to/himanshu_748/when-a-deadline-becomes-a-ghost-building-deadline-graveyard-with-kiro-5g0m) are public. The repository is public, MIT-licensed, and keeps `.kiro` at its root.

Remaining honesty limits are automatic Kiro hook dispatch, substantive custom-agent and IDE Correctness runs, real calendar import and OS reminder checks, optional live LLM providers, student-bonus details, and Social Blitz evidence. The preparation checklist below is historical; those unchecked depth items are not missing basic submission requirements.

## Historical preparation record

The sections below preserve the pre-submission checklist. Where they conflict with the final public status above, the final status is current. Rules rechecked on 17 November 2026 against [Kiroween official rules](https://kiroween.devpost.com/rules). Deadline: **4 December 2026, 14:00 PST / 5 December, 03:30 IST**. Recheck the rules before final submission.

## Local product and materials

- [x] Approved Deadline Graveyard concept; Costume Contest category.
- [x] New local repository, MIT LICENSE, tracked root `.kiro`, dependency/font/asset disclosure in README.
- [x] Deadline states, timezone/DST handling, scene and text list, keyboard controls, reduced motion and sound off by default.
- [x] Labelled three-record demo, skippable first visit, Séance, calendar export, backup/restore and manual capture fallback.
- [x] Production offline reload and writes verified without notification permission or an LLM.
- [x] 470 unit/property tests, lint, typecheck/build and 23 Chromium browser tests pass.
- [x] Dated desktop/mobile review, 50-item measurement and honest Lighthouse/axe results committed.
- [x] README, KIRO_USAGE, DEVPOST_STORY, VIDEO_SHOTLIST, BLOG_DRAFT and SOCIAL_POST prepared.
- [ ] Author reviews final story, title, technology list and personal claims. Actual Devpost field limits have not been inspected in a logged-in submission form.
- [x] Public working demo is available as the [0:50 YouTube walkthrough](https://youtu.be/vlgeK36kLIw), and the Devpost page embeds it.

## Kiro evidence still needed

- [x] EARS specs/designs/tasks, five steering files, five hook definitions, two validated custom-agent definitions and MCP configuration are present.
- [x] Hook scripts exercised directly; fast-check properties and deliberate mutation checks documented.
- [ ] In a fresh Kiro session rooted in this repo, verify automatic hook execution over ACP; retain hook-smoke logs and a real failed-commit block.
- [ ] Run Kiro's design-review and spec-keeper custom agents, using the configured MCP tools; retain their actual reports. Codex's manual review does not complete this item.
- [ ] Run Kiro IDE Correctness/property extraction and compare its output with the hand-authored P1–P6 tests.
- [x] Powers disclosure: none installed. No claim of unused tooling.
- [x] Codex continuation and its Context7 lookup explicitly distinguished from Kiro execution.

## Author-controlled release gates

- [x] Public GitHub repository is live at [himanshu748/deadline-graveyard](https://github.com/himanshu748/deadline-graveyard).
- [x] Public source, assets and setup are on `main`; GitHub reports the MIT license and `.kiro` is visible at the repository root.
- [x] Vercel deployment is live at [deadline-graveyard.vercel.app](https://deadline-graveyard.vercel.app/), with the [GitHub Pages mirror](https://himanshu748.github.io/deadline-graveyard/) retained as the static fallback.
- [x] Public deployed URLs returned HTTP 200 with reachable assets in the December 4, 2026 signed-out check. Earlier browser evidence covers the manual/offline journey; real calendar import, OS reminders and live optional LLM providers remain unchecked below.
- [ ] Real calendar import and real OS reminder permission/display tested. Live optional LLM providers remain unverified; None is the judge-safe default.
- [x] Public YouTube video and working app/repository links are present on the live Devpost page and were checked while signed out.
- [ ] Age/residency, ownership, team eligibility and distinctness from any other entries confirmed by the author.
- [x] Final Devpost submission is public at [devpost.com/software/deadline-graveyard-jraxov](https://devpost.com/software/deadline-graveyard-jraxov).

## Category and bonuses

| Target | Status and next step |
|---|---|
| Costume Contest | Selected. Scene encodes real states; complete the remaining design evidence and demo. |
| Best Student — Costume Contest | Intended, not established. Each team member must supply LinkedIn, student email, year, degree and school privately in the required form; no personal details invented or committed. |
| Best Demo | Targeted with a 2:45 shotlist. Eligibility depends on overall top-10% placement; no ranking or award claim. |
| Bonus Blog | [Published on DEV](https://dev.to/himanshu_748/when-a-deadline-becomes-a-ghost-building-deadline-graveyard-with-kiro-5g0m) and linked from the public entry. |
| Social Blitz | Draft begins with the required hashtag. Author must write their own favourite Kiro feature and development experience, then authorize publication and supply its URL. |
| Ghost of Kiroween Past | Not targeted: prior conversation clarified the 2025 registration was not Kiroween. Revisit only if the author corrects this. |
| Startup Project | Not claimed; founder/startup eligibility has not been supplied. |
| Kiro Crew App | Not targeted; no Crew app was built. Adding a separate application would expand the agreed scope. |
| Kiro credits | Author reported credits received. Later CLI quota interruption is recorded separately; no purchase authorized. |

Cloud sync remains an unimplemented stretch goal requiring separate authorization. Current release scope uses local storage and backups. No bonus that needs publication is claimed as completed by an unpublished draft.
