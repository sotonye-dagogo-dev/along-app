import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import {
  checkSystemHealth,
  getOrientation,
  listCommands,
  listEvals,
  listSkills,
  resolveKitPaths,
  safeJoin,
  searchRepairSystem,
} from '../lib/kit.js';
import { createAiSystemMcpServer } from '../lib/server.js';
import { getDesignGuidance, searchDesignData } from '../lib/design.js';
import { classifyChange, detectEnvironment } from '../lib/readiness.js';
import { checkText, checkWritingStandard } from '../lib/writing.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_ROOT = path.resolve(__dirname, '..', '..');

test('resolveKitPaths detects template repo and lists v4 artifacts', () => {
  const paths = resolveKitPaths(TEMPLATE_ROOT);
  assert.equal(paths.mode, 'template');
  assert.ok(paths.aiContextPath);
  assert.ok(paths.adaptersDir);
  assert.ok(paths.programHubDir);

  const commands = listCommands(paths);
  assert.equal(commands.length, 17);

  const skills = listSkills(paths, true);
  assert.equal(skills.core.length, 9);
  assert.equal(skills.packs.length, 12);

  const evals = listEvals(paths);
  assert.equal(evals.length, 17);
});

test('safeJoin blocks directory traversal', () => {
  assert.throws(() => safeJoin(TEMPLATE_ROOT, '../outside.txt'), /Path traversal rejected/);
});

test('searchRepairSystem ranks org-derived repair seeds accurately', () => {
  const paths = resolveKitPaths(TEMPLATE_ROOT);

  const prMatches = searchRepairSystem(paths, 'PR opened against main instead of develop');
  assert.ok(prMatches.length > 0);
  assert.equal(prMatches[0].source, 'repair-seeds/github-actions-pr-against-main.md');

  const dbMatches = searchRepairSystem(paths, 'P2022 column does not exist drizzle journal');
  assert.ok(dbMatches.length > 0);
  assert.equal(dbMatches[0].source, 'repair-seeds/orm-schema-drift-and-migrations.md');

  const payMatches = searchRepairSystem(paths, 'PaystackPop undefined kobo webhook');
  assert.ok(payMatches.length > 0);
  assert.equal(payMatches[0].source, 'repair-seeds/payments-and-webhooks-idempotency.md');
});

test('getOrientation returns Tier 1 or compact profile plus index/state.md', () => {
  const paths = resolveKitPaths(TEMPLATE_ROOT);
  const full = getOrientation(paths, false);
  assert.equal(full.compact, false);
  assert.ok(full.documents.some((d) => d.name === 'protocols/context-tiering.md' && d.content));
  assert.ok(full.documents.some((d) => d.name === 'index/state.md' && d.content));

  const compact = getOrientation(paths, true);
  assert.equal(compact.compact, true);
  assert.ok(compact.documents.some((d) => d.name === 'protocols/small-model-profile.md' && d.content));
});

test('checkSystemHealth flags violations in a broken fixture and passes on template', () => {
  const paths = resolveKitPaths(TEMPLATE_ROOT);
  const health = checkSystemHealth(paths);
  assert.equal(health.ok, true, `Unexpected findings: ${JSON.stringify(health.findings)}`);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-sys-bad-'));
  try {
    fs.mkdirSync(path.join(tmpDir, 'ai-system', 'commands'), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, 'ai-system', 'index'), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, 'ai-system', 'protocols'), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, 'integrations', 'adapters'), { recursive: true });

    fs.writeFileSync(
      path.join(tmpDir, 'ai-system', 'index', 'state.md'),
      Array.from({ length: 35 }, (_, i) => `line ${i}`).join('\n')
    );
    fs.writeFileSync(
      path.join(tmpDir, 'ai-system', 'commands', 'bad.md'),
      '# Bad Command\nNo contract or stop lines\n'
    );
    fs.writeFileSync(
      path.join(tmpDir, 'integrations', 'adapters', 'AGENTS.md'),
      Array.from({ length: 25 }, () => 'copied rule').join('\n')
    );

    const badPaths = resolveKitPaths(tmpDir);
    const badHealth = checkSystemHealth(badPaths);
    assert.equal(badHealth.ok, false);
    const checks = new Set(badHealth.findings.map((f) => f.check));
    assert.ok(checks.has('index-state'));
    assert.ok(checks.has('command-contract'));
    assert.ok(checks.has('adapter-drift'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('MCP InMemoryTransport exposes tools, prompts, and resources', async () => {
  const { server } = createAiSystemMcpServer(TEMPLATE_ROOT);
  const client = new Client({ name: 'test-client', version: '1.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

  const tools = await client.listTools();
  const toolNames = tools.tools.map((t) => t.name);
  assert.ok(toolNames.includes('get_orientation'));
  assert.ok(toolNames.includes('search_repair_system'));
  assert.ok(toolNames.includes('check_system_health'));
  assert.ok(toolNames.includes('get_pack'));
  assert.ok(toolNames.includes('detect_environment'));
  assert.ok(toolNames.includes('check_writing_standard'));
  assert.ok(toolNames.includes('get_design_guidance'));
  assert.ok(toolNames.includes('search_design_data'));

  const packRes = await client.callTool({ name: 'get_pack', arguments: { pack: 'python-data' } });
  const packData = JSON.parse(packRes.content[0].text);
  assert.equal(packData.pack, 'python-data');
  assert.equal(packData.skills.length, 2);

  const prompts = await client.listPrompts();
  assert.ok(prompts.prompts.some((p) => p.name === 'execute-feature'));

  const promptResult = await client.getPrompt({
    name: 'execute-feature',
    arguments: { directive: 'Test directive' },
  });
  assert.ok(promptResult.messages[0].content.text.includes('Directive: Test directive'));

  const resources = await client.listResources();
  assert.ok(resources.resources.some((r) => r.uri === 'ai-system://protocols/entry-protocol.md'));

  const readRes = await client.readResource({ uri: 'ai-system://protocols/small-model-profile.md' });
  assert.ok(readRes.contents[0].text.includes('Small-Model Compact Profile'));

  await client.close();
  await server.close();
});
test('MCP StdioClientTransport boots index.js cleanly over stdio', async () => {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [path.join(TEMPLATE_ROOT, 'mcp-server', 'index.js'), '--root', TEMPLATE_ROOT],
  });
  const client = new Client({ name: 'stdio-test', version: '1.0.0' });
  await client.connect(transport);

  const healthRes = await client.callTool({ name: 'check_system_health', arguments: {} });
  const health = JSON.parse(healthRes.content[0].text);
  assert.equal(health.ok, true);
  assert.equal(health.summary.commandsChecked, 17);

  await client.close();
});

test('resolveKitPaths accepts a dotted .ai-system project folder', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-system-dot-'));
  fs.mkdirSync(path.join(root, '.ai-system'));
  fs.writeFileSync(path.join(root, 'ai-context.md'), '# ctx\n');
  const paths = resolveKitPaths(root);
  assert.equal(paths.mode, 'project');
  assert.equal(path.basename(paths.aiSystemDir), '.ai-system');
});

function tempProject(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-system-env-'));
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
  return root;
}

test('classifyChange picks the tier from the changed files', () => {
  assert.equal(classifyChange(['README.md', 'docs/guide.md']).tier, 0);
  assert.equal(classifyChange(['config/app.json']).tier, 1);
  assert.equal(classifyChange(['src/app/a.ts']).tier, 2);
  assert.equal(classifyChange(['src/a.ts', 'package.json']).tier, 3);
  assert.equal(classifyChange(['a/x.ts', 'b/y.ts', 'c/z.ts']).tier, 3);
  assert.equal(classifyChange([]).tier, null);
});

test('detectEnvironment: missing node_modules in a pnpm project means restore first', () => {
  const root = tempProject({
    'package.json': JSON.stringify({ name: 'x', scripts: { lint: 'eslint .', build: 'tsc -b', test: 'vitest run' } }),
    'pnpm-lock.yaml': 'lockfileVersion: 9\n',
  });
  const env = detectEnvironment(root, ['src/a.ts']);
  assert.equal(env.change.planningTier, 2);
  const node = env.stacks.find((s) => s.name === 'node');
  assert.equal(node.packageManager, 'pnpm');
  assert.equal(node.installed, false);
  assert.equal(node.installCommand, 'pnpm install --frozen-lockfile');
  const plan = env.plan.find((p) => p.stack === 'node');
  assert.equal(plan.installNeeded, true);
  assert.deepEqual(plan.gates.map((g) => g.gate), ['lint', 'build', 'test']);
});

test('detectEnvironment: docs-only change needs no install and no gates', () => {
  const root = tempProject({
    'package.json': JSON.stringify({ scripts: { build: 'x', test: 'y' } }),
    'package-lock.json': '{}',
  });
  const env = detectEnvironment(root, ['README.md']);
  assert.equal(env.change.planningTier, 0);
  const plan = env.plan.find((p) => p.stack === 'node');
  assert.equal(plan.installNeeded, false);
  assert.equal(plan.gates.length, 0);
});

test('detectEnvironment: installed packages and CI signal are reported', () => {
  const root = tempProject({
    'package.json': JSON.stringify({ scripts: { test: 'y' } }),
    'package-lock.json': '{}',
    'node_modules/dep/index.js': '',
  });
  const old = process.env.CI;
  process.env.CI = 'true';
  try {
    const env = detectEnvironment(root, ['src/a.js']);
    assert.equal(env.headless, true);
    assert.equal(env.stacks[0].installed, true);
    assert.equal(env.plan[0].installNeeded, false);
    assert.equal(env.stacks[0].installCommand, 'npm ci');
  } finally {
    if (old === undefined) delete process.env.CI; else process.env.CI = old;
  }
});

test('checkText flags em dashes and long sentences, accepts clean text', () => {
  const bad = checkText('This is fine \u2014 but not this.\nWord '.repeat(1) + 'word '.repeat(30) + '.');
  assert.ok(bad.some((f) => f.rule === 'em-dash'));
  assert.ok(bad.some((f) => f.rule === 'long-sentence'));
  const good = checkText('Run the tests.\nUse the lockfile.\n');
  assert.equal(good.length, 0);
});

test('the template docs have no em dashes', () => {
  const paths = resolveKitPaths(TEMPLATE_ROOT);
  const report = checkWritingStandard(paths, { limit: 5 });
  assert.equal(report.summary['em-dash'], 0, JSON.stringify(report.findings));
});

test('new tools work through the MCP client', async () => {
  const root = tempProject({
    'ai-system/index/state.md': '# s\n',
    'package.json': JSON.stringify({ scripts: { build: 'b' } }),
    'package-lock.json': '{}',
  });
  const { server } = createAiSystemMcpServer(root);
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 't', version: '0' });
  await Promise.all([server.connect(a), client.connect(b)]);
  const env = JSON.parse((await client.callTool({ name: 'detect_environment', arguments: { changed_paths: ['src/x.ts'] } })).content[0].text);
  assert.equal(env.change.planningTier, 2);
  const w = JSON.parse((await client.callTool({ name: 'check_writing_standard', arguments: { text: 'Bad \u2014 text.' } })).content[0].text);
  assert.equal(w.summary['em-dash'], 1);

  // Design tools degrade cleanly when the pack is absent.
  const g = JSON.parse((await client.callTool({ name: 'get_design_guidance', arguments: { topic: 'quality-gates' } })).content[0].text);
  assert.equal(g.available, false);
  const s = JSON.parse((await client.callTool({ name: 'search_design_data', arguments: { kind: 'thresholds', query: 'contrast' } })).content[0].text);
  assert.equal(s.available, false);
  await client.close();
  await server.close();
});

test('get_design_guidance returns files for a known topic and lists topics for a bad one', () => {
  const paths = resolveKitPaths(TEMPLATE_ROOT);
  const good = getDesignGuidance(paths, 'quality-gates');
  assert.equal(good.available, true);
  assert.equal(good.found, true);
  assert.ok(good.files.length > 0);
  assert.ok(good.files.every((f) => f.available && f.content));
  assert.ok(good.topics.includes('diagrams'));

  const bad = getDesignGuidance(paths, 'no-such-topic');
  assert.equal(bad.available, true);
  assert.equal(bad.found, false);
  assert.ok(bad.topics.length >= 10);
  assert.ok(bad.message.includes('no-such-topic'));
});

test('search_design_data matches by kind and carries provenance', () => {
  const paths = resolveKitPaths(TEMPLATE_ROOT);

  const all = searchDesignData(paths, 'thresholds', '');
  assert.equal(all.available, true);
  assert.ok(all.totalMatches >= 20);
  assert.ok(all.matches.every((m) => m.provenance && m.provenance.source));
  const contrast = all.matches.find((m) => m.id === 'contrast-text-aa');
  assert.ok(contrast, 'expected contrast-text-aa in thresholds.json');
  assert.equal(contrast.provenance.license, 'MIT');
  assert.ok(contrast.provenance.repo.startsWith('https://'));
  assert.match(contrast.provenance.sha, /^[0-9a-f]{40}$/);

  const filtered = searchDesignData(paths, 'all', '4.5:1');
  assert.equal(filtered.available, true);
  assert.ok(filtered.totalMatches >= 2);
  assert.ok(filtered.matches.every((m) => `${m.value} ${m.note}`.toLowerCase().includes('4.5:1')));

  const unknown = searchDesignData(paths, 'nope', '');
  assert.equal(unknown.available, true);
  assert.equal(unknown.matches.length, 0);
  assert.ok(unknown.message.includes('Unknown kind'));
});

test('detectEnvironment reports the ui flag for UI paths and false for docs', () => {
  const root = tempProject({
    'package.json': JSON.stringify({ scripts: { test: 'y' } }),
    'package-lock.json': '{}',
  });
  const ui = detectEnvironment(root, ['src/app.tsx', 'styles/main.css']);
  assert.equal(ui.ui, true);
  assert.deepEqual(ui.uiFiles, ['src/app.tsx', 'styles/main.css']);
  assert.ok(ui.notes.some((n) => n.includes('ui-quality-gate.md')));

  const docs = detectEnvironment(root, ['README.md', 'docs/guide.md']);
  assert.equal(docs.ui, false);
  assert.deepEqual(docs.uiFiles, []);
});
