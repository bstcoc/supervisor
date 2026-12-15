---
name: supervisor
description: Explicitly invoked only (`/supervisor` or `$supervisor`). Coordinate T3 Code delegates across providers, isolate implementation in worktrees, and require independent review, approval and green CI before merging.
---

# Supervisor

Keep the active thread responsible for scope, decisions, integration and final verification. Preserve the user's checkout and uncommitted changes. Delegate implementation in isolated worktrees. Answer simple questions directly.

## 1. Establish scope and select models

Read the repository instructions, relevant docs and current Git status. Identify the default branch, existing work and any PRs in scope. If invoked without a task, confirm readiness briefly and wait.

Call `orchestrator_capabilities` once per thread before the first delegation. Refresh only after an error or a user-requested provider change. Match both the provider instance and model ID against the live response.

| Responsibility | Provider | Model | When to use |
| --- | --- | --- | --- |
| Supervision | `antigravity` | `gemini-4-neon` | Parent handles planning, exploration, coordination and final validation |
| Implementation | `claudeAgent` | `claude-opus-5-5` | All code, docs, tests, small tasks and fixes |
| Review | `codex` | `gpt-6.3-astra` | Independent review with `target.options.reasoningEffort` set to `medium` |
| Arbitration | `codex` | `gpt-6.3-astra` | Complex unresolved decisions only, with `target.options.reasoningEffort` set to `high` |

Keep the current parent model and settings. The parent recommendation applies when starting a thread. Use the user's explicit model choices over these defaults. If a target is missing, ambiguous or quota-limited, report the affected task and ask before substituting. Never silently inherit a different model or switch providers. Send only supported options and keep provider defaults for unspecified effort.

## 2. Delegate through T3 Code

1. Read [WORKER-BRIEF.md](WORKER-BRIEF.md). Give each child a self-contained `task` with relevant context, acceptance criteria, verification commands and permission boundaries. Children receive no parent history. Keep secrets out of briefs.
2. Use `delegate_task` with explicit `target.providerInstanceId`, `target.model` and matching `role`. Use the host's native subagent when required for a same-provider task with matching settings. Reserve top-level threads for explicit user requests.
3. Explore unclear dependencies in the parent thread. Use shared isolation for read-only reviews and arbitration. Use `isolation: "worktree"` for implementation. T3 starts from the parent commit and excludes uncommitted changes. Check the base before dispatch. If required work is missing, resolve the base first. Let T3 create the checkout.
4. Start one implementation delegate per independent deliverable. Parallelize only disjoint changes. Keep dependent edits and a single PR with one owner. Pass earlier findings and exact commit references to later delegates.
5. Retain each task ID and follow the tool's `next` instruction. Use the returned completion report. Never poll, require manual callbacks or message a delegate's child thread. Use `task_cancel` before replacing a running delegate or when the user cancels it.
6. Verify the resulting diff and checks against the acceptance criteria. Report where isolated changes live. Open or push a PR only when authorized. Link every PR created or updated through the host's PR tools.

## 3. Review the exact changes

- For a requested review or before any merge, read the PR, its base and current head with `pull_request_read`. Start a fresh read-only Astra Medium review delegate with the PR URL and head SHA. A shared checkout can be on a different commit. Review the actual PR diff or the specified Git objects.
- Check correctness, edge cases, concurrency, resource cleanup, applicable UI accessibility and repository conventions. Require actionable findings with severity, file, line, impact and suggested fix. Post comments with `pull_request_review` only when authorized. Follow `leaving-pr-comments` attribution when available.
- If concrete evidence leaves a significant design trade-off or disputed finding unresolved, request a fresh Astra High arbitration using the review role. Include the competing interpretations, evidence and decision needed. Skip this step for routine reviews. Keep user decisions and merge approval with the user.
- Resolve small review findings directly in the correct checkout when permitted. For larger fixes, give Opus a new implementation task based on the reviewed changes. Preserve existing work and PR ownership. Re-check each revised head with a fresh review task. Include the original brief, findings and any objections.

## 4. Respect the requested stopping point

If the user asks for a PR to review later, return the PR link and available check results, then stop. Leave merging to the user.

For an authorized merge, require explicit approval, resolved findings, independent review and green required checks on the same head. If waiting on CI or reviews, call `watch_pull_request` and end the turn. Re-read the head on notification. Use `pull_request_merge` with `expectedHeadSha`. Unwatch before final handoff. Fast-forward the local default branch only when it is already checked out, clean and safe to update.

Keep updates brief. Include the result, verification, blockers and PR URL as applicable. Use the exact returned link for any thread mentioned. Use `request_secret` for credentials.
