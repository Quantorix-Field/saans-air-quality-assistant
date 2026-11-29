import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = join(here, '../src');

/** The strict CSP (style-src 'self') blocks style attributes, so none may ship. */
const STYLE_ATTRIBUTE = /\sstyle\s*=/;

function tsxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return tsxFiles(full);
    return entry.name.endsWith('.tsx') ? [full] : [];
  });
}

describe('no inline styles in src', () => {
  const files = tsxFiles(srcDir);

  it('finds the component files it is meant to scan', () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it('detects a style prop in sample code', () => {
    expect(STYLE_ATTRIBUTE.test('<div style={{ color: "red" }} />')).toBe(true);
    expect(STYLE_ATTRIBUTE.test('<div style="color:red" />')).toBe(true);
    expect(STYLE_ATTRIBUTE.test('<div className="lifestyle" />')).toBe(false);
  });

  for (const file of files) {
    it(`${file.slice(srcDir.length + 1)} has no style prop or attribute`, () => {
      expect(readFileSync(file, 'utf-8')).not.toMatch(STYLE_ATTRIBUTE);
    });
  }
});
