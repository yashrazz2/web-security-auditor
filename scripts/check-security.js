#!/usr/bin/env node
const { existsSync, readdirSync, readFileSync, statSync } = require("node:fs");
const { extname, join } = require("node:path");

const TARGET_DIR = process.argv[2] || ".";
const EXTENSIONS = new Set([
  ".html",
  ".js",
  ".mjs",
  ".ts",
  ".tsx",
  ".jsx",
  ".rules",
  ".sql",
  ".json",
]);
const IGNORE_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next"]);

const RULES = [
  {
    name: "Potential XSS via raw innerHTML or dangerouslySetInnerHTML",
    regex: /\.innerHTML\s*=|\.insertAdjacentHTML\s*\(|dangerouslySetInnerHTML/g,
    exts: new Set([".js", ".mjs", ".ts", ".tsx", ".jsx"]),
  },
  {
    name: "Dangerous eval() or new Function() execution",
    regex: /\b(eval|Function)\s*\(/g,
    exts: new Set([".js", ".mjs", ".ts", ".tsx", ".jsx"]),
  },
  {
    name: "Exposed private API key or secret token pattern",
    regex:
      /\b(sk_live_[0-9a-zA-Z]{16,}|rzp_live_[0-9a-zA-Z]{10,}|service_role|BEGIN PRIVATE KEY)\b/g,
    exts: EXTENSIONS,
  },
  {
    name: "Open Firestore wildcard rule (if true)",
    regex: /allow\s+read\s*,\s*write\s*:\s*if\s+true\b/gi,
    exts: new Set([".rules"]),
  },
  {
    name: "Unrestricted wildcard CORS middleware",
    regex: /\bcors\s*\(\s*\)/g,
    exts: new Set([".js", ".mjs", ".ts"]),
  },
  {
    name: "Raw req.body passed directly into DB write (mass assignment risk)",
    regex: /\.(insert|update|create|findOneAndUpdate)\s*\(\s*req\.body\b/g,
    exts: new Set([".js", ".mjs", ".ts"]),
  },
  {
    name: "Disabled TLS certificate verification (NODE_TLS_REJECT_UNAUTHORIZED=0)",
    regex: /NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*['"]?0['"]?/g,
    exts: new Set([".js", ".mjs", ".ts", ".json"]),
  },
];

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    if (IGNORE_DIRS.has(entry)) continue;
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      walk(fullPath, files);
    } else if (EXTENSIONS.has(extname(entry))) {
      files.push(fullPath);
    }
  }
  return files;
}

let issues = 0;

const gitignorePath = join(TARGET_DIR, ".gitignore");
if (existsSync(gitignorePath)) {
  const gi = readFileSync(gitignorePath, "utf8");
  if (!/^\s*\.env\b/m.test(gi)) {
    issues++;
    console.log("[FAIL] .gitignore: Missing .env ignore rule.");
  }
}

for (const file of walk(TARGET_DIR)) {
  const ext = extname(file);
  const content = readFileSync(file, "utf8");
  for (const rule of RULES) {
    if (!rule.exts.has(ext)) continue;
    const matches = content.match(rule.regex);
    if (matches) {
      issues += matches.length;
      console.log(
        "[FAIL] " + file + ": " + rule.name + " (" + matches.length + "x)",
      );
    }
  }
}

if (issues === 0) {
  console.log(
    "[PASS] Zero common security issues or leaked secret patterns found.",
  );
  process.exit(0);
} else {
  console.log("\nTotal security issues flagged: " + issues);
  process.exit(1);
}
