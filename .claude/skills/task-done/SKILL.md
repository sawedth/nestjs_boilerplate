---
name: task-done
description: Close a finished task. Use at the end of every task, after the tester said PASS and updated the e2e files. The planner runs it (without a planner, the coder), never the tester. Writes the changelog, carries open LOW items, creates the phase-end tasks when a big change ends, updates Steps left, adds the commit to the pending commits, tells the user if the e2e suite should run, gives the final report and deletes the done task's files.
---

# Close a task

## 1. Check it is really done

- Last run in `tasks/test-logs/<task-name>.md` is **PASS**.
- `tasks/corrections/<task-name>.md` has no open HIGH or MEDIUM items.
- The tester said the e2e files are updated, or that they need no change.

If not: stop. Report **Not done ❌** and list what is open.

## 2. Write it down

- Add an entry at the top of `docs/CHANGELOG.md` (format in `.claude/templates/changelog.md`).
- More than one backend dev (see `CLAUDE.md` → Project info): add an entry to `internal/INTERNAL_CHANGELOG.md` too. Use `git config user.name` and the current branch.
- Big change (new module, endpoint change, new env vars, new setup step)? Update `README.md`.
- Update `docs/PLAN.md` (and `docs/ROADMAP.md`) if the task was listed there.
- Update **Steps left** in `CLAUDE.md`: tick this task and move `<` to the next one.

## 3. Carry open LOW items

Copy every open LOW item from `tasks/corrections/<task-name>.md` to `tasks/todo/low-fixes.md` as `- [ ] <task-name>: <item>`. Create the file from `.claude/templates/low-fixes.md` if it is missing. Skip this for a `<phase>-low-fixes` task, which closes with no open items.

## 4. Phase end check

Is this the last feature task of a big change (see `CLAUDE.md` → Phase end)? If you are not sure, ask the user.

- **Yes:** rename `tasks/todo/low-fixes.md` to `tasks/todo/<phase>-low-fixes.md` (skip if it has no items). Create `tasks/todo/<phase>-e2e.md` from `.claude/templates/phase-e2e.md` and fill in the scope and main flows. Tell the user these two run next, LOW fixes first.
- **This was `<phase>-e2e`:** mark the phase done in `docs/ROADMAP.md`, and replace the phase in **Steps left** with the next one.

## 5. Move the files

- `tasks/in-progress/<task-name>.md` → `tasks/done/` and set **Status: done**.
- Communication MDs for this task: move them to the right folder (see `CLAUDE.md` → Moving MDs).

## 6. Compare branches (more than one backend dev only)

Run the `/compare-branches` steps and add the result to the report.

## 7. Add the commit and the user's steps

- **`tasks/pending-commits.md`** (create it from `.claude/templates/pending-commits.md` if missing): add this task's commit, following `CLAUDE.md` → Commits. Take the exact files from `git status`, only this task's. Files of groups that still run stay out. Keep one **Push** block at the end.
- **`tasks/my-steps.md`** (from `.claude/templates/my-steps.md`): add every new step only a human can do. A 🔴 e2e run the user has not said yes to is a step too.

## 8. Final report

Use the standard report from `CLAUDE.md`: status, e2e, commit, your steps, migrations, deploy. The e2e level comes from the table in `.claude/agents/planner.md`.

Then show the updated **Steps left** block, and the open items in `tasks/todo/low-fixes.md` (one short line each, or "none").

## 9. Clean up

The task is in the changelog and its LOW items are carried, so delete its task, test log and corrections files. Say which files you deleted.
