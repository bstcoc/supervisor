# Repository Conventions

- Each skill lives in `skills/<name>/` with a `SKILL.md` and, for user-invoked skills (`disable-model-invocation: true`), an `agents/openai.yaml` setting `policy.allow_implicit_invocation: false`.
- Keep `SKILL.md` focused on ordered steps and mandatory invariants; place longer templates or checklists in sibling markdown files (e.g. `WORKER-BRIEF.md`) referenced by pointer from `SKILL.md`.
- Every skill must be listed in `.claude-plugin/plugin.json` (`skills` array), kept in version sync with `.claude-plugin/marketplace.json`, and documented in `docs/<name>.md` and `README.md`.
- Run `node scripts/check-frontmatter.ts` (or `npm run check`) and `npm run typecheck` after any edit to skills, manifests, or scripts.
- Run `scripts/link-skills.sh` to symlink skills directly into `~/.agents/skills`, `~/.claude/skills`, and `~/.gemini/config/skills` for local development.
