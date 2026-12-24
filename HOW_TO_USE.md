# How to use this setup

For people who are new here, and for Claude. New? Ask Claude: "Read HOW_TO_USE.md and explain it to me in Turkish."

## Start

```bash
claude --agent planner
```

That is the only terminal you need. Tell the planner what you want in plain words. A list of ten things is fine. It sorts them, gives them to its agents and reports back.

First time in a new project or on a new machine? Run `/project-setup` first.

## Who does what

```text
you ⇄ planner (Opus) ─┬─ coder (Opus) ⇄ tester (Opus) ─ test-writers (Sonnet)
                      ├─ coder (Opus) ⇄ tester (Opus) ─ test-writers (Sonnet)
                      └─ coder (Opus) ⇄ tester (Opus) ─ test-writers (Sonnet)
```

| Agent | Does | Never does |
|---|---|---|
| **planner** | Groups the work so no two groups touch the same file, runs the agents, asks you, keeps the lists | Writes code, runs tests |
| **coder** | Writes the code for its group | Runs tests, touches files of another group |
| **tester** | Reviews the code, lists the problems, decides PASS or FAIL | Changes app code |
| **test-writer** | Writes and runs the specs the tester asks for | Changes app code |

Nobody but you commits, pushes, opens a PR or deploys.

## What happens to a task

1. The planner shows a short table: which task is in which group, and which files it touches.
2. Up to 3 groups run at the same time, in the same folder. No extra branches or copies.
3. Each group goes coder → tester → fixes → tester, until PASS. After 3 failed rounds the planner asks you.
4. The tester updates the e2e files. It does not run them.
5. The planner closes the task and tells you what waits for you.

## Your two lists: `/pending`

Type `/pending` in the chat. It shows:

- **Commits:** ready commands with `cd`, `git add`, `git commit` and one `git push` at the end. Copy, paste, done. File: `tasks/pending-commits.md`.
- **Your steps:** what only a human can do, like opening an account, adding a key to `.env` or sending a message. File: `tasks/my-steps.md`.

Finished a step? Say "the Google account is done" and it leaves the list.

## e2e tests

The planner does not run them on its own. After each task it tells you:

- 🔴 **Must run:** auth, security, database, config or a phase end. Do not ship without it.
- 🟡 **Good to run:** a new or changed endpoint.
- ⚪ **Not needed.**

Say "run the e2e" and the tester does it. It needs Docker (`docker compose up -d`).

## Branches and PRs

Small tasks go straight to your work branch. Only a big one (new module, new phase, big schema or breaking API change) gets a `feature/...` branch. PRs are few on purpose: one for a big branch, or one for many finished tasks.

## Watch the agents

You do not have to. But you can, from the planner's terminal:

| Key or command | What it does |
|---|---|
| `↑` / `↓` in the agent panel under the prompt | Move between running agents |
| `Enter` | Open that agent and read along. You can also write to it |
| `x` | Stop that agent |
| `Esc` | Back to the planner |
| `/tasks` | List all agents, also the finished ones |

A `(+2)` next to a tester means it has two test-writers. Open the tester to see them.

When an agent needs a permission, the prompt appears in the planner's terminal with the agent's name. Build, lint, format, typecheck and unit tests do not ask. App e2e tests, installs and database commands do.

## Commands

| Command | When |
|---|---|
| `/pending` | What do I have to commit or do? |
| `/project-setup` | New project or new machine |
| `/task-done` | Close a task (the planner does it for you) |
| `/compare-branches` | More than one backend dev: check for conflicts before a commit |
| `/message <team> <topic>` | Write to frontend, Flutter or design, or handle their answer |

## Tips

The planner shows one of these when it fits. They are also a good list to read once.

- You can give the planner a **whole list at once**. It finds what can run at the same time, so ten small tasks sent together finish faster than ten sent one by one.
- You can type **`/pending`** any time to get every commit command with `cd` and `push`, ready to paste.
- You can press **`Shift+Tab`** until it says "accept edits". Then file edits of all agents stop asking.
- You can write while agents work. **"Also add ..."** goes to the plan and does not stop them.
- You can say **"only plan, do not start"** to see the groups and files first.
- You can say **"small fix, skip the tester"** for a text or a comment. For auth, money or data, do not.
- You can press **`Enter` on an agent** in the panel to read what it does, and write to it if it goes the wrong way.
- You can say **"run the e2e for auth"** to run one area and not the whole suite.
- You can drop a message from another team into `communication/<team>/inbox/` and say **"handle the inbox"**.
- You can stop for today and just close the terminal. Next time say **"continue"**: the state is in `tasks/`.
- You can say **"put it in todo"** for an idea you do not want now. It waits in `tasks/todo/`.
- You can give the **"done when"** yourself ("a wrong code answers 400"). It saves a whole test round.
- You can ask **"what is left?"** to see the roadmap steps of this phase.

## When something looks wrong

| You see | Do this |
|---|---|
| "Blocked by .claude/hooks/guard.mjs" | A safety rule stopped a command. This is normal. If you want that command, run it yourself |
| Every command is blocked | `node` is not on your PATH, or Claude Code is older than 2.1.295 |
| The planner says it cannot start a tester | You opened plain `claude`. Start `claude --agent planner` |
| An agent waits and nothing moves | Look for a permission prompt in the planner's terminal |
| A commit fails | A hook found a lint, build or secret problem. Paste the error to the planner |
