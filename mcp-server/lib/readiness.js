import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

/**
 * Environment readiness facts for QA. Read-only. No guessing: every field comes from files or env.
 * The agent still decides. This tool gives the facts and a suggested plan.
 */

const CI_ENV = ['CI', 'GITHUB_ACTIONS', 'GITLAB_CI', 'BUILDKITE', 'CIRCLECI', 'TF_BUILD', 'AI_SYSTEM_HEADLESS'];

const DOC_EXT = /\.(md|mdx|txt|rst|adoc|png|jpe?g|gif|svg|webp|ico|pdf)$/i;
const DOC_DIR = /^(docs?|ai-system|\.ai-system|checkpoints|summaries)\//i;
const CONFIG_EXT = /\.(json|ya?ml|toml|ini|cfg|properties)$/i;
const CODE_EXT = /\.(c|cc|cpp|cs|css|scss|less|go|h|hpp|html|java|js|jsx|kt|mjs|cjs|php|py|rb|rs|sql|svelte|swift|ts|tsx|vue)$/i;
// UI files trigger protocols/ui-quality-gate.md. Markup, styles and components count;
// pure data or config files under docs do not.
const UI_EXT = /\.(css|scss|less|html|htm|jsx|tsx|vue|svelte|astro|svg)$/i;
const CROSS_CUTTING = [
  /(^|\/)package\.json$/, /(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|poetry\.lock|uv\.lock|composer\.lock|Cargo\.lock|go\.sum)$/,
  /(^|\/)tsconfig[^/]*\.json$/, /(^|\/)(vite|webpack|rollup|next|nuxt|astro|svelte|vitest|jest|playwright|cypress)\.config\.[cm]?[jt]s$/,
  /(^|\/)(angular|nx|turbo|project)\.json$/, /(^|\/)(pom\.xml|build\.gradle(\.kts)?|settings\.gradle(\.kts)?|Cargo\.toml|go\.mod|composer\.json|pyproject\.toml|requirements[^/]*\.txt|Pipfile)$/,
  /(^|\/)Dockerfile[^/]*$/, /(^|\/)docker-compose[^/]*\.ya?ml$/, /^\.github\/workflows\//, /(^|\/)migrations?\//i,
  /(^|\/)prisma\/schema\.prisma$/, /(^|\/)\.env[^/]*$/, /\.(sln|csproj)$/,
];

function exists(...p) { return fs.existsSync(path.join(...p)); }
function readJson(file) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } }
function nonEmptyDir(dir) { try { return fs.readdirSync(dir).length > 0; } catch { return false; } }

export function classifyChange(paths) {
  const list = (paths || []).map((p) => p.replace(/\\/g, '/')).filter(Boolean);
  if (list.length === 0) return { tier: null, reason: 'No changed files known. Plan for tier 2 until you know.' };
  if (list.every((p) => DOC_EXT.test(p) || DOC_DIR.test(p))) {
    return { tier: 0, reason: 'Docs, text or images only.' };
  }
  const cross = list.find((p) => CROSS_CUTTING.some((re) => re.test(p)));
  if (cross) return { tier: 3, reason: `Cross-cutting file changed: ${cross}` };
  const code = list.filter((p) => CODE_EXT.test(p) && !DOC_DIR.test(p));
  const topDirs = new Set(code.map((p) => p.split('/')[0]));
  if (topDirs.size >= 3 || code.length >= 15) {
    return { tier: 3, reason: `Wide change: ${code.length} code files in ${topDirs.size} top-level folders.` };
  }
  if (code.length === 0 && list.every((p) => CONFIG_EXT.test(p) || DOC_EXT.test(p) || DOC_DIR.test(p))) {
    return { tier: 1, reason: 'Config or data files only.' };
  }
  return { tier: 2, reason: `Code change: ${code.length} file(s).` };
}

function changedFromGit(root) {
  try {
    const run = (args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const status = run(['status', '--porcelain']).split('\n').map((l) => l.slice(3).trim()).filter(Boolean);
    const diff = run(['diff', '--name-only', 'HEAD']).split('\n').filter(Boolean);
    return [...new Set([...status, ...diff])].map((p) => p.replace(/^"|"$/g, ''));
  } catch {
    return [];
  }
}

function nodeStack(dir) {
  const pkg = readJson(path.join(dir, 'package.json'));
  if (!pkg) return null;
  let pm = 'npm';
  let install = 'npm install';
  if (exists(dir, 'pnpm-lock.yaml')) { pm = 'pnpm'; install = 'pnpm install --frozen-lockfile'; }
  else if (exists(dir, 'yarn.lock')) { pm = 'yarn'; install = exists(dir, '.yarnrc.yml') ? 'yarn install --immutable' : 'yarn install --frozen-lockfile'; }
  else if (exists(dir, 'bun.lockb') || exists(dir, 'bun.lock')) { pm = 'bun'; install = 'bun install --frozen-lockfile'; }
  else if (exists(dir, 'package-lock.json') || exists(dir, 'npm-shrinkwrap.json')) { pm = 'npm'; install = 'npm ci'; }
  const run = (name) => (pm === 'yarn' ? `yarn ${name}` : `${pm} run ${name}`);
  const scripts = pkg.scripts || {};
  const pick = (...names) => names.find((n) => scripts[n]);
  const gates = {};
  const lint = pick('lint');
  const typecheck = pick('typecheck', 'type-check', 'check-types', 'tsc');
  const build = pick('build');
  const test = pick('test:unit', 'test');
  const e2e = pick('test:e2e', 'e2e');
  if (lint) gates.lint = run(lint);
  if (typecheck) gates.typecheck = run(typecheck);
  if (build) gates.build = run(build);
  if (test) gates.test = run(test);
  if (e2e) gates.e2e = run(e2e);
  const hints = [];
  if (pkg.packageManager) hints.push(`packageManager: ${pkg.packageManager} (run \`corepack enable\` first)`);
  if (pkg.engines && pkg.engines.node) hints.push(`engines.node: ${pkg.engines.node}`);
  if (exists(dir, '.nvmrc')) hints.push('.nvmrc present');
  const workspace = Boolean(pkg.workspaces) || exists(dir, 'pnpm-workspace.yaml');
  return {
    name: 'node', root: dir, packageManager: pm, installCommand: install,
    installed: nonEmptyDir(path.join(dir, 'node_modules')), workspace, gates, hints,
    hasLockfile: install !== 'npm install',
  };
}

function pythonStack(dir) {
  const has = (f) => exists(dir, f);
  if (!(has('pyproject.toml') || has('requirements.txt') || has('Pipfile') || has('uv.lock') || has('poetry.lock'))) return null;
  let install = 'pip install -r requirements.txt';
  let pm = 'pip';
  if (has('uv.lock')) { pm = 'uv'; install = 'uv sync --frozen'; }
  else if (has('poetry.lock')) { pm = 'poetry'; install = 'poetry install --no-interaction'; }
  else if (has('Pipfile')) { pm = 'pipenv'; install = 'pipenv sync'; }
  else if (!has('requirements.txt')) install = 'pip install -e .';
  const gates = {};
  const pyproject = has('pyproject.toml') ? fs.readFileSync(path.join(dir, 'pyproject.toml'), 'utf8') : '';
  if (has('pytest.ini') || /\[tool\.pytest/.test(pyproject) || exists(dir, 'tests')) gates.test = 'pytest -q';
  if (/\[tool\.ruff/.test(pyproject) || has('ruff.toml')) gates.lint = 'ruff check .';
  return {
    name: 'python', root: dir, packageManager: pm, installCommand: install,
    installed: exists(dir, '.venv') || exists(dir, 'venv'), workspace: false, gates, hints: [], hasLockfile: pm !== 'pip',
  };
}

function simpleStack(dir, name, markers, install, gates, installedCheck) {
  if (!markers.some((m) => (m.startsWith('*.') ? fs.readdirSync(dir).some((f) => f.endsWith(m.slice(1))) : exists(dir, m)))) return null;
  return { name, root: dir, packageManager: name, installCommand: install, installed: installedCheck(), workspace: false, gates, hints: [], hasLockfile: true };
}

export function detectStacks(root) {
  const stacks = [];
  const add = (s) => { if (s) stacks.push(s); };
  add(nodeStack(root));
  add(pythonStack(root));
  add(simpleStack(root, 'java-maven', ['pom.xml'], 'mvn -B -ntp dependency:go-offline', { build: 'mvn -B -ntp -DskipTests package', test: 'mvn -B -ntp test' }, () => null));
  add(simpleStack(root, 'java-gradle', ['gradlew', 'build.gradle', 'build.gradle.kts'], './gradlew --no-daemon dependencies', { build: './gradlew --no-daemon build -x test', test: './gradlew --no-daemon test' }, () => null));
  add(simpleStack(root, 'dotnet', ['*.sln', '*.csproj'], 'dotnet restore', { build: 'dotnet build --no-restore', test: 'dotnet test --no-build' }, () => exists(root, 'obj')));
  add(simpleStack(root, 'php-composer', ['composer.json'], 'composer install --no-interaction --prefer-dist', { test: exists(root, 'vendor', 'bin', 'phpunit') ? 'vendor/bin/phpunit' : 'composer test' }, () => nonEmptyDir(path.join(root, 'vendor'))));
  add(simpleStack(root, 'go', ['go.mod'], 'go mod download', { build: 'go build ./...', test: 'go test ./...', lint: 'go vet ./...' }, () => null));
  add(simpleStack(root, 'rust', ['Cargo.toml'], 'cargo fetch --locked', { build: 'cargo build --locked', test: 'cargo test --locked' }, () => exists(root, 'target')));
  return stacks;
}

const GATES_BY_TIER = {
  0: [],
  1: ['lint'],
  2: ['lint', 'typecheck', 'build', 'test'],
  3: ['lint', 'typecheck', 'build', 'test', 'e2e'],
};

/**
 * @param {string} root project root
 * @param {string[]|undefined} changedPaths relative paths; when missing, read git status
 */
export function detectEnvironment(root, changedPaths) {
  const signals = CI_ENV.filter((k) => process.env[k]);
  const headless = signals.length > 0;
  const changed = changedPaths && changedPaths.length ? changedPaths : changedFromGit(root);
  const change = classifyChange(changed);
  const planningTier = change.tier === null ? 2 : change.tier;
  const stacks = detectStacks(root);
  const wanted = GATES_BY_TIER[planningTier];

  const plan = stacks.map((s) => ({
    stack: s.name,
    installNeeded: planningTier >= 2 && s.installed === false,
    installCommand: s.installCommand,
    gates: wanted.filter((g) => s.gates[g]).map((g) => ({
      gate: g,
      command: s.gates[g],
      note: g === 'e2e' ? 'Run only if it works headless (no external service). Otherwise mark not-applicable with the reason.' : undefined,
    })),
  }));

  const profile = ['ai-system', '.ai-system']
    .map((d) => path.join(root, d, 'testing', 'qa-profile.md'))
    .find((p) => fs.existsSync(p));

  const notes = [];
  const uiPaths = changed.filter((p) => UI_EXT.test(p));
  const ui = uiPaths.length > 0;
  if (ui) notes.push('UI files changed: run protocols/ui-quality-gate.md. State the mode (live or static) in the report.');
  if (profile) notes.push('testing/qa-profile.md exists: its commands win over the guesses below.');
  if (!stacks.length) notes.push('No known stack detected. Look for the build and test commands yourself and write them to testing/qa-profile.md.');
  if (headless) notes.push('Headless session. Nobody can answer questions. Restore dependencies and run the gates without asking.');
  if (planningTier >= 2 && stacks.some((s) => s.installed === false)) {
    notes.push('Dependencies are not installed. Restoring them from the lockfile is not a dependency change. Do it before the gates.');
  }
  for (const s of stacks) for (const h of s.hints) notes.push(`${s.name}: ${h}`);

  return {
    headless, signals, change: { ...change, files: changed.length, planningTier },
    ui,
    uiFiles: uiPaths,
    stacks: stacks.map(({ name, root: r, packageManager, installCommand, installed, workspace, gates, hasLockfile }) =>
      ({ name, root: r, packageManager, installCommand, installed, workspace, gates, hasLockfile })),
    plan, qaProfile: profile ? path.relative(root, profile) : null, notes,
    statusWords: ['passed', 'failed', 'not-applicable(reason)', 'blocked(cause + what you tried)'],
    protocol: 'protocols/environment-readiness.md',
    uiProtocol: 'protocols/ui-quality-gate.md',
  };
}
