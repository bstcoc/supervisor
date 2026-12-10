# supervisor

## What it does

Turns the active T3 Code thread into a pure **supervisor** (orchestrator) that manages worker threads across isolated git worktrees without modifying code on its own checkout:

1. **Initializes cleanly**: reads the project's docs (`AGENTS.md` / `CLAUDE.md`), records its own `{ threadId, environmentId, title }`, and checks available providers/models via `orchestrator_capabilities`.
2. **Dispatches parallel workers**: splits work into non-overlapping slices, launches isolated worktree threads via `t3_thread_launch`, groups them via `t3_thread_group`, and injects a mandatory `t3_thread_send` callback block so every worker reports back automatically.
3. **Reviews every PR before merge**: fetches the PR branch, dispatches read-only `research` subagents across correctness, security, accessibility/UX, and standards, posts severity-tagged findings on GitHub, and routes fixes back to the owning worker.
4. **Gates CI and merges**: watches required checks via `watch_pull_request`, merges only after approval and green CI, and fast-forwards the local default branch.
5. **Keeps updates short**: caps every worker summary to 8–12 lines with the worker's verbatim thread link for full details on demand.

## When to reach for it

- Starting a dedicated management thread in T3 Code where you want multiple features, audits, or fixes executed in parallel in isolated worktrees.
- Keeping your main checkout clean while enforcing code review and green CI before every merge.

## Common questions

**Why doesn't `/supervisor` trigger automatically?**
It sets `disable-model-invocation: true` (and `allow_implicit_invocation: false` in `agents/openai.yaml`) so an ordinary coding thread never switches into supervisor mode by accident.

**Why does Gemini / Antigravity ignore the skill invocation?**
The Antigravity harness hides skills with `disable-model-invocation: true` from the model, and T3 Code does not expand the skill invocation into the skill body for Gemini threads. Start the thread with `Read the supervisor skill's SKILL.md (in .agents/skills/, ~/.agents/skills/ or ~/.gemini/config/skills/) and follow it.` instead.

**How do workers know to report back to the supervisor?**
`t3_thread_launch` creates independent top-level threads that do not notify the parent automatically. At initialization, the supervisor records its own `threadId` from `t3_thread_list` and embeds the `Reporting back to Supervisor` block from `WORKER-BRIEF.md` into every worker's initial prompt.

**What if I want the full details from a worker?**
Every supervisor update includes the worker's verbatim thread link so you can click directly into it, or ask the supervisor to expand a specific item.

## It's working if

- The supervisor's own checkout stays clean on the default branch.
- Every worker thread runs in its own worktree branch and calls `t3_thread_send` back to the supervisor when done or blocked.
- Every supervisor status update fits in a short table or a few one-line bullets, with zero walls of text.
- No PR is merged without a read-only review pass, green checks, and your approval.
