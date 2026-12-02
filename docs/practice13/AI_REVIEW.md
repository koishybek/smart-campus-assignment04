# Practice #13 — Task 07: Simulated AI-agent review of PR #3

**Tool / model:** Claude Code (Anthropic CLI, VS Code extension), orchestrator model Claude Opus 5.5 (`claude-opus-5-5`); three reviewer sub-agents on Claude Sonnet 5.5 (`claude-sonnet-5-5`), run in parallel on 2026-12-02.
**Mode:** read-only. Each reviewer got the PR diff (`git diff main..fix/duration-feedback -- final/`, commits `ef60ac7`, `bb6b9c3`), the issue goal and AC1–AC6 — **not** the author's opinion. They were told not to edit files or change git state; they could only read files and run tests.
**Rule:** no AI claim was accepted without independent verification (probe, test run or reading the cited line). Probe output: `evidence/05-tests-after-review.txt`.

## Prompts (exact, shortened only where marked …)

> **Security:** "You are a SECURITY reviewer for a pull request. READ-ONLY … Review from the security perspective: credentials/secrets, unsafe input handling (e.g. user-controlled strings interpolated into the message and how the UI renders it — innerHTML vs textContent), excessive permissions, anything the change makes worse. … For each: id, severity, file:line evidence, the claim, and how you checked it. Report only what you can point to in code."

> **Performance:** "You are a PERFORMANCE / maintainability reviewer … unnecessary work, repeated computation, regressions in hot paths, plus readability/maintainability of the new helpers (naming, duplication with existing helpers such as toMinutes, edge cases like midnight wrap or malformed time strings) …"

> **Tests:** "You are a TEST reviewer … missing cases, weak assertions (e.g. regex vs exact), whether the 'bookings unchanged' assertion can actually detect a mutation (check how ROOMS is defined/frozen), whether the UI path is covered, flaky aspects …"

## Findings, verification and decision

| ID | Perspective | Sev. | AI claim (file:line) | My verification | Class | Decision |
|---|---|---|---|---|---|---|
| S1 | Security | info | New message interpolates user `start`/`end` (`time.js:21-22`), but it reaches the DOM only via `textContent` (`ui/app.js:33`, `:41`); `innerHTML` sinks (`app.js:14,29,36`) never take the message | Read `app.js:33,41` — both `textContent`. Browser run showed the text literally | **Confirmed** | No change needed |
| S2 | Security | info | No secrets, network, storage or new permissions; diff touches `time.js` + one test file | `git diff --stat main..HEAD` — only those files + docs | **Confirmed** | No change needed |
| P1 | Performance | info | No hot-path regression; new code only on the `too-long` branch (~2.4 µs/call) | Read diff: helper only called inside `if (e - s > MAX…)`. Timing not re-run by me | Confirmed (code) / timing unverified | No change needed |
| P2 | Maintainability | low | `addMinutes` re-parses `HH:MM` (`time.js:13`) — duplicate of `toMinutes` (`time.js:7`) | Read both lines — same `split(":").map(Number)` | **Confirmed** | **Accepted** → `6056474` derives latest end from `s` |
| P3 | Maintainability | low | `% 1440` midnight wrap is unreachable | Probe: `21:58–23:59` → "no later than 23:58"; `22:00–23:59` → ok (≤120). Start and end share a date | **Confirmed** | **Accepted** → comment in `formatTimeOfDay` |
| P4 | Robustness | low | `"9:5"` echoes unpadded; `"abc"` returns `ok:true, start:null` | Probe reproduces both. Same `"abc"` result on `main` (pre-existing). UI uses `<input type="time">` → always `HH:MM` | Confirmed, out of scope | **Rejected** for this PR (not reachable from UI, pre-existing; would change validation rules the practice says to keep) |
| P5 | Maintainability | info | Name `addMinutes` hides that it returns a string | Agree after reading | Confirmed | **Accepted** → renamed `formatTimeOfDay` |
| T1 | Tests | medium | No UI test that the user actually sees the new message (`tests/ui.test.js` has no duration case) | `grep -n "121\|too-long" tests/ui.test.js` → nothing | **Confirmed** | **Accepted** → jsdom test checks `#hint` and `#result` |
| T2 | Tests | low | `ROOMS` is deep-frozen (`rooms.js:42-50`), so `deepEqual` after one path proves little | Read `rooms.js` — `deepFreeze`. A mutation would throw, not differ | **Confirmed** | **Corrected**: kept the deep-equal (it documents AC5) but now assert the freeze explicitly and run all four result paths first |
| T3 | Tests | low | Regex assertions; `regression.test.js:34` still only matches `/120 minutes/` | New 121-min test already uses the exact string | Confirmed | **Rejected**: old baseline test left as is (out of scope); exact assertion exists in the new file |
| T4a | Tests | low | Add a midnight test, e.g. "start 23:30 with too-long end gives 01:30" | Impossible input: end must be same date and after start → max 29 min. Probe above | **Unsupported** | Rejected |
| T4b | Tests | low | 0 minutes only tested through `validateSlot` | Read test — true | Confirmed | **Accepted** → also via `checkAvailability` |
| T4c | Tests | low | Negative duration (end before start) untested | Already covered: `regression.test.js:11` "AC1: end time before start time is rejected" | **Unsupported** | Rejected |
| T5 | Tests | info | Only end-touching adjacency; no containment case | Start-touching was missing (true). Containment already in `regression.test.js` "AC4 boundary … partial and enclosing" | Partly confirmed | **Accepted** start-touching `09:00–10:00`; containment rejected (covered) |
| T6 | Tests | info | No flakiness (fixed frozen `NOW`, no timers) | `rooms.js:3` `Object.freeze` NOW | Confirmed | — |

**Totals:** 15 findings → 11 confirmed, 1 partly confirmed, 2 unsupported, 1 with unverified timing; **6 accepted**, **1 corrected**, **4 rejected** with reasons, 4 info/no action.
**Result after fixes:** `cd final && npm test` → **28/28**, `cd initial && npm test` → 8/8, rule/data hashes identical to baseline.

## What the AI review was good and bad at
- Good: found the real gap (no UI-level test, T1) and a maintainability smell (P2) that the author had missed.
- Bad: two claims (T4a, T4c) were confidently stated but wrong for this codebase — one describes an impossible input, the other ignores an existing test. They were caught only because each claim was probed.
