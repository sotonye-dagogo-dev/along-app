import fs from 'node:fs';
import path from 'node:path';
import { safeJoin } from './kit.js';

/**
 * Design guidance and design data tools. Read-only.
 * Both degrade cleanly when the optional design pack is absent, so a project
 * without skills/packs/design/ keeps working.
 */

const DATA_DIR = ['skills', 'packs', 'design', 'data'];
const KIND_FILES = ['thresholds', 'motion', 'typography', 'layout', 'charts', 'palettes'];

function dataDir(aiSystemDir) {
  return path.join(aiSystemDir, ...DATA_DIR);
}

function readJson(absPath) {
  try {
    return JSON.parse(fs.readFileSync(absPath, 'utf8'));
  } catch {
    return null;
  }
}

function packAvailable(aiSystemDir) {
  return fs.existsSync(path.join(dataDir(aiSystemDir), 'topics.json'));
}

/**
 * Return the reference files listed for a topic in the pack's topics.json.
 * @param {{ aiSystemDir: string }} paths
 * @param {string} topic
 */
export function getDesignGuidance(paths, topic) {
  const topicsFile = path.join(dataDir(paths.aiSystemDir), 'topics.json');
  const manifest = readJson(topicsFile);
  if (!manifest || !manifest.topics) {
    return {
      available: false,
      reason: 'Design pack not installed. The topic manifest lives at skills/packs/design/data/topics.json.',
      topics: [],
    };
  }

  const names = Object.keys(manifest.topics);
  const key = String(topic || '').trim();
  const entry = manifest.topics[key];
  if (!entry) {
    return {
      available: true,
      topic: key,
      found: false,
      topics: names,
      message: `Unknown topic "${key}". Pick one of: ${names.join(', ')}.`,
    };
  }

  const files = [];
  for (const rel of entry.files || []) {
    let abs;
    try {
      abs = safeJoin(paths.aiSystemDir, rel);
    } catch {
      files.push({ path: rel, available: false, reason: 'Path rejected.' });
      continue;
    }
    const content = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : null;
    files.push({
      path: rel,
      available: content !== null,
      content,
      reason: content === null ? 'File missing from this install.' : undefined,
    });
  }

  return {
    available: true,
    topic: key,
    found: true,
    title: entry.title,
    summary: entry.summary,
    provenance: manifest.provenance || null,
    topics: names,
    files,
  };
}

/**
 * Search the pack's small data files by kind and query, returning matches with provenance.
 * @param {{ aiSystemDir: string }} paths
 * @param {string} kind - one of threshold|motion|typography|layout|chart|palette, or "all"
 * @param {string} [query] - case-insensitive substring over id, value and note; empty returns all of the kind
 */
export function searchDesignData(paths, kind, query) {
  const dir = dataDir(paths.aiSystemDir);
  if (!packAvailable(paths.aiSystemDir)) {
    return {
      available: false,
      reason: 'Design pack not installed. Data lives at skills/packs/design/data/*.json.',
      matches: [],
    };
  }

  const wanted = String(kind || 'all').trim().toLowerCase();
  const needle = String(query || '').trim().toLowerCase();
  const files = wanted === 'all' ? KIND_FILES : KIND_FILES.filter((f) => f === wanted);
  if (files.length === 0) {
    return {
      available: true,
      kind: wanted,
      query: needle,
      matches: [],
      message: `Unknown kind "${wanted}". Use one of: ${KIND_FILES.join(', ')}, or all.`,
    };
  }

  const matches = [];
  for (const file of files) {
    const data = readJson(path.join(dir, `${file}.json`));
    if (!data || !Array.isArray(data.records)) continue;
    const sources = data.sources || {};
    for (const record of data.records) {
      const haystack = `${record.id || ''} ${record.value || ''} ${record.note || ''}`.toLowerCase();
      if (needle && !haystack.includes(needle)) continue;
      const src = sources[record.src] || null;
      matches.push({
        file: `skills/packs/design/data/${file}.json`,
        id: record.id,
        kind: record.kind,
        value: record.value,
        note: record.note,
        provenance: src
          ? { source: record.src, repo: src.repo, sha: src.sha, license: src.license, path: src.path }
          : { source: record.src || null },
      });
    }
  }

  return {
    available: true,
    kind: wanted,
    query: needle,
    totalMatches: matches.length,
    matches,
    provenanceIndex: 'tools/integrations/design-sources.md',
  };
}

/**
 * Whether the design pack is present. Used by health checks and tests.
 * @param {{ aiSystemDir: string }} paths
 */
export function designPackAvailable(paths) {
  return packAvailable(paths.aiSystemDir);
}
