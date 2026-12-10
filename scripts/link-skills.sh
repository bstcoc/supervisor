#!/usr/bin/env bash
set -euo pipefail

# Links every skill in this repository into the local harness skill directories:
#   - ~/.agents/skills (Agent Skills standard, Codex, T3 Code)
#   - ~/.claude/skills (Claude Code)
#   - ~/.gemini/config/skills (Antigravity / Gemini)
# Each entry is a symlink into this repo, so a `git pull` keeps skills current.

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
DESTS=("$HOME/.agents/skills" "$HOME/.claude/skills" "$HOME/.gemini/config/skills")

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

    if [ -e "$target" ] && [ ! -L "$target" ]; then
      echo "replacing existing directory $target" >&2
      rm -rf "$target"
    fi

    ln -sfn "$src" "$target"
    echo "linked $name -> $src ($DEST)"
  done
done
