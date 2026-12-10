#!/usr/bin/env node
// Run after `npm run build`. Scans the browser bundle (.next/static) for secrets.
// Fails if any server-only secret VALUE from the environment, or a secret-looking key, appears in client JavaScript.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const dir = ".next/static";
if (!existsSync(dir)) { console.error("No .next/static directory. Run `npm run build` first."); process.exit(2); }
const files = [];
(function walk(d) { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : /\.(js|mjs|json|map)$/.test(n) && files.push(p); } })(dir);

const serverOnly = ["OPENAI_API_KEY", "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY", "DATABASE_URL", "E2E_STUDENT_PASSWORD", "E2E_STUDENT2_PASSWORD", "E2E_LECTURER_PASSWORD", "E2E_LECTURER2_PASSWORD"];
const values = serverOnly.map(k => [k, process.env[k]]).filter(([, v]) => v && v.length >= 8);
const patterns = [
  ["OpenAI-style secret key", /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}/],
  ["Supabase secret key", /\bsb_secret_[A-Za-z0-9_-]{10,}/],
  ["service_role JWT claim", /"role"\s*:\s*"service_role"/],
  ["private key block", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];
const problems = [];
for (const f of files) {
  const text = readFileSync(f, "utf8");
  for (const [name, value] of values) if (text.includes(value)) problems.push(`${f}: contains the value of ${name}`);
  for (const [label, re] of patterns) if (re.test(text)) problems.push(`${f}: matches ${label}`);
}
console.log(`Scanned ${files.length} client files; checked ${values.length} server-only env values and ${patterns.length} patterns.`);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log("No secrets found in the client bundle.");
