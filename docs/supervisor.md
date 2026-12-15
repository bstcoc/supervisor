# Supervisor

Start a T3 Code thread on the intended base commit. Select Gemini 4 Neon via Antigravity and use the [invocation prompt](#invocation) below. The skill leaves the active model and global defaults unchanged. Ordinary threads keep their usual behavior.

## Examples

- `/supervisor Fix the pagination bug and add a regression test. Keep changes local.` One Opus worker owns both changes in one worktree.
- `/supervisor Trace the import pipeline before implementing retries. Open a PR for my review.` Gemini maps the dependencies, Opus implements and verifies the change, and the supervisor hands back the PR without merging.
- `/supervisor Review PR #42.` Astra Medium reviews the exact current head. Findings stay in chat unless you ask to publish them.
- If the reviewer and developer disagree about a material design decision after checking the evidence, Neon requests an Astra High assessment. Routine reviews end at Medium.

## Delegation and review

The [routing table](../skills/supervisor/SKILL.md) defines the provider and model for each role. T3 checks live availability before dispatch. Specify an override in your request if needed. Missing models or exhausted quotas require your choice before switching.

T3 manages isolated worktrees and delivers completion reports. Workers start from the parent commit. Save required changes in a commit before delegating dependent work. The supervisor passes context using the [worker brief](../skills/supervisor/WORKER-BRIEF.md). Independent deliverables can run concurrently.

A merge requires your approval, independent review of the current head, resolved findings and passing required checks. A new push invalidates the previous review for this workflow.

## Invocation

Claude Code and Codex enforce explicit invocation. For Antigravity, run `./scripts/link-skills.sh --antigravity-only` from the repository after each update. The installer replaces the old symlink with local copies of both Markdown files. Updates overwrite those copies and preserve unrelated files. This variant omits `disable-model-invocation` for discovery, so explicit invocation is a model instruction there, not a client guarantee.

If the command does not expand in T3 Code, use this prompt:

```text
Read ~/.gemini/config/skills/supervisor/SKILL.md and follow it for this task.
```

Use the equivalent installed path for Claude or Codex. The host must expose T3 delegation tools for cross-provider work.
