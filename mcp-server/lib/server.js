import fs from 'node:fs';
import path from 'node:path';
import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  checkSystemHealth,
  getCommand,
  getEval,
  getOrientation,
  getPack,
  getSkill,
  listCommands,
  listEvals,
  listMarkdownFiles,
  listSkills,
  readIfExists,
  resolveKitPaths,
  safeJoin,
  searchDocs,
  searchRepairSystem,
} from './kit.js';
import { detectEnvironment } from './readiness.js';
import { checkWritingStandard } from './writing.js';
import { getDesignGuidance, searchDesignData } from './design.js';

function textResponse(data) {
  const text = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
  return { content: [{ type: 'text', text }] };
}

/**
 * Create and configure an McpServer instance bound to a resolved ai-system root.
 * @param {string} rootDir
 */
export function createAiSystemMcpServer(rootDir) {
  const paths = resolveKitPaths(rootDir);

  const server = new McpServer({
    name: 'ai-system',
    version: paths.version || '4.2.0',
  });

  // --- Resources: expose ai-context.md + ai-system/**/*.md ---
  if (paths.aiContextPath) {
    server.registerResource(
      'ai-context',
      'ai-system://ai-context.md',
      {
        title: 'Project AI Context',
        description: '30-second orientation file (ai-context.md)',
        mimeType: 'text/markdown',
      },
      async (uri) => ({
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/markdown',
            text: readIfExists(paths.aiContextPath) || '',
          },
        ],
      })
    );
  }

  server.registerResource(
    'ai-system-doc',
    new ResourceTemplate('ai-system://{+relPath}', {
      list: async () => {
        const docs = listMarkdownFiles(paths.aiSystemDir);
        const resources = docs.map((rel) => ({
          uri: `ai-system://${rel}`,
          name: rel,
          mimeType: 'text/markdown',
        }));
        if (paths.programHubDir) {
          for (const rel of listMarkdownFiles(paths.programHubDir)) {
            resources.push({
              uri: `ai-system://program-hub/${rel}`,
              name: `program-hub/${rel}`,
              mimeType: 'text/markdown',
            });
          }
        }
        return { resources };
      },
    }),
    {
      title: 'ai-system Markdown Document',
      description: 'Read any document in ai-system/ (or program-hub-kit/)',
      mimeType: 'text/markdown',
    },
    async (uri, { relPath }) => {
      const normalized = Array.isArray(relPath) ? relPath.join('/') : String(relPath);
      let fullPath;
      if (normalized.startsWith('program-hub/') && paths.programHubDir) {
        fullPath = safeJoin(paths.programHubDir, normalized.slice('program-hub/'.length));
      } else {
        fullPath = safeJoin(paths.aiSystemDir, normalized);
      }
      if (!fs.existsSync(fullPath)) {
        throw new Error(`Resource not found: ${normalized}`);
      }
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/markdown',
            text: fs.readFileSync(fullPath, 'utf8'),
          },
        ],
      };
    }
  );

  // --- Prompts: register every command in ai-system/commands/*.md ---
  for (const cmd of listCommands(paths)) {
    server.registerPrompt(
      cmd.name,
      {
        title: cmd.title || cmd.name,
        description: cmd.overview || `Execute ${cmd.file}`,
        argsSchema: {
          directive: z.string().optional().describe('Optional Directive: parameter for the command'),
        },
      },
      ({ directive }) => {
        const full = getCommand(paths, cmd.name);
        const header = [
          `Execute command: ${cmd.file}`,
          directive ? `Directive: ${directive}` : null,
          '',
          'Remember: write ## Preflight Receipt in checkpoints/in-progress.md before edits and append chain: ledger entries to checkpoints/session-log.md.',
          '---',
          '',
        ]
          .filter((line) => line !== null)
          .join('\n');
        return {
          messages: [
            {
              role: 'user',
              content: { type: 'text', text: `${header}${full.content}` },
            },
          ],
        };
      }
    );
  }

  // --- Tools ---
  server.registerTool(
    'get_orientation',
    {
      title: 'Get AI-System Orientation',
      description:
        'Load Tier 1 core docs (or small-model-profile.md when compact=true) plus index/state.md.',
      inputSchema: {
        compact: z
          .boolean()
          .optional()
          .describe('Return compact small-model profile instead of full Tier 1 protocols'),
      },
    },
    async ({ compact = false }) => textResponse(getOrientation(paths, compact))
  );

  server.registerTool(
    'list_commands',
    {
      title: 'List Commands',
      description: 'List all ai-system commands with overviews and Chains-to contracts.',
    },
    async () => textResponse({ mode: paths.mode, commands: listCommands(paths) })
  );

  server.registerTool(
    'get_command',
    {
      title: 'Get Command Pipeline',
      description: 'Read a specific command specification (e.g., execute-feature, fix-build, dev-cycle).',
      inputSchema: {
        name: z.string().describe('Command name with or without .md extension'),
        directive: z.string().optional().describe('Optional directive context to attach'),
      },
    },
    async ({ name, directive }) => {
      const cmd = getCommand(paths, name);
      return textResponse({
        ...cmd,
        directive: directive || null,
      });
    }
  );

  server.registerTool(
    'list_skills',
    {
      title: 'List Skills & Stack Packs',
      description: 'List core skills and optional add-on stack packs under skills/packs/.',
      inputSchema: {
        includePacks: z.boolean().optional().default(true),
      },
    },
    async ({ includePacks }) => textResponse(listSkills(paths, includePacks))
  );

  server.registerTool(
    'get_skill',
    {
      title: 'Get Skill Definition',
      description: 'Read a core skill or stack-pack skill SKILL.md and list its references/evals.',
      inputSchema: {
        name: z.string().describe('Skill folder name'),
        pack: z.string().optional().describe('Optional stack pack name (e.g., python-data, angular)'),
      },
    },
    async ({ name, pack }) => textResponse(getSkill(paths, name, pack))
  );

  server.registerTool(
    'get_pack',
    {
      title: 'Get Stack Pack',
      description: 'Read PACK.md and all skill definitions for an optional stack pack.',
      inputSchema: {
        pack: z.string().describe('Pack name (e.g., python-data, docker-k8s, security-owasp)'),
      },
    },
    async ({ pack }) => textResponse(getPack(paths, pack))
  );

  server.registerTool(
    'search_repair_system',
    {
      title: 'Search Repair Seeds & Knowledge Base',
      description:
        'Search repair-seeds/*.md and repair-system.md by error symptom, stack, or keyword before debugging from scratch.',
      inputSchema: {
        query: z.string().describe('Error message, symptom keyword, or failure description'),
        stack: z.string().optional().describe('Optional stack filter (e.g., nextjs, prisma, vercel, angular)'),
      },
    },
    async ({ query, stack }) => {
      const matches = searchRepairSystem(paths, query, stack);
      return textResponse({
        query,
        stack: stack || null,
        totalMatches: matches.length,
        matches,
      });
    }
  );

  server.registerTool(
    'search_docs',
    {
      title: 'Search AI-System Docs',
      description: 'Search markdown files inside ai-system/ (optionally scoped to a subfolder like index or standards).',
      inputSchema: {
        query: z.string().describe('Case-insensitive substring to match'),
        scope: z.string().optional().describe('Optional subdirectory under ai-system/ (e.g., index, protocols, standards)'),
      },
    },
    async ({ query, scope }) => textResponse({ query, scope: scope || null, hits: searchDocs(paths, query, scope) })
  );

  server.registerTool(
    'list_evals',
    {
      title: 'List Obedience Eval Cases',
      description: 'List per-command obedience eval cases under ai-system/evals/.',
    },
    async () => textResponse({ evals: listEvals(paths) })
  );

  server.registerTool(
    'get_eval',
    {
      title: 'Get Obedience Eval Case',
      description: 'Read bad and good transcripts for testing model obedience on a command.',
      inputSchema: {
        command: z.string().describe('Command name (e.g., execute-feature, fix-build)'),
      },
    },
    async ({ command }) => textResponse(getEval(paths, command))
  );

  server.registerTool(
    'check_system_health',
    {
      title: 'Check AI-System v4 Health & Compliance',
      description:
        'Run deterministic v4 compliance checks (index/state line cap, command contracts/stop lines, adapter shims, preflight receipts, vendor neutrality).',
    },
    async () => textResponse(checkSystemHealth(paths))
  );

  server.registerTool(
    'detect_environment',
    {
      title: 'Detect Environment Readiness for QA',
      description:
        'Read-only facts for QA: headless or not, detected stacks, install command from the lockfile, whether dependencies are installed, available build/test/lint commands, the change tier, and a suggested plan. Use it before you claim a check cannot run. See protocols/environment-readiness.md.',
      inputSchema: {
        changed_paths: z.array(z.string()).optional().describe('Changed files (relative). If missing, git status is used.'),
      },
    },
    async ({ changed_paths }) => textResponse(detectEnvironment(paths.rootDir, changed_paths))
  );

  server.registerTool(
    'check_writing_standard',
    {
      title: 'Check Writing Standard',
      description:
        'Heuristic check of ai-system docs or given text: em dashes (must be zero), long sentences, complex words. See standards/writing-standard.md.',
      inputSchema: {
        text: z.string().optional().describe('Text to check. If missing, ai-system docs are scanned.'),
        paths: z.array(z.string()).optional().describe('Files to check (relative to the project root).'),
        limit: z.number().optional().describe('Maximum findings to return (default 60).'),
      },
    },
    async ({ text, paths: files, limit }) => textResponse(checkWritingStandard(paths, { text, paths: files, limit }))
  );

  server.registerTool(
    'get_design_guidance',
    {
      title: 'Get Design Guidance',
      description:
        'Read the reference files for a design topic (quality gates, accessibility, diagrams, design-md, landing, slides, and more) from the optional design pack. Returns available:false with the topic list when the pack is not installed.',
      inputSchema: {
        topic: z
          .string()
          .optional()
          .describe('Topic key (e.g., quality-gates, accessibility, diagrams). Omit to list all topics.'),
      },
    },
    async ({ topic }) => textResponse(getDesignGuidance(paths, topic || ''))
  );

  server.registerTool(
    'search_design_data',
    {
      title: 'Search Design Data',
      description:
        'Search the design pack small data files (thresholds, motion, typography, layout, charts, palettes) by kind and query. Every match carries provenance: source repo, pinned SHA, license and source path.',
      inputSchema: {
        kind: z
          .string()
          .optional()
          .describe('One of thresholds, motion, typography, layout, charts, palettes, or all (default all).'),
        query: z.string().optional().describe('Case-insensitive substring over id, value and note. Empty returns all.'),
      },
    },
    async ({ kind, query }) => textResponse(searchDesignData(paths, kind || 'all', query || ''))
  );

  return { server, paths };
}
