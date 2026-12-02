# Deadline Graveyard judge guide

**Kiroween 2026 category:** Costume Contest. [Official rules](https://kiroween.devpost.com/rules) · [Public YouTube demo](https://youtu.be/vlgeK36kLIw) (0:50) · [Kiroween build article](https://dev.to/himanshu_748/when-a-deadline-becomes-a-ghost-building-deadline-graveyard-with-kiro-5g0m) · [Project story](../DEVPOST_STORY.md).

Deadline Graveyard turns a deadline tracker into a navigable moonlit scene. Active work burns as a candle, missed work becomes a tombstone, an inactive project becomes a ghost and a submitted deadline lights a lantern. A matching list supports the same actions by keyboard.

## Try the browser demo

1. Open the [Pages demo](https://himanshu748.github.io/deadline-graveyard/) without signing in. In a fresh browser session, choose **Skip intro**, then **List only** to find **Demo: Weekend game jam submission**.
2. Open its **Details** and choose **Revive**. Before marking it submitted, use **Export this deadline (.ics)** to download one calendar entry. The other seeded deadlines are not included.
3. Mark it submitted. Look for **Submitted: lit lanterns** or switch back to the scene for the lantern. **Export this deadline (.ics)** is no longer offered for this submitted item.
4. For the weekly review, choose **Hold a séance** and answer its three questions. You can also open **Demo: Scholarship essay**, the missed deadline, to edit its epitaph. **Export and settings** offers a calendar for unresolved deadlines and a separate JSON backup. After the initial online visit, deadlines and the cached shell remain usable on an offline reload.

The static Pages build supports manual entry and pasted event details. Automatic link metadata uses the separate `/api/fetch-meta` function. The default planning path needs no API key.

## How Kiro was used

Kiro CLI 3.2.1 with its V3 harness, driven over ACP by T3 Code, produced the plan, scaffold and committed Kiro configuration. The [deadline engine requirements](../.kiro/specs/deadline-engine/requirements.md), [graveyard scene design](../.kiro/specs/graveyard-scene/design.md) and [accessibility specs](../.kiro/specs/accessible-list-view/) document the work before implementation. [Domain steering](../.kiro/steering/deadline-domain.md) records the day-boundary and DST rules.

Kiro CLI validated and listed both custom agent definitions. The project tested [commit guard](../.kiro/hooks/commit-guard.json) behavior against temporary repositories, and manually exercised the hook scripts. Automatic hook firing in the ACP session and execution of the two custom-agent reviews remain unverified. The dated design review was produced during Codex continuation. [Kiro usage evidence](../KIRO_USAGE.md) · [Design review](design-reviews/2026-11-17.md).

The spec's six correctness properties have corresponding fast-check tests. For example, [status properties](../src/domain/status.property.test.ts) cover the due-soon boundary around actual DST transitions and verify that terminal states remain terminal. The interactive IDE Correctness feature was not run.

The [recorded acceptance replay](deadline-acceptance-replay.md) checks the historical spec-led engine against six fixed cases and documents the missing prompt-only implementation. No new Kiro session ran.

## Submission fields

| Field | Evidence or value |
| --- | --- |
| Category | Costume Contest |
| Public GitHub repository | [Source](https://github.com/himanshu748/deadline-graveyard), MIT license, and committed root `.kiro/` |
| Working application | [Live GitHub Pages demo](https://himanshu748.github.io/deadline-graveyard/). No account or API key is needed for the default app. |
| Video | [Public YouTube walkthrough](https://youtu.be/vlgeK36kLIw) (0:50). The [recorded file](demo-video.mp4) is also in this repository. |
| Testing instructions | Use the four browser steps above |
| Pre-existing work | [Dependency and asset disclosures](../README.md#pre-existing-work) |
| Eligibility and survey responses | Entrant completes the personal fields and any bonus declarations |
