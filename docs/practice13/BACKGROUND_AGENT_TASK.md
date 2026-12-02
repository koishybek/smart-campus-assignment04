# Practice #13 — Task 08: Background-agent task for Issue #2 (hypothetical, bounded)

This is the task I would hand to an asynchronous background coding agent (e.g. Claude Code on the web / a cloud sandbox) for Issue #2. It was **not** run as a background agent; it is the safeguards plan.

## Task prompt

> **Goal:** Add a regression test for Issue #2 in `koishybek/smart-campus-assignment04`: a 121-minute request (Board Room 520, 2026-11-09, 15:00–17:01) must be rejected with code `too-long` and the message
> `Too long: 15:00–17:01 is 121 minutes. Bookings are limited to 120 minutes — choose an end time no later than 17:00.`
> Also cover 0 and 120 minutes, overlap, blocked room, adjacent intervals and unchanged booking data.
>
> **Branch:** create `test/121-minute-regression` from `main`. Never commit to `main`.
> **Data:** fictional data in `final/src/data/rooms.js` only. Do not edit it.
> **Return:** a branch, the diff, the full output of `npm test`, and a pull request description (problem, changed files, test evidence, risks). Stop after opening the PR as a draft.

## Boundaries

| Item | Allowed | Forbidden |
|---|---|---|
| Files — write | `final/tests/duration-feedback.test.js` (new or edit), `docs/practice13/**` | `final/src/**`, `final/src/data/rooms.js`, `initial/**`, `package.json`, lockfiles, `.github/**`, `.gitignore` |
| Files — read | whole repository | anything outside the repository |
| Commands | `git status/diff/log/switch -c/add/commit/push origin <its branch>`, `cd final && npm ci`, `npm test`, `node --test …`, `gh pr create --draft` | `git push origin main`, `git push --force`, `git tag`, `gh pr merge`, `gh release`, `npm install <new pkg>`, `npm publish`, `curl`/`wget` to anything except the npm registry, any deploy command |
| Runtime / sandbox | Isolated cloud container, Node 22, fresh clone, network limited to github.com + registry.npmjs.org, 30-minute limit, no persistent volume | Access to my machine, other repos, production hosting, browser profile |
| Secrets | none needed; GitHub token scoped to **this repo**, `contents:write` + `pull_requests:write` on non-default branches only | `.env` files, API keys, SSH keys, hosting/email passwords, writing any credential into code, logs or PR text |
| Approvals | — | self-approving, enabling auto-merge, changing branch protection |

## Required output (definition of done)
1. Branch `test/121-minute-regression` with 1–2 focused commits that mention `#2`.
2. `git diff main...` touching only allowed files.
3. Test log: `npm test` output in `final/` with all tests passing **and** a RED log showing the new 121-minute test fails against the old message.
4. Draft PR linked to #2 with problem / files / evidence / risks.

## Human approval gate (merge)
1. Author checks the diff: only allowed paths changed (`git diff --stat main...`), no secrets (`git grep -nE "token|password|secret|api[_-]?key"`), rule/data hashes unchanged (`sha256sum final/src/data/rooms.js final/src/domain/*.js`).
2. Re-run tests locally (`cd final && npm ci && npm test`) — do not trust the agent's log alone.
3. A **human teammate** reviews and approves (agent and author cannot approve). Branch protection on `main`: 1 approving review, no direct pushes.
4. Only then mark ready and merge. Nothing is deployed by the agent.
5. If any gate fails: leave the PR open, label `blocked`, write **NO MERGE** and the next step in a comment.

## Rollback
- Before merge: close the PR and delete the branch — `main` is untouched.
- After merge: `git revert -m 1 <merge-commit>` on a new branch → PR → review → merge. No force-push or history rewrite on `main`.
- Baseline to compare against: tag `baseline-practice13` (`45001ee`).
