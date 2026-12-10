import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const errors = [];

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (m) {
      fields[m[1]] = m[2].replace(/^["']|["']$/g, "").trim();
    }
  }
  return fields;
}

const skillsDir = join(root, "skills");
const skillFolders = readdirSync(skillsDir).filter((entry) =>
  statSync(join(skillsDir, entry)).isDirectory(),
);

if (skillFolders.length === 0) {
  errors.push("No skill directories found under skills/.");
}

for (const folder of skillFolders) {
  const skillPath = join(skillsDir, folder, "SKILL.md");
  if (!existsSync(skillPath)) {
    errors.push(`Missing SKILL.md in skills/${folder}`);
    continue;
  }

  const content = readFileSync(skillPath, "utf8");
  const fm = parseFrontmatter(content);
  if (!fm) {
    errors.push(`skills/${folder}/SKILL.md is missing YAML frontmatter`);
    continue;
  }

  if (fm.name !== folder) {
    errors.push(`skills/${folder}/SKILL.md: frontmatter name "${fm.name}" does not match folder "${folder}"`);
  }

  if (!fm.description || fm.description.length < 10) {
    errors.push(`skills/${folder}/SKILL.md: frontmatter description is missing or too short`);
  }

  const openaiYamlPath = join(skillsDir, folder, "agents", "openai.yaml");
  if (fm["disable-model-invocation"] === "true") {
    if (!existsSync(openaiYamlPath)) {
      errors.push(`skills/${folder}: disable-model-invocation is true, expected agents/openai.yaml`);
    } else {
      const yaml = readFileSync(openaiYamlPath, "utf8");
      if (!/allow_implicit_invocation:\s*false/.test(yaml)) {
        errors.push(`skills/${folder}/agents/openai.yaml: expected policy.allow_implicit_invocation: false`);
      }
    }
  }
  if (!existsSync(join(root, "docs", `${folder}.md`))) {
    errors.push(`Missing docs/${folder}.md for skill "${folder}"`);
  }
}

const pluginPath = join(root, ".claude-plugin", "plugin.json");
const marketplacePath = join(root, ".claude-plugin", "marketplace.json");

try {
  const plugin = JSON.parse(readFileSync(pluginPath, "utf8"));
  const marketplace = JSON.parse(readFileSync(marketplacePath, "utf8"));

  if (typeof plugin.version !== "string" || plugin.version.trim() === "") {
    errors.push(".claude-plugin/plugin.json is missing a non-empty version string");
  }

  const declaredSkillDirs = new Set();
  for (const rel of plugin.skills ?? []) {
    const dir = resolve(root, rel);
    declaredSkillDirs.add(dir);
    if (!existsSync(join(dir, "SKILL.md"))) {
      errors.push(`.claude-plugin/plugin.json lists "${rel}" but ${rel}/SKILL.md does not exist`);
    }
  }

  for (const folder of skillFolders) {
    if (!declaredSkillDirs.has(join(skillsDir, folder))) {
      errors.push(`skills/${folder} is missing from .claude-plugin/plugin.json skills array`);
    }
  }

  const mpPlugin = (marketplace.plugins ?? []).find((p) => p.name === plugin.name);
  if (!mpPlugin) {
    errors.push(`.claude-plugin/marketplace.json is missing plugin entry "${plugin.name}"`);
  } else if (mpPlugin.version !== plugin.version) {
    errors.push(`Version mismatch: plugin.json (${plugin.version}) !== marketplace.json (${mpPlugin.version})`);
  }
} catch (err) {
  errors.push(`Plugin manifest error: ${err.message}`);
}

if (errors.length > 0) {
  for (const err of errors) console.error(`ERROR: ${err}`);
  process.exit(1);
}

console.log(`OK: validated ${skillFolders.length} skill(s) and plugin manifests.`);
