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

The skill requires explicit invocation. If your client hides user-invoked skills, use this prompt in T3 Code:

```text
Read ~/.gemini/config/skills/supervisor/SKILL.md and follow it for this task.
```

Use the equivalent installed path for Claude or Codex. The host must expose T3 delegation tools for cross-provider work.
