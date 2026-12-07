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
  assert.equal(skills.packs.length, 11);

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
