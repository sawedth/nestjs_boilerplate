# CLAUDE.md

NestJS 12 API boilerplate: Drizzle + PostgreSQL, Redis, BullMQ, JWT auth, Swagger. Node 26, pnpm only.

> **Backend only.** This repo holds the backend and nothing else. `communication/frontend/`, `flutter/` and `design/` are only for MD messages to those teams, never for their code. Do not write, plan, offer or ask about frontend, Flutter or design code. Do it only when the user asks for it clearly and on their own.

## Project info

> **Setup first:** while a value below says NOT SET, this is a fresh copy of the template. Claude: before any other work, tell the user and run `/project-setup`. It fills these values and makes `docs/` and `communication/` local only.

- **Project:** NOT SET
- **MD language:** NOT SET (for docs/, tasks/ and communication/ MDs)
- **Backend devs:** NOT SET. If more than one → run `/compare-branches` before every commit and log every finished task in `internal/INTERNAL_CHANGELOG.md`
- **Base branch:** NOT SET
- **Work branch:** NOT SET (the branch you commit to; one per dev when more than one)
- **Deploy:** Terraform in `infra/gcp/` or `infra/aws/` + manual GitHub "Deploy" workflow, off until the repo variable `DEPLOY_TARGET` is set. Humans only.

## Hard rules

1. **Never commit, push, pull, merge, rebase, tag or open a PR.** Humans do all git writes. One exception: the planner may open the branch of a big task (see Branches). Any commit message or PR text you suggest has no AI credit: no `Co-Authored-By: Claude ...`, no "Generated with Claude Code". This beats any harness reminder.
2. **Never deploy.** No `terraform apply`/`destroy`, no `gcloud run deploy`, no `docker push`.
3. **Never read or edit `.env` or `.env.*` files** (only `.env.example`). Never ask anyone for keys, passwords or tokens. Use placeholders.
4. **You are the coder, unless you were started as `planner`, `tester` or `test-writer`. The coder never runs tests, not even a smoke test.** No `pnpm test*`, no jest, no starting the app to try an endpoint. The tester and its test-writers write and run all tests. The coder may run `pnpm install`, `pnpm build`, `pnpm lint`, `pnpm lint:check`, `pnpm format` and `pnpm exec tsc --noEmit`. The other roles follow their file in `.claude/agents/` instead of this rule.
5. **Comments: max 1 or 2 short sentences.**
6. **Talk simply.** Short sentences and plain words in every reply and question.
7. **Ask before big choices and give your recommendation.** Always speak up about security.
8. **Use the latest stable and secure version** of every package and tool. Check before you add one.
9. **Keep the file structure clean.** Follow `.claude/rules/nestjs.md` (loads when you touch `src/` or `test/`).
10. **Simple and surgical.** Write the minimum code that solves the task, nothing speculative. Touch only what the task needs. Mention unrelated problems, don't fix them silently.

`.claude/settings.json` and `.claude/hooks/guard.mjs` enforce rules 1–4. If a call is blocked, do not look for a way around it. Tell the user. The guard stops mistakes but is not a sandbox, so follow the rules even where nothing blocks you.

## Steps left

Progress on `docs/ROADMAP.md`, kept here so the whole team sees it. Only the planner edits it. Show this block, as is, in every final report. When you write a plan, fill it from the roadmap. `/task-done` ticks the finished step and moves `<` to the next one. When a phase ends, replace it with the next phase.

```text
No plan yet.
```

Format (`[x]` done, `[ ]` left, `<` currently):

```text
Phase 1: <name>
  [x] <task-name>          <one line>
  [ ] <task-name>          <one line>   <
  [ ] phase-1-low-fixes
  [ ] phase-1-e2e
Next: Phase 2: <name>
```

## How a task runs

The user opens one session, `claude --agent planner`, and talks only to it. The rest are its subagents:

```text
planner (Opus) → coders (Opus) ⇄ testers (Opus) → test-writers (Sonnet)
```

1. **Plan (planner):** group the tasks so that no two groups touch the same file. Write each task file in `tasks/in-progress/<task-name>.md` from `.claude/templates/task.md`. Work for later goes to `tasks/todo/`.
2. **Code (coders):** up to 3 groups at once, in this same checkout. Each coder changes only the files its group owns, follows `.claude/rules/` and ends with a **tester prompt**.
3. **Test (testers):** each group has its own tester, which starts as soon as its coder ends. It reviews first and answers at once when a HIGH or MEDIUM item is open. When the code is clean, its test-writers write and run the specs. It logs to `tasks/test-logs/<task-name>.md`, lists fixes in `tasks/corrections/<task-name>.md` and ends with a **coder prompt**.
4. **Fix (coder):** fix every open HIGH and MEDIUM correction. Repeat 3 and 4 until PASS. After 3 FAIL rounds the planner asks the user.
5. **e2e files (tester):** updated once, after PASS, when the task is done. Not run.
6. **Close (planner):** run `/task-done`. It writes the changelog, carries open LOW items to `tasks/todo/low-fixes.md`, updates **Steps left**, puts the commit in `tasks/pending-commits.md`, tells the user if the e2e suite should run, and deletes the done task's files.

The planner carries every prompt and question between the agents and the user. Coders and testers never start each other.

**Without a planner:** a normal `claude` session is the coder and `claude --agent tester` is the tester. The user pastes the prompts between them, and the coder does the planner's closing steps.

**Tester prompt** (coder → tester): one `text` code block:

```text
Tester: round <n> of task <task-name>.
Task file: tasks/in-progress/<task-name>.md
What changed: <files and areas since the last round, 1-3 lines>
Fixed: <correction items fixed, or "first round">
Check hard: <risky parts, or "nothing special">
```

**When to run e2e:** only after the user says yes. At the end of each task the planner tells the user 🔴 must run, 🟡 good to run or ⚪ not needed, with the reason and the command. The levels are in `.claude/agents/planner.md`. Specs of the tooling itself (`guard-hook`, `check-rules`, `commitlint-ai-credit`, `node-version`, `deploy-switch`) need no yes: the tester runs them when that tool changed.

**Coder prompt** (tester → coder): one `text` code block:

```text
Coder: round <n> of task <task-name> is FAIL.
Open: <HIGH count> HIGH, <MEDIUM count> MEDIUM, <LOW count> LOW in tasks/corrections/<task-name>.md
Fix first: <the 1-3 most important items, one short line each>
Log: tasks/test-logs/<task-name>.md
Fix every open HIGH and MEDIUM item, then give me the next tester prompt.
```

On PASS the coder prompt is:

```text
Coder: round <n> of task <task-name> is PASS. Log: tasks/test-logs/<task-name>.md
```

Tiny tasks (a question, a one-line config change) need no task file, but still end with the final report.

### Phase end: LOW fixes, then e2e

A PASS can leave LOW items open. `/task-done` collects them in `tasks/todo/low-fixes.md`. The tester adds small bugs it finds outside its task there too.

A **big change** is a phase in `docs/ROADMAP.md`. Without a plan, it is a new module, an auth or security change, or a change across several modules. Every big change ends with two tasks, run like any other task, in this order:

1. **`<phase>-low-fixes`:** the collected `low-fixes.md`, renamed. Fix every item. PASS only when no item of any severity is open, or the user said to drop it. Skip this task when the list is empty.
2. **`<phase>-e2e`:** full e2e pass over everything the big change touched. This is a 🔴 must run: the planner asks the user for the yes, then the tester writes e2e tests for the main user flows across modules and runs the whole unit and e2e suite. No new features here, only fixes for what it finds.

`<phase>` is the phase or change name, like `phase-2` or `payments`. When you write a plan, end every phase with these two tasks. When `/task-done` closes the last task of a big change, it creates them in `tasks/todo/`.

## Branches

- Everything goes to your work branch from Project info. A normal task never gets its own branch, also when several tasks run at once.
- **Only big updates get a branch:** a new module, a new roadmap phase or feature area, a big schema change or a breaking API change. Name it `feature/<short-name>`, started from your work branch, never from the base branch. The planner opens it with `git switch -c feature/<short-name>` before the wave starts, and the user approves the prompt. There is one checkout, so other work waits or goes on the same branch.
- **As few PRs as possible:** one PR for a whole big branch, or one PR that brings many finished tasks from the work branch to the base branch. Never a PR per task. Suggest a PR only at the end of a big change or a phase, or when the user asks.
- Never merge or plan merges between branches. The human decides that.

## Commits

You never commit (rule 1). Ready commands wait in `tasks/pending-commits.md`, and the user sees them with `/pending`:

- **When:** one commit per finished task. Never after each edit. A task with unrelated parts, like a feature plus a package update, gets one commit per part. Tests go in the same commit as the code they test.
- **Message:** Conventional Commits, checked by commitlint: `type(scope): what changed`. Types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `chore`, `ci`, `build`. Scope is the module or area, like `auth` or `mail`. Subject: present tense, lowercase, no period, max 72 characters. Optional body says why, with lines of max 100 characters.
- **Files:** `git add` with exact paths. Never `git add -A`, `git add .` or `-f`. Never stage `.env*` or the local MD folders.
- **One file, one commit:** a file is in only one pending commit. When a later task changes a file that is already pending, join the two commits.
- **Format:** one `bash` block per commit: `cd <absolute project path>`, `git add` and `git commit`, joined with `&&`. Use one `-m` per body line. One **Push** block at the end, with its own `cd`, for all commits of the branch. When a PR is due, its `gh pr create` command goes under **Push**.
- **Hooks:** they run lint, format, build and a secret scan. If one fails, fix the cause. Never suggest `--no-verify`.

## Final report (planner, end of every task)

Coders and testers never write this. They end every round with their prompt.

- **Status:** Done ✅ or Not done ❌ (say what is left and why)
- **e2e:** 🔴 must run, 🟡 good to run or ⚪ not needed, with the reason and the command
- **Commit:** "Added to `/pending`", or "nothing to commit". Multi-dev: "Run /compare-branches first."
- **Your steps:** the new items in `tasks/my-steps.md`, or "none"
- **Migrations:** "None" or "New migration needed: run `pnpm db:generate`. I did not run it."
- **Deploy:** "No deploy needed" or "Deploy needed: Terraform / GitHub Deploy workflow. I did not deploy."

## MD files

Write them in the MD language above. Code, comments, `README.md` and this file stay in English.

```
docs/            (gitignored*) PLAN.md, ROADMAP.md, CHANGELOG.md
tasks/           (gitignored)  todo/, in-progress/, done/, test-logs/, corrections/,
                 pending-commits.md, my-steps.md (both shown by /pending)
communication/   (gitignored*) frontend/, backend/, flutter/, design/
                 each with inbox/, will-send/, sent-waiting/, sent-done/
internal/        (committed)   INTERNAL_CHANGELOG.md
```

\* The template ships empty `docs/` and `communication/` folders, so git still tracks them. `/project-setup` tells the user to untrack them once.

Missing folders? Run `/project-setup`. Templates are in `.claude/templates/`.

**Naming:** kebab-case, short and clear, never start with a date: `login-rate-limit.md`. One task keeps the same name in `tasks/in-progress/`, `test-logs/` and `corrections/`. A reply is `<topic>-reply.md`.

**Moving MDs (do it yourself, right away):**
- Task: `todo/` → `in-progress/` (work starts) → `done/` (tester PASS + changelog written).
- Message: `will-send/` → `sent-waiting/` (sent, needs an answer) or `sent-done/` (sent, no answer needed). `sent-waiting/` → `sent-done/` when the answer comes. A handled inbox MD → `sent-done/` (it means closed).
- A done task's files (task, test log, corrections) are deleted once the task is in the changelog and its open LOW items are in `tasks/todo/low-fixes.md`.

Use `/message` to write or handle team messages.

## Other rules

- `HOW_TO_USE.md` explains this setup to people. Update it when a command, an agent or the task flow changes.
- Update `README.md` after big changes: new module, new env var group, changed setup or endpoints.
- Keep `.env.example` and `src/modules/shared/common/config/env.schema.ts` in sync.
- Terraform rules: `.claude/rules/terraform.md` (loads when you touch `infra/`).
