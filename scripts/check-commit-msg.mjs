#!/usr/bin/env node
// Rejects AI credit lines in a commit message. Runs outside commitlint, so merge/revert/fixup/squash commits are checked too.
// Usage: `node scripts/check-commit-msg.mjs <commit-msg-file>`.
import { readFileSync } from 'node:fs';

// Each line may start with symbols, such as a comment char or an emoji.
const AI_CREDIT = [
  // Only the AI names, with or without an email: "Claude", "claude[bot]", "Claude Code", "Claude Opus 5.5", "Claude 3.5 Sonnet", "Claude <Name> <version>".
  /^[^\w\n]*co-authored-by:\s*claude(\[bot\])?(\s+((opus|sonnet|haiku|fable|code)\b|[a-z]+\s+\d|\d)[^<\n]*)?\s*(<|$)/im,
  // The Anthropic noreply email in any trailer, such as Co-Authored-By or Signed-off-by.
  /^[^\w\n]*[\w-]+-by:.*noreply@anthropic\.com/im,
  // The robot footer, "with" or "by".
  /^[^\w\n]*generated (with|by) \[?claude code/im,
];

const file = process.argv[2];
if (!file) {
  console.error('Usage: node scripts/check-commit-msg.mjs <commit-msg-file>');
  process.exit(2);
}

// Drop only the `git commit -v` diff below the scissors line.
// Comment lines stay, because `-m`, `-F`, `--cleanup=verbatim` and other comment chars make git keep them.
const message = readFileSync(file, 'utf8')
  .split(/^.*-{24} >8 -{24}.*$/m)[0]
  .replace(/\r\n/g, '\n');

if (AI_CREDIT.some((re) => re.test(message))) {
  console.error(
    'Commit message has an AI credit line (Co-Authored-By: Claude / Generated with Claude Code). Remove it.',
  );
  process.exit(1);
}
