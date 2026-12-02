# Practice work #13 — Team workflow and collaboration

**Student:** Olzhas Koishybek · ID 24B032153
**Course:** AI-Driven Software Engineering, Lesson #13 — Practice work #13
**Date:** 2 December 2026
**AI tool:** Claude Code (Anthropic) in VS Code, model Claude Opus 5.5 (`claude-opus-5-5`); review sub-agents Claude Sonnet 5.5 (`claude-sonnet-5-5`)
**Repository:** https://github.com/koishybek/smart-campus-assignment04 (public, fictional data only)
**Baseline:** tag `baseline-practice13` = `main` @ `45001ee`
**Feature branch:** `fix/duration-feedback` → **PR #3** https://github.com/koishybek/smart-campus-assignment04/pull/3
**Issues:** #1 https://github.com/koishybek/smart-campus-assignment04/issues/1 · #2 https://github.com/koishybek/smart-campus-assignment04/issues/2

## Evidence matrix (issue → branch → commit → PR → reviewer → test)

| Issue | Branch | Commits | PR | Reviewers | Tests |
|---|---|---|---|---|---|
| #1 Improve feedback for duration > 120 | `fix/duration-feedback` | `ef60ac7` fix · `6056474` refactor after AI review | #3 | AI: security / performance / tests (comment on PR) · Human: teammate (PR conversation) | `04-tests-after-fix.txt` 27/27 → `05-tests-after-review.txt` 28/28 |
| #2 Regression test for 121 minutes | `fix/duration-feedback` | `bb6b9c3` tests · `58f710e` UI + stronger checks | #3 | same | RED `03-red-new-test-on-old-code.txt` (2 fail on old code) → 28/28 |
| — evidence | `fix/duration-feedback` | `7fa0a6a` logs + screenshots, plus this report commit | #3 | — | — |

Both issues carry owner `koishybek`, labels `practice-13` + `validation` / `test`, and close automatically when PR #3 is merged (`Closes #1 · Closes #2`). GitHub Projects needs an extra token scope, so the **issue list filtered by label `practice-13`** is used as the board: https://github.com/koishybek/smart-campus-assignment04/issues?q=label%3Apractice-13

## Task 01 — Repository and baseline
- Project: Smart Campus Room Availability Checker (`final/` = latest code from earlier practices, `initial/` = first version). Already in Git on GitHub.
- README has setup, run and test instructions (`npm install`, `npm test`, `python -m http.server`).
- `.gitignore` excludes `node_modules/` and `package-lock.json`; `git ls-files | grep -iE "env|secret|node_modules"` → nothing tracked.
- Baseline commit `45001ee` tagged `baseline-practice13`. Baseline run: `final` **21/21**, Node v24.19.0 (`evidence/01-baseline-tests.txt`).

## Task 02 — Issues
- **#1** current behaviour "Bookings are limited to 120 minutes.", expected behaviour with example text, reproduction steps, 4 acceptance criteria.
- **#2** regression test for 121 minutes (plus 0 and 120, data unchanged), depends on #1.

## Task 03 — Branch and implementation
- Branch `fix/duration-feedback` from `main`; nothing pushed to `main`.
- Only the `too-long` message in `final/src/domain/time.js` changed. New text:
  `Too long: 15:00–17:01 is 121 minutes. Bookings are limited to 120 minutes — choose an end time no later than 17:00.`
- Code `too-long`, the 120-minute limit, all other messages, `availability.js`, `filter.js`, `rooms.js` unchanged — SHA-256 identical to baseline.

## Task 04 — Tests (expected vs observed)

Command: `cd final && npm test` (Node test runner). Full logs in `evidence/`.

| # | Case | Input (Board Room 520 unless noted, 2026-11-09) | Expected | Observed on `main` | Observed on branch |
|---|---|---|---|---|---|
| 1 | Duration 0 | 15:00–15:00 | rejected, "End time must be after start time." | same | ✅ same (`order`, `invalid`) |
| 2 | Duration 120 | 15:00–17:00 | available | available | ✅ available |
| 3 | Duration 121 | 15:00–17:01 | rejected, code `too-long`, new message with 121 / 120 / 17:00 | rejected, old message ❌ | ✅ new message |
| 4 | Latest end computed | 09:30–12:00 (150 min) | "…is 150 minutes … no later than 11:30." | old message ❌ | ✅ |
| 5 | Overlap | Lecture Hall 204, 10:30–11:30 | `conflict` | conflict | ✅ conflict |
| 6 | Blocked room | Quiet Study 415, 15:00–16:00 | `blocked` | blocked | ✅ blocked |
| 7 | Adjacent (end-touching) | Lecture Hall 204, 11:00–13:00 | available | available | ✅ available |
| 8 | Adjacent (start-touching) | Lecture Hall 204, 09:00–10:00 | available | available | ✅ available |
| 9 | Bookings unchanged | all paths, deep-frozen data | identical | — | ✅ identical, frozen |
| 10 | UI shows message | jsdom, 15:00–17:01 then 17:00 | hint + result show new text; then `available` | — | ✅ |
| 11 | Full suite | `cd final && npm test` | all pass | 21/21 | ✅ **28/28** |
| 12 | Old version | `cd initial && npm test` | all pass | 8/8 | ✅ 8/8 |
| 13 | Browser | Chromium 1100 px and 390 px | message visible, no overflow | old text | ✅ (`02-before…png`, `03-after…png`, `04-after…mobile.png`) |

RED check: the new test file run against the old `time.js` → 4 pass, **2 fail** — exactly the two message assertions (`evidence/03-red-new-test-on-old-code.txt`).

## Task 05 — Pull request
PR #3 from `fix/duration-feedback` into `main`: links #1 and #2, lists changed files, test evidence, risks, before/after screenshots, and states that it must not be merged without a human approval.

## Task 06 — Human code review
Review is requested from a teammate on PR #3. The reviewer reads the diff and AC1–AC6, leaves at least two substantive comments, and records **Approve** or **Request changes** in GitHub's review form; the author answers in the same thread. The full conversation and decision are the PR #3 *Conversation* tab — that is the evidence. The author cannot approve their own PR (GitHub blocks it).

## Task 07 — AI-agent review
Three read-only reviewer agents (security, performance, tests). 15 findings, each verified: 6 accepted, 1 corrected, 4 rejected with reasons, 4 informational. Full log with file/line evidence and classification: [`AI_REVIEW.md`](AI_REVIEW.md) (also posted as a PR comment).

## Task 08 — Background-agent task
Bounded task for Issue #2 with allowed files, commands, runtime and sandbox, forbidden actions, required outputs, human approval gate and rollback: [`BACKGROUND_AGENT_TASK.md`](BACKGROUND_AGENT_TASK.md).

## Task 09 — Resolve and merge safely
Review decision checklist for PR #3:

| Gate | Status |
|---|---|
| Issue is clear and linked to the PR | ✅ #1, #2, `Closes` keywords |
| Diff is focused, no secrets, no unrelated changes | ✅ `time.js`, two test files, docs; hashes of rules/data unchanged |
| Required tests pass, evidence visible | ✅ 28/28 + 8/8, logs and screenshots in the PR |
| AI review comments resolved | ✅ fixed in `6056474`, `58f710e`; rejected ones explained |
| Human reviewer questions answered | ⏳ on PR #3 |
| Human reviewer approves before merge | ⏳ on PR #3 — **until then: NO MERGE** |

Merge (only after approval): merge commit via GitHub, issues #1 and #2 close automatically, then capture `git log --oneline --graph -8` on `main`. If the reviewer requests changes, the PR stays open and the blocker is written in the PR.

## Reflection — what collaboration prevented or improved
Working through an issue, a branch and a PR kept the change small: one message in one function, with the booking rules provably untouched (same hashes before and after). Writing the test first against the old code proved the test catches the real problem — two assertions failed for exactly the reason in Issue #1, not because of a setup mistake. The AI review added value and noise in about equal measure. It found something I missed: nothing checked that the user actually *sees* the new text in the UI, and the time was parsed twice. It also produced confident but wrong suggestions — a midnight test for an input that cannot exist and a "missing" negative-duration test that already existed. Without probing each claim I would have added useless tests. The main lesson is about gates: the agent can draft, test and review, but it cannot approve. The human review and the "no merge until approved" rule are what make the change safe to land on `main`.
