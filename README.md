# supervisor

[![skills.sh](https://skills.sh/b/bstcoc/supervisor)](https://skills.sh/bstcoc/supervisor)

A project-agnostic agent skill that turns a [T3 Code](https://t3.codes) thread into a **Supervisor** (pure orchestrator) managing worker threads in isolated git worktrees.

## What it does

When invoked at the start of a thread (`/supervisor`), the agent operates strictly as an orchestrator:

- **Keeps its own checkout clean** on the default branch instead of editing code directly.
- **Dispatches parallel worker threads** in isolated worktrees (`t3_thread_launch`), grouped together (`t3_thread_group`), with an explicit `t3_thread_send` callback contract ([`WORKER-BRIEF.md`](./skills/supervisor/WORKER-BRIEF.md)) so workers report back automatically.
- **Reviews every PR before merge** using fresh read-only `research` subagents and posts severity-tagged (`high` / `medium` / `low`) comments on GitHub with `path:line` citations.
- **Gates CI, merges, and syncs**: routes fixes back to workers (`t3_thread_send`), watches required checks (`watch_pull_request`), merges only after green CI and user approval, and fast-forwards the local default branch.
- **Reports concisely**: synthesizes each worker update into 8–12 lines max with verbatim thread links for full details on demand.

Full guide: [`docs/supervisor.md`](./docs/supervisor.md) · Skill source: [`skills/supervisor/SKILL.md`](./skills/supervisor/SKILL.md)

## Installation

Pick one method per agent (installing both a plugin and `skills.sh` installs the skill twice).

<details>
<summary><strong>skills.sh (T3 Code, Antigravity, Cursor, Codex, Claude Code, etc.)</strong></summary>

```bash
npx skills@latest add bstcoc/supervisor
```

To update later:

```bash
npx skills@latest update
```

</details>

<details>
<summary><strong>Claude Code (plugin, auto-updates)</strong></summary>

```bash
claude plugin marketplace add bstcoc/supervisor
claude plugin install supervisor@bstcoc
```

</details>

<details>
<summary><strong>Codex (plugin, auto-updates)</strong></summary>

```bash
codex plugin marketplace add bstcoc/supervisor
codex plugin add supervisor@bstcoc
```

</details>

<details>
<summary><strong>Antigravity</strong></summary>

```bash
npx skills@latest add bstcoc/supervisor -a antigravity
```

Or install globally via symlink into `~/.gemini/config/skills`:

```bash
git clone https://github.com/bstcoc/supervisor.git ~/.local/share/supervisor
mkdir -p ~/.gemini/config/skills
ln -sfn ~/.local/share/supervisor/skills/supervisor ~/.gemini/config/skills/supervisor
```

</details>

<details>
<summary><strong>Local dev via symlinks</strong></summary>

Clone the repository and link directly into `~/.agents/skills`, `~/.claude/skills`, and `~/.gemini/config/skills`:

```bash
./scripts/link-skills.sh
```

A `git pull` keeps the installed skill immediately up to date.

</details>

## Usage

Start a fresh thread in any project and invoke:

```text
/supervisor
```

On Gemini / Antigravity, T3 Code does not expand the skill invocation and the harness hides user-invoked skills, so point the agent at the file instead:

```text
Read the supervisor skill's SKILL.md (in .agents/skills/, ~/.agents/skills/ or ~/.gemini/config/skills/) and follow it.
```

## License

MIT — see [LICENSE](LICENSE).
