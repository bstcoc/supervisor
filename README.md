# supervisor-skill

A project-agnostic agent skill that turns a thread into a **Supervisor** (pure orchestrator) for [T3 Code](https://t3.codes), Claude Code, and Gemini / Antigravity.

## What it does

When invoked at the start of a thread (`/supervisor` or `$supervisor`), the agent operates strictly as an orchestrator:

- **Keeps its own checkout clean** on the default branch instead of implementing features directly.
- **Dispatches worker threads** in isolated git worktrees (`t3_thread_launch`) with clear briefs, verification bars, and reporting back to the supervisor thread.
- **Reviews every PR before merge** using read-only `research` subagents and posts severity-tagged (`high` / `medium` / `low`) review comments on GitHub with exact `path:line` citations.
- **Routes fixes back to workers** (`t3_thread_send`), watches required CI (`watch_pull_request`), merges only after green checks and approval (`pull_request_merge`), and fast-forwards the local default branch.

## Install

Using the [skills CLI](https://skills.sh):

```bash
npx skills add bstcoc/supervisor-skill
```

Or install manually by copying [`skills/supervisor`](skills/supervisor) into your agent's skills directory:

- **Shared / Agents**: `~/.agents/skills/supervisor`
- **Claude Code**: `~/.claude/skills/supervisor`
- **Gemini / Antigravity**: `~/.gemini/config/skills/supervisor`

## Usage

Start a fresh thread in any project and invoke:

```text
/supervisor
```

or simply ask:

```text
Use the supervisor skill and manage this project.
```

## License

MIT — see [LICENSE](LICENSE).
