# Worker Brief Template

Use this structure for the `message` passed to `t3_thread_launch`. Keep it tight, self-contained, and anchored on pointers (file paths, docs, issue/PR URLs) rather than duplicating long context.

## Template

```markdown
## Goal
<1–3 sentences describing the exact outcome and scope boundary.>

## Context & references
- Read first: `<AGENTS.md / relevant docs / skills>`
- Relevant files: `<key paths>`

## Acceptance criteria
- <Checkable criterion 1>
- <Checkable criterion 2>

## Verification & PR rules
- Run `<repo lint / typecheck / build / test commands>` and confirm all pass before reporting back.
- Commit your work on this worktree branch.
- <Either: "Do NOT open a PR yet." OR "Open a PR targeting `<default>` once checks pass.">
- **Never merge.**

## Reporting back to Supervisor
Before ending your turn (whether done, blocked, or needing a decision), call `t3_thread_send` with:
- `threadId`: "<SUPERVISOR_THREAD_ID>"
- `environmentId`: "<SUPERVISOR_ENV_ID>" (omit if local / unset)
- `message`: concise report containing:
  - **Status**: `done` | `blocked` | `needs-decision`
  - **Branch & HEAD**: `<branch>` @ `<short-sha>` (and PR URL if opened)
  - **Checks**: commands run and pass/fail summary
  - **Summary**: 2–5 short bullets of changes or findings
  - **Blockers / Questions**: any decision needed (or `None`)

If `t3_thread_send` is not directly visible in your tool list, locate it with `tool_search` and call it via `tool_call`.
```

## Follow-ups & recovery

- **Review fixes or tweaks**: send directly to the owning worker via `t3_thread_send` with concrete `path:line` items and ask it to push and report back via `t3_thread_send` with the new `HEAD` SHA.
- **Silent worker**: if a worker finishes without calling `t3_thread_send`, read its final state with `t3_thread_read` and remind it of the reporting contract on the next `t3_thread_send` if further work is needed.
