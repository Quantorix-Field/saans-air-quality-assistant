import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Project rule from SPEC.md: no css, ts or tsx file longer than this. */
const MAX_LINES = 250;
const SOURCE_DIRS = ['src', 'shared', 'server', 'api', 'tests', 'e2e'];
const ROOT_FILES = ['vite.config.ts', 'playwright.config.ts'];
const EXTENSIONS = ['.css', '.ts', '.tsx'];
const SKIPPED = new Set(['node_modules', 'dist', 'coverage', 'test-results', 'playwright-report']);

function countLines(text: string): number {
  if (text === '') return 0;
  return text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (SKIPPED.has(entry.name)) return [];
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return EXTENSIONS.some((ext) => entry.name.endsWith(ext)) ? [full] : [];
  });
}

const files = [
  ...SOURCE_DIRS.flatMap((dir) => walk(join(root, dir))),
  ...ROOT_FILES.map((name) => join(root, name)),
];

describe('repository size rules', () => {
  it('counts lines the way an editor does', () => {
    expect(countLines('')).toBe(0);
    expect(countLines('a')).toBe(1);
    expect(countLines('a\nb\n')).toBe(2);
    expect(countLines('a\n\nb')).toBe(3);
  });

  it('finds the files it is meant to scan', () => {
    expect(files.length).toBeGreaterThan(50);
    expect(files.some((file) => file.endsWith('.css'))).toBe(true);
    expect(files.some((file) => file.endsWith('.tsx'))).toBe(true);
  });

  it(`keeps every css, ts and tsx file at ${MAX_LINES} lines or fewer`, () => {
    const tooLong = files
      .map((file) => ({ file: file.slice(root.length + 1), lines: countLines(readFileSync(file, 'utf-8')) }))
      .filter((entry) => entry.lines > MAX_LINES);
    expect(tooLong).toEqual([]);
  });
});
