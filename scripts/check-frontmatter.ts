import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

interface Frontmatter {
  name?: string;
  description?: string;
  "disable-model-invocation"?: string;
  [key: string]: string | undefined;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const root = resolve(import.meta.dirname, "..");
const errors: string[] = [];

function parseFrontmatter(content: string): Frontmatter | null {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const body = match?.[1];
  if (body === undefined) return null;

  const fields: Frontmatter = {};
  for (const line of body.split(/\r?\n/)) {
    const m = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (m?.[1] !== undefined && m[2] !== undefined) {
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
    errors.push(
      `skills/${folder}/SKILL.md: frontmatter name "${fm.name}" does not match folder "${folder}"`,
    );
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
        errors.push(
          `skills/${folder}/agents/openai.yaml: expected policy.allow_implicit_invocation: false`,
        );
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
  const rawPlugin: unknown = JSON.parse(readFileSync(pluginPath, "utf8"));
  const rawMarketplace: unknown = JSON.parse(readFileSync(marketplacePath, "utf8"));

  if (!isPlainObject(rawPlugin)) {
    errors.push(".claude-plugin/plugin.json must be a JSON object");
  }
  if (!isPlainObject(rawMarketplace)) {
    errors.push(".claude-plugin/marketplace.json must be a JSON object");
  }

  if (isPlainObject(rawPlugin) && isPlainObject(rawMarketplace)) {
    const pluginName =
      typeof rawPlugin.name === "string" && rawPlugin.name.trim() !== ""
        ? rawPlugin.name
        : null;
    if (!pluginName) {
      errors.push(".claude-plugin/plugin.json is missing a non-empty name string");
    }

    const pluginVersion =
      typeof rawPlugin.version === "string" && rawPlugin.version.trim() !== ""
        ? rawPlugin.version
        : null;
    if (!pluginVersion) {
      errors.push(".claude-plugin/plugin.json is missing a non-empty version string");
    }

    const declaredSkillDirs = new Set<string>();
    if (!Array.isArray(rawPlugin.skills)) {
      errors.push(".claude-plugin/plugin.json is missing a skills array");
    } else {
      for (const rel of rawPlugin.skills) {
        if (typeof rel !== "string" || rel.trim() === "") {
          errors.push(".claude-plugin/plugin.json skills array contains a non-string or empty entry");
          continue;
        }
        const dir = resolve(root, rel);
        declaredSkillDirs.add(dir);
        if (!existsSync(join(dir, "SKILL.md"))) {
          errors.push(`.claude-plugin/plugin.json lists "${rel}" but ${rel}/SKILL.md does not exist`);
        }
      }
    }

    for (const folder of skillFolders) {
      if (!declaredSkillDirs.has(join(skillsDir, folder))) {
        errors.push(`skills/${folder} is missing from .claude-plugin/plugin.json skills array`);
      }
    }

    if (!Array.isArray(rawMarketplace.plugins)) {
      errors.push(".claude-plugin/marketplace.json is missing a plugins array");
    } else if (pluginName) {
      const mpPlugin = rawMarketplace.plugins.find(
        (entry): entry is Record<string, unknown> =>
          isPlainObject(entry) && entry.name === pluginName,
      );
      if (!mpPlugin) {
        errors.push(`.claude-plugin/marketplace.json is missing plugin entry "${pluginName}"`);
      } else if (pluginVersion && mpPlugin.version !== pluginVersion) {
        errors.push(
          `Version mismatch: plugin.json (${pluginVersion}) !== marketplace.json (${String(mpPlugin.version)})`,
        );
      }
    }
  }
} catch (err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  errors.push(`Plugin manifest error: ${message}`);
}

if (errors.length > 0) {
  for (const err of errors) console.error(`ERROR: ${err}`);
  process.exit(1);
}

console.log(`OK: validated ${skillFolders.length} skill(s) and plugin manifests.`);
