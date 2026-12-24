---
name: pending
description: Show everything that waits for the user - the commits to make, with ready cd, add, commit and push commands, and the steps only a human can do, like opening an account or adding a key. Use it for /pending, or when the user asks what they have to do, what to commit or what is waiting.
allowed-tools: Read, Bash(git status *), Bash(git log *), Bash(git branch *)
---

# What waits for the user

1. In one go: read `tasks/pending-commits.md` and `tasks/my-steps.md`, and run `git status --porcelain`, `git log --oneline -15` and `git branch --show-current`. Missing file: create it from `.claude/templates/`.
2. Fix the lists first:
   - A commit that is already in the log: remove its part. Remove **Push** too when nothing is left to push.
   - A changed file in `git status` that no part covers: say so in one line. Do not guess a commit for it.
   - A part made for another branch than the current one: say so above its commands.
3. Show both lists in the chat, commits first:
   - Every commit part with its commands exactly as in the file, then **Push**.
   - The steps, **Now** before **Later**, each with how to do it and what it blocks.
   - An empty list: "Nothing pending."
4. End with one line: which item to do first, and why.

Never run the commands yourself. The user does every commit and push. When the user says a step is done, remove it from the file.
