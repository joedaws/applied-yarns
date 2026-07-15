import { describe, it, expect } from 'vitest';
import { paginate, packWords } from './paginate.js';

// Test model: each block is {h} tall; a leaf holds up to `limit`.
const measure = (items) => items.reduce((sum, b) => sum + b.h, 0);
const noSplit = () => [];

describe('paginate', () => {
  it('keeps blocks that fit on one leaf together', () => {
    const leaves = paginate([{ h: 100 }, { h: 100 }], { measure, limit: 250, split: noSplit });
    expect(leaves.length).toBe(1);
    expect(leaves[0].length).toBe(2);
  });

  it('starts a new leaf when the next block would overflow', () => {
    const leaves = paginate([{ h: 100 }, { h: 100 }, { h: 100 }], { measure, limit: 250, split: noSplit });
    expect(leaves.map((l) => l.length)).toEqual([2, 1]);
  });

  it('loses no blocks', () => {
    const blocks = [{ h: 80 }, { h: 80 }, { h: 80 }, { h: 80 }, { h: 80 }];
    const leaves = paginate(blocks, { measure, limit: 200, split: noSplit });
    expect(leaves.flat().length).toBe(blocks.length);
  });

  it('splits a block taller than a whole leaf', () => {
    const split = () => [{ h: 200 }, { h: 200 }, { h: 100 }];
    const leaves = paginate([{ h: 500 }], { measure, limit: 200, split });
    expect(leaves.length).toBe(3);
  });

  it('routes an over-tall solo block through split()', () => {
    const seen = [];
    const tall = { h: 500 };
    const split = (b) => { seen.push(b); return [{ h: 150 }, { h: 150 }, { h: 150 }, { h: 50 }]; };
    paginate([tall], { measure, limit: 200, split });
    expect(seen).toContain(tall);
  });
});

describe('packWords', () => {
  const fitsMax = (max) => (toks) => toks.join(' ').length <= max;

  it('packs the largest prefix that fits', () => {
    expect(packWords(['aa', 'bb', 'cc', 'dd'], fitsMax(5))[0]).toEqual(['aa', 'bb']); // "aa bb" == 5
  });

  it('always makes progress when a single token overflows', () => {
    const chunks = packWords(['toolongword', 'x'], fitsMax(3));
    expect(chunks[0]).toEqual(['toolongword']);
    expect(chunks.length).toBe(2);
  });

  it('loses no tokens', () => {
    const toks = ['a', 'b', 'c', 'd', 'e', 'f'];
    expect(packWords(toks, fitsMax(3)).flat()).toEqual(toks);
  });
});
