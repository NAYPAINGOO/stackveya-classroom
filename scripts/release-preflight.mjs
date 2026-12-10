import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const sourceOnly = process.argv.includes('--source-only');
const failures = [];
const warnings = [];
const requiredFiles = [
  'supabase/migrations/0001_initial_schema.sql',
  'supabase/migrations/0002_learning_workflows.sql',
  'supabase/migrations/0003_ai_codelab.sql',
  'supabase/migrations/0004_launch_portfolio.sql',
  'supabase/migrations/0005_learning_platform.sql',
  'supabase/migrations/0006_classroom_workflows.sql',
  'supabase/tests/0006_classroom_scenarios.sql',
  'supabase/tests/0007_project_types_scenarios.sql',
  'src/app/playground/actions.ts',
  'docs/SUPABASE_E2E_REPORT.md',
  'scripts/check-client-bundle.mjs',
  'src/content/tool-integrations.ts',
  'src/content/website-types.ts',
  'docs/TOOL_PLAYGROUND.md',
  'docs/VIDEO_VERIFICATION_REPORT.md',
  'supabase/seed/seed.sql',
  'docs/SETUP_SUPABASE.md',
  'docs/DEPLOYMENT.md',
];

for (const file of requiredFiles) {
  if (!existsSync(resolve(root, file))) failures.push(`Missing required release file: ${file}`);
}

const nodeMajor = Number(process.versions.node.split('.')[0]);
if (nodeMajor < 22) failures.push(`Node.js 22+ is required; current version is ${process.versions.node}.`);

const envPath = resolve(root, '.env.local');
const envText = existsSync(envPath) ? readFileSync(envPath, 'utf8') : '';
const env = Object.fromEntries(envText.split(/\r?\n/).flatMap((line) => {
  const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
  return match ? [[match[1], match[2].replace(/^(['"])(.*)\1$/, '$2')]] : [];
}));

if (!sourceOnly) {
  for (const key of ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'APP_URL']) {
    if (!(env[key] || process.env[key])) failures.push(`Set ${key} in .env.local before running the authenticated application.`);
  }
}

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
if (supabaseUrl && !sourceOnly) {
  try {
    const parsed = new URL(supabaseUrl);
    if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost') failures.push('Supabase URL must use HTTPS outside localhost.');
    if (parsed.username || parsed.password || parsed.search || parsed.hash) failures.push('Supabase URL must not contain credentials, query parameters or a fragment.');
  } catch {
    failures.push('NEXT_PUBLIC_SUPABASE_URL is not a valid absolute URL.');
  }
}

const appUrl = env.APP_URL || process.env.APP_URL;
if (appUrl && !sourceOnly) {
  try {
    const parsed = new URL(appUrl);
    if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost') failures.push('APP_URL must use HTTPS outside localhost.');
    if (parsed.username || parsed.password || parsed.search || parsed.hash) failures.push('APP_URL must be an origin only, without credentials, path, query or fragment.');
    if (parsed.pathname !== '/') failures.push('APP_URL must not include a path; use only the application origin.');
  } catch {
    failures.push('APP_URL is not a valid absolute URL.');
  }
}

const publishableKey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!sourceOnly && publishableKey && /(service_role|secret)/i.test(publishableKey)) {
  failures.push('A Supabase secret/service-role key was placed in the public publishable-key variable. Replace it with the publishable/anon key.');
}
for (const key of [...Object.keys(env), ...Object.keys(process.env)]) {
  if (/^NEXT_PUBLIC_.*(OPENAI|SERVICE_ROLE|SECRET)/i.test(key)) {
    failures.push(`${key} must not expose a provider, service-role or secret credential to the browser.`);
  }
}
if (!(env.OPENAI_API_KEY || process.env.OPENAI_API_KEY)) warnings.push('OPENAI_API_KEY is not configured; rule-based and template workflows should remain available, while AI-only actions will be disabled.');
const maxMb = env.NEXT_PUBLIC_EVIDENCE_MAX_MB || process.env.NEXT_PUBLIC_EVIDENCE_MAX_MB;
if (maxMb && !(Number(maxMb) >= 1 && Number(maxMb) <= 25)) failures.push('NEXT_PUBLIC_EVIDENCE_MAX_MB must be a number from 1 to 25 (the storage bucket hard limit is 25 MB).');
if (!(env.NEXT_PUBLIC_CONTACT_EMAIL || process.env.NEXT_PUBLIC_CONTACT_EMAIL)) warnings.push('NEXT_PUBLIC_CONTACT_EMAIL is not set; guests reporting broken videos are asked to sign in or tell their lecturer.');
if (!existsSync(resolve(root, 'package-lock.json'))) warnings.push('package-lock.json is missing. Run npm install once and commit the lockfile so CI can use npm ci.');
if (!existsSync(resolve(root, 'node_modules'))) warnings.push('Dependencies are not installed. Run npm install before starting the app.');

console.log('StackVeya release preflight');
console.log(`Node.js: ${process.versions.node}`);
console.log(`Mode: ${sourceOnly ? 'source-only' : 'local release configuration'}`);
console.log(`Environment file: ${existsSync(envPath) ? '.env.local found' : '.env.local not found'}`);
console.log(`Required source files: ${requiredFiles.length} checked`);
for (const warning of warnings) console.warn(`WARNING: ${warning}`);
for (const failure of failures) console.error(`FAIL: ${failure}`);
if (failures.length) {
  console.error(`\nPreflight failed with ${failures.length} issue(s).`);
  process.exit(1);
}
console.log(`\nPreflight passed. This validates ${sourceOnly ? 'source files and Node.js only' : 'local configuration and release files only'}; it does not test Supabase, OpenAI, browser flows or deployment.`);
