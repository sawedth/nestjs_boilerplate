# E2E pass: <phase>

- **Status:** todo
- **Owner:** <dev name>
- **Branch:** <branch>

## Goal

Test everything <phase> changed, end to end, before the next phase starts. No new features, only fixes for what the tests find.

## Scope

<!-- Tasks and modules of this phase. Take them from docs/ROADMAP.md and docs/CHANGELOG.md. -->
- <task-name>: <modules and endpoints it touched>

## Flows to test

<!-- Main user flows across modules. The tester adds to this list. -->
- [ ] <flow, like "sign up → log in → refresh token → log out">

## Done when

- Every flow above has an e2e test in `test/`.
- `pnpm build`, `pnpm lint:check`, `pnpm format:check`, `pnpm test` and `pnpm test:e2e` all pass.
- No open HIGH or MEDIUM item.
