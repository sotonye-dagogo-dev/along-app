import fs from 'node:fs';
import path from 'node:path';
import { checkWritingStandard } from './writing.js';

/**
 * Resolve the active ai-system paths from a project/template root.
 * Supports both a bootstrapped project (`<root>/ai-system`) and the template repo (`<root>/ai-system-kit/ai-system`).
 * @param {string} rootDir
 */
export function resolveKitPaths(rootDir) {
  const absRoot = path.resolve(rootDir);
  // A bootstrapped project may use `ai-system/` or the dotted `.ai-system/` (both are valid).
  const plain = path.join(absRoot, 'ai-system');
  const dotted = path.join(absRoot, '.ai-system');
  const isDir = (p) => fs.existsSync(p) && fs.statSync(p).isDirectory();
  const directAiSystem = isDir(plain) || !isDir(dotted) ? plain : dotted;
  const kitAiSystem = path.join(absRoot, 'ai-system-kit', 'ai-system');

  let aiSystemDir;
  let aiContextPath;
  let adaptersDir;
  let mode;

  if (fs.existsSync(directAiSystem) && fs.statSync(directAiSystem).isDirectory()) {
    aiSystemDir = directAiSystem;
    const dottedContext = path.join(absRoot, '.ai-context.md');
    aiContextPath = !fs.existsSync(path.join(absRoot, 'ai-context.md')) && fs.existsSync(dottedContext)
      ? dottedContext
      : path.join(absRoot, 'ai-context.md');
    adaptersDir = path.join(absRoot, 'integrations', 'adapters');
    mode = 'project';
  } else if (fs.existsSync(kitAiSystem) && fs.statSync(kitAiSystem).isDirectory()) {
    aiSystemDir = kitAiSystem;
    aiContextPath = path.join(absRoot, 'ai-system-kit', 'ai-context.md');
    adaptersDir = path.join(absRoot, 'ai-system-kit', 'integrations', 'adapters');
    mode = 'template';
  } else {
    throw new Error(
      `Could not find ai-system/, .ai-system/ or ai-system-kit/ai-system/ under ${absRoot}`
    );
  }

  const programHubDir = path.join(absRoot, 'program-hub-kit');
  const versionPath = path.join(absRoot, 'VERSION');

  return {
    rootDir: absRoot,
    mode,
    aiSystemDir,
    aiContextPath: fs.existsSync(aiContextPath) ? aiContextPath : null,
    adaptersDir: fs.existsSync(adaptersDir) ? adaptersDir : null,
    programHubDir: fs.existsSync(programHubDir) ? programHubDir : null,
    version: fs.existsSync(versionPath)
      ? fs.readFileSync(versionPath, 'utf8').trim()
      : null,
  };
}

/**
 * Safely resolve a relative path inside a base directory, rejecting traversal.
 * @param {string} baseDir
 * @param {string} relPath
 */
export function safeJoin(baseDir, relPath) {
  const normalized = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
  const resolved = path.resolve(baseDir, normalized);
  const baseResolved = path.resolve(baseDir);
  if (resolved !== baseResolved && !resolved.startsWith(baseResolved + path.sep)) {
    throw new Error(`Path traversal rejected: ${relPath}`);
  }
  return resolved;
}

/**
 * Recursively collect all markdown files under a directory as forward-slash relative paths.
 * @param {string} dir
 * @param {string} [prefix]
 * @returns {string[]}
 */
export function listMarkdownFiles(dir, prefix = '') {
  if (!dir || !fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listMarkdownFiles(full, rel));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(rel);
    }
  }
  return results.sort();
}

/**
 * Read a UTF-8 file or return null when missing.
 * @param {string | null} filePath
 */
export function readIfExists(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath, 'utf8');
}

/**
 * Extract overview and Chains-to line from a markdown command file.
 * @param {string} content
 */
function parseCommandMetadata(content) {
  const titleMatch = content.match(/^#\s+(.+)$/m);
  const overviewMatch = content.match(/>\s*\*\*Overview:\*\*\s*(.+)$/m);
  const chainsMatch = content.match(/\*\*Chains to:\*\*\s*(.+)$/m);
  return {
    title: titleMatch ? titleMatch[1].trim() : '',
    overview: overviewMatch ? overviewMatch[1].trim() : '',
    chainsTo: chainsMatch ? chainsMatch[1].trim() : 'None documented',
  };
}

/**
 * List all commands in ai-system/commands/.
 * @param {ReturnType<typeof resolveKitPaths>} paths
 */
export function listCommands(paths) {
  const dir = path.join(paths.aiSystemDir, 'commands');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((file) => {
      const content = fs.readFileSync(path.join(dir, file), 'utf8');
      const name = file.replace(/\.md$/, '');
      return {
        name,
        file,
        ...parseCommandMetadata(content),
      };
    });
}

/**
 * Read a single command by name (with or without .md).
 * @param {ReturnType<typeof resolveKitPaths>} paths
 * @param {string} commandName
 */
export function getCommand(paths, commandName) {
  const clean = commandName.replace(/\.md$/, '');
  const full = safeJoin(path.join(paths.aiSystemDir, 'commands'), `${clean}.md`);
  if (!fs.existsSync(full)) {
    throw new Error(`Command not found: ${clean}`);
  }
  const content = fs.readFileSync(full, 'utf8');
  return {
    name: clean,
    file: `${clean}.md`,
    ...parseCommandMetadata(content),
    content,
  };
}

/**
 * Parse YAML-like frontmatter (`name`, `trigger`) from a SKILL.md file.
 * @param {string} content
 */
function parseSkillFrontmatter(content) {
  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) return { name: '', trigger: '' };
  const nameMatch = fmMatch[1].match(/^name:\s*(.+)$/m);
  const triggerMatch = fmMatch[1].match(/^trigger:\s*(.+)$/m);
  return {
    name: nameMatch ? nameMatch[1].trim() : '',
    trigger: triggerMatch ? triggerMatch[1].trim() : '',
  };
}

/**
 * List core skills and optionally all stack packs under skills/packs/.
 * @param {ReturnType<typeof resolveKitPaths>} paths
 * @param {boolean} [includePacks=true]
 */
export function listSkills(paths, includePacks = true) {
  const skillsDir = path.join(paths.aiSystemDir, 'skills');
  const core = [];
  const packs = [];

  if (fs.existsSync(skillsDir)) {
    for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === 'packs') continue;
      const skillFile = path.join(skillsDir, entry.name, 'SKILL.md');
      if (!fs.existsSync(skillFile)) continue;
      const meta = parseSkillFrontmatter(fs.readFileSync(skillFile, 'utf8'));
      core.push({
        name: meta.name || entry.name,
        trigger: meta.trigger,
        path: `skills/${entry.name}/SKILL.md`,
      });
    }
  }

  const packsDir = path.join(skillsDir, 'packs');
  if (includePacks && fs.existsSync(packsDir)) {
    for (const packEntry of fs.readdirSync(packsDir, { withFileTypes: true })) {
      if (!packEntry.isDirectory()) continue;
      const packDir = path.join(packsDir, packEntry.name);
      const packDoc = readIfExists(path.join(packDir, 'PACK.md')) || '';
      const coversMatch = packDoc.match(/\*\*Covers:\*\*\s*(.+)$/m);
      const packSkills = [];
      for (const sEntry of fs.readdirSync(packDir, { withFileTypes: true })) {
        if (!sEntry.isDirectory()) continue;
        const sf = path.join(packDir, sEntry.name, 'SKILL.md');
        if (!fs.existsSync(sf)) continue;
        const meta = parseSkillFrontmatter(fs.readFileSync(sf, 'utf8'));
        packSkills.push({
          name: meta.name || sEntry.name,
          trigger: meta.trigger,
          path: `skills/packs/${packEntry.name}/${sEntry.name}/SKILL.md`,
        });
      }
      packs.push({
        pack: packEntry.name,
        covers: coversMatch ? coversMatch[1].trim() : '',
        skills: packSkills.sort((a, b) => a.name.localeCompare(b.name)),
      });
    }
  }

  return {
    core: core.sort((a, b) => a.name.localeCompare(b.name)),
    packs: packs.sort((a, b) => a.pack.localeCompare(b.pack)),
  };
}

/**
 * Read a skill (core or pack) along with its references/ and evals/ filenames.
 * @param {ReturnType<typeof resolveKitPaths>} paths
 * @param {string} skillName
 * @param {string} [packName]
 */
export function getSkill(paths, skillName, packName) {
  const skillsRoot = path.join(paths.aiSystemDir, 'skills');
  const base = packName
    ? safeJoin(path.join(skillsRoot, 'packs'), `${packName}/${skillName}`)
    : safeJoin(skillsRoot, skillName);

  const skillFile = path.join(base, 'SKILL.md');
  if (!fs.existsSync(skillFile)) {
    throw new Error(`Skill not found: ${packName ? `${packName}/` : ''}${skillName}`);
  }
  const content = fs.readFileSync(skillFile, 'utf8');
  const references = listMarkdownFiles(path.join(base, 'references'));
  const evals = listMarkdownFiles(path.join(base, 'evals'));
  return {
    ...parseSkillFrontmatter(content),
    pack: packName || null,
    content,
    references,
    evals,
  };
}

/**
 * Read a full stack pack (PACK.md and all included SKILL.md definitions).
 * @param {ReturnType<typeof resolveKitPaths>} paths
 * @param {string} packName
 */
export function getPack(paths, packName) {
  const packDir = safeJoin(path.join(paths.aiSystemDir, 'skills', 'packs'), packName);
  const packDocPath = path.join(packDir, 'PACK.md');
  if (!fs.existsSync(packDocPath)) {
    throw new Error(`Stack pack not found: ${packName}`);
  }
  const packDoc = fs.readFileSync(packDocPath, 'utf8');
  const skills = [];
  for (const entry of fs.readdirSync(packDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const sf = path.join(packDir, entry.name, 'SKILL.md');
    if (fs.existsSync(sf)) {
      skills.push({
        name: entry.name,
        content: fs.readFileSync(sf, 'utf8'),
      });
    }
  }
  return { pack: packName, packDoc, skills };
}

/**
 * Search repair-seeds/*.md and repair-system.md by symptom/stack query keywords.
 * @param {ReturnType<typeof resolveKitPaths>} paths
 * @param {string} query
 * @param {string} [stack]
 */
export function searchRepairSystem(paths, query, stack) {
  const terms = `${query} ${stack || ''}`
    .toLowerCase()
    .split(/[^a-z0-9._-]+/)
    .filter((t) => t.length >= 2);

  const candidates = [];
  const seedsDir = path.join(paths.aiSystemDir, 'repair-seeds');
  if (fs.existsSync(seedsDir)) {
    for (const file of fs.readdirSync(seedsDir).sort()) {
      if (!file.endsWith('.md') || file === 'README.md') continue;
      const full = path.join(seedsDir, file);
      candidates.push({
        source: `repair-seeds/${file}`,
        content: fs.readFileSync(full, 'utf8'),
      });
    }
  }

  const repairDoc = readIfExists(path.join(paths.aiSystemDir, 'repair-system.md'));
  if (repairDoc) {
    candidates.push({
      source: 'repair-system.md',
      content: repairDoc,
    });
  }

  const scored = candidates
    .map((item) => {
      const lowerText = item.content.toLowerCase();
      const lowerName = item.source.toLowerCase();
      let score = 0;
      const matchedTerms = [];
      for (const term of terms) {
        const nameHits = lowerName.includes(term) ? 3 : 0;
        const textMatches = lowerText.split(term).length - 1;
        if (nameHits > 0 || textMatches > 0) {
          score += nameHits + Math.min(textMatches, 6);
          matchedTerms.push(term);
        }
      }
      return {
        source: item.source,
        score,
        matchedTerms,
        content: item.content,
      };
    })
    .filter((r) => (terms.length === 0 ? true : r.score > 0))
    .sort((a, b) => b.score - a.score);

  return scored;
}

/**
 * Full-text search across ai-system/ markdown files.
 * @param {ReturnType<typeof resolveKitPaths>} paths
 * @param {string} query
 * @param {string} [scope]
 */
export function searchDocs(paths, query, scope) {
  const searchBase = scope
    ? safeJoin(paths.aiSystemDir, scope)
    : paths.aiSystemDir;
  const files = listMarkdownFiles(searchBase);
  const needle = query.toLowerCase().trim();
  const hits = [];

  for (const rel of files) {
    const full = path.join(searchBase, rel);
    const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
    const matchingLines = [];
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes(needle)) {
        matchingLines.push({ line: i + 1, text: lines[i].trim() });
      }
    }
    if (matchingLines.length > 0) {
      hits.push({
        file: scope ? `${scope}/${rel}` : rel,
        matches: matchingLines.slice(0, 8),
        totalMatches: matchingLines.length,
      });
    }
  }
  return hits;
}

/**
 * Return Tier 1 orientation (or small-model compact profile) plus index/state.md.
 * @param {ReturnType<typeof resolveKitPaths>} paths
 * @param {boolean} [compact=false]
 */
export function getOrientation(paths, compact = false) {
  const files = compact
    ? [
        { label: 'ai-context.md', path: paths.aiContextPath },
        {
          label: 'protocols/small-model-profile.md',
          path: path.join(paths.aiSystemDir, 'protocols', 'small-model-profile.md'),
        },
        {
          label: 'index/state.md',
          path: path.join(paths.aiSystemDir, 'index', 'state.md'),
        },
      ]
    : [
        { label: 'ai-context.md', path: paths.aiContextPath },
        {
          label: 'protocols/context-tiering.md',
          path: path.join(paths.aiSystemDir, 'protocols', 'context-tiering.md'),
        },
        {
          label: 'protocols/quality-gate.md',
          path: path.join(paths.aiSystemDir, 'protocols', 'quality-gate.md'),
        },
        {
          label: 'protocols/escalation-rules.md',
          path: path.join(paths.aiSystemDir, 'protocols', 'escalation-rules.md'),
        },
        {
          label: 'index/state.md',
          path: path.join(paths.aiSystemDir, 'index', 'state.md'),
        },
      ];

  return {
    mode: paths.mode,
    version: paths.version,
    compact,
    documents: files.map((f) => ({
      name: f.label,
      content: readIfExists(f.path),
    })),
  };
}

/**
 * List and read obedience eval files under ai-system/evals/.
 * @param {ReturnType<typeof resolveKitPaths>} paths
 */
export function listEvals(paths) {
  const evalsDir = path.join(paths.aiSystemDir, 'evals');
  if (!fs.existsSync(evalsDir)) return [];
  return fs
    .readdirSync(evalsDir)
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .sort()
    .map((f) => f.replace(/\.md$/, ''));
}

/**
 * Read a command eval file.
 * @param {ReturnType<typeof resolveKitPaths>} paths
 * @param {string} commandName
 */
export function getEval(paths, commandName) {
  const clean = commandName.replace(/\.md$/, '');
  const full = safeJoin(path.join(paths.aiSystemDir, 'evals'), `${clean}.md`);
  if (!fs.existsSync(full)) {
    throw new Error(`Eval case not found: ${clean}`);
  }
  return {
    command: clean,
    content: fs.readFileSync(full, 'utf8'),
  };
}

/**
 * Run deterministic v4 compliance checks against the target ai-system directory.
 * @param {ReturnType<typeof resolveKitPaths>} paths
 */
export function checkSystemHealth(paths) {
  const findings = [];

  // 1. Check small-model-profile.md <= 40 lines
  const smallProfile = readIfExists(
    path.join(paths.aiSystemDir, 'protocols', 'small-model-profile.md')
  );
  if (!smallProfile) {
    findings.push({ severity: 'error', check: 'small-model-profile', message: 'Missing protocols/small-model-profile.md' });
  } else {
    const lineCount = smallProfile.split(/\r?\n/).length;
    if (lineCount > 45) {
      findings.push({ severity: 'warn', check: 'small-model-profile', message: `small-model-profile.md has ${lineCount} lines (target <= 40)` });
    }
  }

  // 2. Check index/state.md < 30 lines
  const stateDoc = readIfExists(path.join(paths.aiSystemDir, 'index', 'state.md'));
  if (!stateDoc) {
    findings.push({ severity: 'error', check: 'index-state', message: 'Missing index/state.md' });
  } else {
    const lines = stateDoc.trimEnd().split(/\r?\n/).length;
    if (lines >= 30) {
      findings.push({ severity: 'error', check: 'index-state', message: `index/state.md has ${lines} lines (must be < 30)` });
    }
  }

  // 3. Check index/file-summaries.md exists
  if (!fs.existsSync(path.join(paths.aiSystemDir, 'index', 'file-summaries.md'))) {
    findings.push({ severity: 'error', check: 'index-file-summaries', message: 'Missing index/file-summaries.md' });
  }

  // 4. Check every command has Contract, Chains to, Done when, and Before You Stop
  const commands = listCommands(paths);
  for (const cmd of commands) {
    const content = fs.readFileSync(
      path.join(paths.aiSystemDir, 'commands', cmd.file),
      'utf8'
    );
    if (!content.includes('## Contract') || !content.includes('**Chains to:**')) {
      findings.push({ severity: 'error', check: 'command-contract', message: `${cmd.file} missing Contract or Chains to row` });
    }
    if (!content.includes('Done when:')) {
      findings.push({ severity: 'error', check: 'atomic-steps', message: `${cmd.file} missing atomic "Done when:" lines` });
    }
    if (!content.includes('## Before You Stop')) {
      findings.push({ severity: 'error', check: 'stop-lines', message: `${cmd.file} missing "## Before You Stop" checkboxes` });
    }
  }

  // 5. Check adapter shims are pointer-only (adapter drift check)
  const shimNames = ['AGENTS.md', 'CLAUDE.md', 'copilot-instructions.md', 'cursor-rules.md'];
  if (paths.adaptersDir) {
    for (const shim of shimNames) {
      const p = path.join(paths.adaptersDir, shim);
      if (!fs.existsSync(p)) continue;
      const content = fs.readFileSync(p, 'utf8');
      const lines = content.trim().split(/\r?\n/).length;
      if (lines > 20 || !content.includes('ai-context.md') || !content.includes('entry-protocol.md')) {
        findings.push({
          severity: 'error',
          check: 'adapter-drift',
          message: `Adapter shim ${shim} violates pointer-only rule (${lines} lines)`,
        });
      }
    }
  }

  // 6. Check in-progress preflight receipt if Status is In Progress
  const inProgress = readIfExists(
    path.join(paths.aiSystemDir, 'checkpoints', 'in-progress.md')
  );
  if (inProgress && /\*\*Status:\*\*\s*In Progress/i.test(inProgress)) {
    if (!inProgress.includes('## Preflight Receipt')) {
      findings.push({
        severity: 'error',
        check: 'preflight-receipt',
        message: 'checkpoints/in-progress.md is In Progress without ## Preflight Receipt',
      });
    }
  }

  // 7. Check vendor neutrality inside ai-system/ (protocols, commands, agents, standards)
  const neutralDirs = ['protocols', 'commands', 'agents', 'standards'];
  const forbiddenVendors = ['claude', 'cursor', 'windsurf', 'opencode', 'antigravity', 'copilot'];
  for (const sub of neutralDirs) {
    const dir = path.join(paths.aiSystemDir, sub);
    for (const rel of listMarkdownFiles(dir)) {
      const content = fs.readFileSync(path.join(dir, rel), 'utf8').toLowerCase();
      for (const vendor of forbiddenVendors) {
        if (content.includes(vendor)) {
          findings.push({
            severity: 'error',
            check: 'vendor-neutrality',
            message: `${sub}/${rel} mentions vendor/tool "${vendor}" inside core ai-system/`,
          });
        }
      }
    }
  }

  // 8. v4.1 files (warn only, so a project on 4.0.x still passes)
  for (const rel of ['protocols/environment-readiness.md', 'testing/qa-profile.md', 'standards/writing-standard.md']) {
    if (!fs.existsSync(path.join(paths.aiSystemDir, ...rel.split('/')))) {
      findings.push({ severity: 'warn', check: 'v4.1-files', message: `Missing ${rel}. Run pull-template-update.md to add it.` });
    }
  }

  // 8b. v4.2.0 files (warn only, so a project on 4.1.x still passes)
  for (const rel of ['protocols/ui-quality-gate.md', 'tools/integrations/design-sources.md', 'tools/integrations/design-sources.json']) {
    if (!fs.existsSync(path.join(paths.aiSystemDir, ...rel.split('/')))) {
      findings.push({ severity: 'warn', check: 'v4.2-files', message: `Missing ${rel}. Run pull-template-update.md to add it.` });
    }
  }

  // 9. Writing standard: no em dashes in the kit docs (warn only)
  const dashReport = checkWritingStandard(paths, { limit: 0 });
  if (dashReport.summary['em-dash'] > 0) {
    findings.push({
      severity: 'warn',
      check: 'writing-standard',
      message: `${dashReport.summary['em-dash']} em dash(es) in ai-system docs. Run check_writing_standard and fix them.`,
    });
  }

  const errors = findings.filter((f) => f.severity === 'error');
  const warnings = findings.filter((f) => f.severity === 'warn');

  return {
    ok: errors.length === 0,
    mode: paths.mode,
    version: paths.version,
    summary: {
      commandsChecked: commands.length,
      repairSeeds: fs.existsSync(path.join(paths.aiSystemDir, 'repair-seeds'))
        ? fs.readdirSync(path.join(paths.aiSystemDir, 'repair-seeds')).filter((f) => f.endsWith('.md') && f !== 'README.md').length
        : 0,
      evalCases: listEvals(paths).length,
      errors: errors.length,
      warnings: warnings.length,
    },
    findings,
  };
}
