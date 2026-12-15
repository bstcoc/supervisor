#!/usr/bin/env bash
set -euo pipefail

# Links every skill in this repository into the local harness skill directories:
#   - ~/.agents/skills (Agent Skills standard, Codex, T3 Code)
#   - ~/.claude/skills (Claude Code)
#   - ~/.gemini/config/skills (Antigravity / Gemini)
# Run again after pulling changes to refresh the generated Antigravity skill.

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
ANTIGRAVITY="$HOME/.gemini/config/skills"
case "${1:-}" in
  "") DESTS=("$HOME/.agents/skills" "$HOME/.claude/skills" "$ANTIGRAVITY") ;;
  --antigravity-only) DESTS=("$ANTIGRAVITY") ;;
  *) echo "usage: $0 [--antigravity-only]" >&2; exit 1 ;;
esac

names=()
srcs=()
while IFS= read -r -d '' skill_md; do
  src="$(dirname "$skill_md")"
  names+=("$(basename "$src")")
  srcs+=("$src")
done < <(find "$REPO/skills" -mindepth 2 -maxdepth 2 -name SKILL.md -print0)

if [ "${#names[@]}" -eq 0 ]; then
  echo "error: no skills found under $REPO/skills" >&2
  exit 1
fi

for DEST in "${DESTS[@]}"; do
  if [ -L "$DEST" ]; then
    resolved="$(readlink -f "$DEST" 2>/dev/null || readlink "$DEST" || true)"
    case "$resolved" in
      "$REPO"|"$REPO"/*)
        echo "error: $DEST is a symlink into this repo ($resolved)." >&2
        exit 1
        ;;
    esac
  fi

  mkdir -p "$DEST"

  for i in "${!names[@]}"; do
    name="${names[$i]}"
    src="${srcs[$i]}"
    target="$DEST/$name"

    if [ "$DEST" = "$ANTIGRAVITY" ] && [ "$name" = supervisor ]; then
      # Claude needs this flag, but Antigravity hides skills that set it.
      # Keep the generated file separate even when target links to the source.
      variant="$REPO/.generated/antigravity/$name"
      mkdir -p "$variant"
      sed -e '2,/^---$/ { ' \
          -e '/^disable-model-invocation: true$/d' \
          -e 's/^description: /description: Use only when explicitly requested via `\/supervisor` or `$supervisor`. /' \
          -e '}' "$src/SKILL.md" > "$variant/SKILL.md"
      ln -sfn "$src/WORKER-BRIEF.md" "$variant/WORKER-BRIEF.md"
      src="$variant"
    fi

    if [ -e "$target" ] && [ ! -L "$target" ]; then
      echo "error: move the existing $target aside before linking" >&2
      exit 1
    fi

    ln -sfn "$src" "$target"
    echo "linked $name -> $src ($DEST)"
  done
done
