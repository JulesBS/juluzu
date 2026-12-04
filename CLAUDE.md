# Juluzu — Claude Guide

<!-- Write-trigger: an invariant, the workflow, or the people changed. Should be rare. -->

@GOTCHAS.md

## What this is
Jules's personal portfolio site, planned to live at juluzu.com. Nothing is built yet: the stack is not chosen and the repo holds only docs and tooling.

## Invariants
- The repo is public (github.com/JulesBS/juluzu). Never commit secrets, env files, client work under NDA, or private contact details.
- No stack is chosen. Don't add a framework, package manager or build tool without Jules picking it; record the choice in DECISIONS.md in the same commit.
- Once a stack exists, replace the "Build & test" section below with the real commands in that same commit. It must never describe commands that don't run.
- `.claude/hooks/sk-*.sh` are copied from the starter kit unchanged. Don't edit them here.

## Workflow
Everything is committed and pushed straight to `main`. No feature branches, no pull requests.
- Start of a session: `git pull --rebase`.
- One change per commit, with a plain-language message saying what changed and why. Push right after.
- To undo something, `git revert` the commit. Never force-push, never rewrite history on `main`.
- A revert cannot undo actions outside the repo (domain or DNS settings, hosting config, published content, sent messages, deleted data). Confirm with Jules before any of those.

## Build & test
None yet. There is no code, no manifest and no build, test or deploy command. `main` deploys nowhere.

## Where things live
- `STATE.md` — where we are right now. Read this first.
- `GOTCHAS.md` — known traps. Imported above, so it's always present.
- `DECISIONS.md` — why things are the way they are. Read before changing an existing approach.
- `BACKLOG.md` — deferred work. Read when picking up something new.
- `.claude/skills/` — procedures, loaded when needed.

## Documentation contract
The docs are updated **as part of each commit**, not at the end of the session:
- **STATE.md** — overwrite. Current focus, in flight, blocked, next step.
- **GOTCHAS.md** — add a line if time was lost to something non-obvious. Delete the line when the trap is fixed.
- **DECISIONS.md** — add a dated entry if a choice was made with a real alternative rejected.
- **BACKLOG.md** — add what was found and deferred. Delete what is done or no longer matters.
- If a learning is true **beyond this repo**, say so and offer to save it at user level. Never write outside the repo without asking.

When unsure whether something is worth recording, record it in one line. Trimming later is cheap; a lesson nobody wrote down is not.
