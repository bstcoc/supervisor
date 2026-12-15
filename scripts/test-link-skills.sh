#!/usr/bin/env bash
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
export HOME="$tmp/home"
mkdir -p "$tmp/repo/scripts" "$HOME/.gemini/config/skills"
cp "$repo/scripts/link-skills.sh" "$tmp/repo/scripts/"
cp -R "$repo/skills" "$tmp/repo/"
cd "$tmp/repo"

# Upgrade a previous direct link without modifying the shared skill.
source_dir="$PWD/skills/supervisor"
variant="$HOME/.gemini/config/skills/supervisor"
ln -s "$source_dir" "$variant"
scripts/link-skills.sh --antigravity-only
test ! -e "$HOME/.claude"
test ! -e "$HOME/.agents"
scripts/link-skills.sh

cmp "$repo/skills/supervisor/SKILL.md" "$source_dir/SKILL.md"
for client in .claude .agents; do
  test "$HOME/$client/skills/supervisor" -ef "$source_dir"
done
grep -qx 'disable-model-invocation: true' "$source_dir/SKILL.md"
grep -q 'allow_implicit_invocation: false' "$source_dir/agents/openai.yaml"
grep -Fq 'description: Use only when explicitly requested via `/supervisor` or `$supervisor`.' "$variant/SKILL.md"
if grep -q '^disable-model-invocation:' "$variant/SKILL.md"; then
  echo "Antigravity variant is hidden" >&2
  exit 1
fi
diff <(sed -n '/^# Supervisor/,$p' "$source_dir/SKILL.md") <(sed -n '/^# Supervisor/,$p' "$variant/SKILL.md")
cmp "$source_dir/WORKER-BRIEF.md" "$variant/WORKER-BRIEF.md"

test ! -L "$variant"
for file in SKILL.md WORKER-BRIEF.md; do
  test -f "$variant/$file"
  test ! -L "$variant/$file"
  test ! "$variant/$file" -ef "$source_dir/$file"
done

# Adopt an identical manual installation and refresh both files on update.
rm "$variant/.supervisor-managed"
touch "$variant/keep"
scripts/link-skills.sh --antigravity-only
echo 'Updated instructions' >> "$source_dir/SKILL.md"
echo 'Updated brief' >> "$source_dir/WORKER-BRIEF.md"
scripts/link-skills.sh --antigravity-only
grep -qx 'Updated instructions' "$variant/SKILL.md"
cmp "$source_dir/WORKER-BRIEF.md" "$variant/WORKER-BRIEF.md"
test -f "$variant/keep"

# Never overwrite an unrelated local installation.
rm "$variant/.supervisor-managed"
echo 'Local changes' > "$variant/SKILL.md"
if scripts/link-skills.sh --antigravity-only 2>/dev/null; then
  exit 1
fi
grep -qx 'Local changes' "$variant/SKILL.md"
