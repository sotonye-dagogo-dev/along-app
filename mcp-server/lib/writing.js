import fs from 'node:fs';
import path from 'node:path';

/**
 * Writing-standard checks (ASD-STE100 style + no em dashes). Heuristic and read-only.
 * It checks what a script can measure: dashes, sentence length, and a few complex words.
 * Full ASD-STE100 needs the official dictionary and a human review.
 */

const COMPLEX = [
  [/\butili[sz]e[sd]?\b/i, 'use'], [/\bleverag(e|es|ed|ing)\b/i, 'use'], [/\bin order to\b/i, 'to'],
  [/\bprior to\b/i, 'before'], [/\bsubsequent to\b/i, 'after'], [/\bfacilitat(e|es|ed|ing)\b/i, 'help'],
  [/\bcommence[sd]?\b/i, 'start'], [/\bascertain(s|ed)?\b/i, 'find out'], [/\bendeavou?r(s|ed)?\b/i, 'try'],
];

function stripInline(s) {
  return s.replace(/`[^`]*`/g, 'x').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_>#|]/g, ' ');
}

export function checkText(text, file = '(text)') {
  const findings = [];
  const lines = text.split('\n');
  let inFence = false;
  lines.forEach((line, i) => {
    const n = i + 1;
    if (/^\s*```/.test(line)) { inFence = !inFence; return; }
    if (line.includes('\u2014')) {
      findings.push({ file, line: n, rule: 'em-dash', severity: 'error', message: 'Em dash found. Use a period, colon, comma or brackets.', excerpt: line.trim().slice(0, 100) });
    }
    if (inFence || /^\s*\|/.test(line) || /^\s*#{1,6}\s/.test(line) || /^\s*>?\s*\*\*Metadata/.test(line) || !line.trim()) return;
    const isStep = /^\s*\d+\.\s/.test(line);
    const limit = isStep ? 20 : 25;
    const prose = stripInline(line.replace(/^\s*([-*+]|\d+\.)\s+/, ''));
    for (const sentence of prose.split(/(?<=[.!?:;])\s+/)) {
      const words = sentence.trim().split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w));
      if (words.length > limit) {
        findings.push({ file, line: n, rule: 'long-sentence', severity: 'warn', message: `${words.length} words (limit ${limit}). Split it.`, excerpt: sentence.trim().slice(0, 100) });
      }
    }
    for (const [re, better] of COMPLEX) {
      if (re.test(prose)) findings.push({ file, line: n, rule: 'complex-word', severity: 'warn', message: `Use "${better}".`, excerpt: line.trim().slice(0, 100) });
    }
  });
  return findings;
}

function listMd(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.git')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) listMd(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

/**
 * @param {{rootDir:string, aiSystemDir:string}} paths
 * @param {{paths?:string[], text?:string, limit?:number}} opts
 */
export function checkWritingStandard(paths, opts = {}) {
  const limit = opts.limit || 60;
  let findings = [];
  if (typeof opts.text === 'string') {
    findings = checkText(opts.text);
  } else {
    const files = opts.paths && opts.paths.length
      ? opts.paths.map((p) => path.resolve(paths.rootDir, p))
      : listMd(paths.aiSystemDir);
    for (const f of files) {
      if (!f.startsWith(path.resolve(paths.rootDir))) continue;
      try { findings.push(...checkText(fs.readFileSync(f, 'utf8'), path.relative(paths.rootDir, f))); } catch { /* skip */ }
    }
  }
  const count = (rule) => findings.filter((f) => f.rule === rule).length;
  return {
    standard: 'standards/writing-standard.md',
    summary: { 'em-dash': count('em-dash'), 'long-sentence': count('long-sentence'), 'complex-word': count('complex-word') },
    shown: Math.min(limit, findings.length),
    findings: findings.slice(0, limit),
    note: 'Heuristic check. Em dashes must be zero. Fix long sentences and complex words when you edit a file.',
  };
}
