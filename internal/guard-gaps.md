# Close the 3 known guard gaps

- **Status:** done (2026-11-24, task `guard-gaps`). The "Other known limits" below stay open.
- **Owner:** sawedth
- **Branch:** <branch>

## Goal

`test/guard-hook.e2e-spec.ts` has 3 skipped tests. Each one lists shell forms that `.claude/hooks/guard.mjs` still lets through. All are LOW: each needs a trick on purpose, and the guard is not a sandbox. Fix them when time allows.

## Plan

- [x] Fix each gap here first (`tasks/todo/guard-bash-option-groups.md`, `guard-hardening-later.md`, `guard-dotdot-after-link.md`), then sync the guard and the spec into every project byte for byte.
- [x] **Bash option groups with two value letters** (skipped test "opens the bash string after a group with two value letters"). In `bash -c -oO pipefail extglob "git push"` each value letter takes its own word, so the guard reads the wrong word as the command string. Checked on bash 3.2.
- [x] **Exotic forms** (skipped test "hardening later: forms the guard still misses"):
  - `bash -Ox extglob` and `-ox pipefail`: `-O` and `-o` still take the next word inside a group;
  - cd targets are not known yet when a stdin shell (`echo "git push" | bash stdin`) is checked;
  - process substitution in an array, `arr=(<(git push))`;
  - arithmetic `(( ... ))` over two lines;
  - a `[[` that is only an argument leaves the `[[ ]]` mode on;
  - `dotglob`, `globdots` and the zsh `(D)` qualifier let `*` match `.config`;
  - must stay allowed: the zsh short loop `for x (one two) echo $x`, and more than 6 nested relative `cd`.
- [x] **`..` after a link** (skipped test "applies `..` after a link in a dangling target or a typed path"). The guard reads `..` as text in a dangling link target and in a typed path like `test/sub/../main.ts`, but the OS applies it after the link's real folder. Then a tester write can land in `src/`.
- [x] Un-skip each test when its fix lands.

## Done when

- All 3 tests run (no `it.skip`) and the full guard spec is green.

## Other known limits (no test yet)

Found while closing git aliases and config (2026-11-24). Each needs a trick on purpose:

- writing `.git/config`, `~/.gitconfig` or `.git/hooks/*` straight from a file tool or a redirect;
- `git -C <dir>` or `GIT_DIR=<dir>` into a repo whose own config runs a command;
- commit-like plumbing: `commit-tree` with `update-ref`, `fast-import`;
- `printf -v` or `read` into a git env var.

## Notes

- Found by the tester while syncing ThermoPlanX (2026-11-24): the skipped tests had no task.
