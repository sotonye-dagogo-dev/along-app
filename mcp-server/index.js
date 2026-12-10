#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createAiSystemMcpServer } from './lib/server.js';

function parseRootArg(argv) {
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--root' && argv[i + 1]) {
      return argv[i + 1];
    }
    if (argv[i].startsWith('--root=')) {
      return argv[i].slice('--root='.length);
    }
  }
  if (process.env.AI_SYSTEM_ROOT) {
    return process.env.AI_SYSTEM_ROOT;
  }
  // Default to the parent template root when invoked inside mcp-server/
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, '..');
}

async function main() {
  const rootDir = parseRootArg(process.argv.slice(2));
  const { server } = createAiSystemMcpServer(rootDir);
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('[ai-system-mcp] Fatal error:', err instanceof Error ? err.message : err);
  process.exit(1);
});
