# supervisor

[![skills.sh](https://skills.sh/b/bstcoc/supervisor)](https://skills.sh/bstcoc/supervisor)

A project-agnostic skill for [T3 Code](https://t3.codes) that coordinates specialized agents through native delegation.

## What it does

Start a T3 Code thread with **Gemini 4 Neon** for planning and supervision. See [Usage](#usage) for the Antigravity prompt. The skill keeps your current model and global settings intact.

- **Claude Opus 5.5** handles implementation, tests and fixes in isolated worktrees.
- **GPT-6.3 Astra Medium** independently reviews the exact PR head before merge.
- **GPT-6.3 Astra High** weighs complex unresolved decisions when needed.

T3 delivers worker results automatically. The supervisor checks available models, asks before switching, and keeps independent changes separate. It merges only after your approval, resolved findings and passing checks.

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

In clients that support explicit skill invocation, run:

```text
/supervisor
```

On Gemini / Antigravity, T3 Code does not expand the skill invocation and the harness hides user-invoked skills, so point the agent at the file instead:

```text
Read ~/.gemini/config/skills/supervisor/SKILL.md and follow it for this task.
```

## License

MIT — see [LICENSE](LICENSE).
