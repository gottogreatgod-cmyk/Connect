import fs from "node:fs";
import path from "node:path";

const roots = ["src/app/api", "src/lib", "src/engine"];
const extensions = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
const forbidden = [
  { label: "legacy z-ai SDK import", pattern: /(?:from\s*|import\s*\()(["'])z-ai-web-dev-sdk\1/g },
  { label: "legacy ZAI client construction", pattern: /\bZAI\.create\s*\(/g },
  { label: "cached legacy ZAI instance", pattern: /__zai(?:Media)?Instance/g },
  { label: "direct OpenAI SDK client", pattern: /\bnew\s+OpenAI\s*\(/g },
  { label: "direct Anthropic SDK client", pattern: /\bnew\s+Anthropic\s*\(/g },
  { label: "direct Google Generative AI client", pattern: /\bnew\s+GoogleGenerativeAI\s*\(/g },
  { label: "hard-coded OpenAI provider endpoint", pattern: /https?:\/\/api\.openai\.com\//g },
  { label: "hard-coded Anthropic provider endpoint", pattern: /https?:\/\/api\.anthropic\.com\//g },
];

const matches = [];

function walk(directory) {
  if (!fs.existsSync(directory)) {
    matches.push({ file: directory, reason: "required source root is missing" });
    return;
  }
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".next", "dist", "build"].includes(entry.name)) continue;
      walk(full);
      continue;
    }
    if (!entry.isFile() || !extensions.has(path.extname(entry.name))) continue;
    const source = fs.readFileSync(full, "utf8");
    for (const rule of forbidden) {
      rule.pattern.lastIndex = 0;
      let match;
      while ((match = rule.pattern.exec(source)) !== null) {
        const line = source.slice(0, match.index).split("\n").length;
        matches.push({ file: full, line, reason: rule.label });
        if (match[0].length === 0) rule.pattern.lastIndex++;
      }
    }
  }
}

for (const root of roots) walk(root);

if (matches.length) {
  process.stderr.write("Survibe gateway boundary violations:\n");
  for (const item of matches) {
    process.stderr.write(" - " + item.file + (item.line ? ":" + item.line : "") + ": " + item.reason + "\n");
  }
  process.exitCode = 1;
} else {
  process.stdout.write("Survibe gateway boundary passed: no direct provider SDKs or provider clients in server execution source.\n");
}
