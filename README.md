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
<summary><strong>skills.sh (T3 Code, Cursor, Codex, Claude Code, etc.)</strong></summary>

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

The installer copies the skill and worker brief into `~/.gemini/config/skills/supervisor`. This lets Antigravity read them from other projects. The standard skill is hidden from Antigravity’s skill list.

```bash
git clone https://github.com/bstcoc/supervisor.git ~/.local/share/supervisor
~/.local/share/supervisor/scripts/link-skills.sh --antigravity-only
```

To update, run `git pull` in the clone and rerun `./scripts/link-skills.sh --antigravity-only`.

</details>

<details>
<summary><strong>Local development</strong></summary>

From the clone, link the skill for Codex and Claude and install a local copy for Antigravity:

```bash
./scripts/link-skills.sh
```

Rerun the script after pulling changes to regenerate the Antigravity variant. Claude and Codex link directly to the source.

</details>

## Usage

In clients that support explicit skill invocation, run:

```text
/supervisor
```

On Antigravity, try `/supervisor` or `$supervisor` with the dedicated variant. If T3 Code does not expand the command, use this prompt:

```text
Read ~/.gemini/config/skills/supervisor/SKILL.md and follow it for this task.
```

## License

MIT — see [LICENSE](LICENSE).
