import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Regression: AppShell used `duration: 190`, which Framer Motion reads as
 * 190 *seconds*. With AnimatePresence mode="wait" the old page never finished
 * exiting, so only Home ever appeared. Keep this value in milliseconds-scale
 * seconds (well under one second).
 */
describe('route transitions', () => {
  const source = readFileSync(resolve(__dirname, '../src/components/layout/AppShell.tsx'), 'utf8');

  it('uses a sub-second page transition duration', () => {
    const match = source.match(/transition=\{\{\s*duration:\s*([\d.]+)/);
    expect(match, 'expected a transition duration in AppShell').not.toBeNull();
    const seconds = Number(match![1]);
    expect(seconds).toBeGreaterThan(0);
    expect(seconds).toBeLessThan(1);
  });

  it('waits for the exit animation before mounting the next screen', () => {
    expect(source).toContain('<AnimatePresence mode="wait">');
  });
});
