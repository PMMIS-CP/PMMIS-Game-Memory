import { describe, it, expect } from 'vitest';
import {
  HELP_CATEGORIES,
  HELP_ITEM_COUNT,
  searchHelp,
} from '../help';

describe('help content', () => {
  it('has a unique id for every category and item', () => {
    const ids = new Set<string>();
    for (const category of HELP_CATEGORIES) {
      expect(ids.has(category.id)).toBe(false);
      ids.add(category.id);
      for (const item of category.items) {
        expect(ids.has(item.id)).toBe(false);
        ids.add(item.id);
      }
    }
  });

  it('covers every player-facing area', () => {
    const ids = HELP_CATEGORIES.map((category) => category.id);
    expect(ids).toEqual([
      'start',
      'modes',
      'input',
      'timing',
      'stats',
      'look',
      'dev',
      'keyboard',
      'fixes',
      'about',
    ]);
  });

  it('counts every item', () => {
    const total = HELP_CATEGORIES.reduce(
      (sum, category) => sum + category.items.length,
      0,
    );
    expect(HELP_ITEM_COUNT).toBe(total);
    expect(total).toBeGreaterThan(20);
  });

  it('keeps questions short and answers complete', () => {
    for (const category of HELP_CATEGORIES) {
      for (const item of category.items) {
        expect(item.question.length).toBeGreaterThan(3);
        expect(item.question.length).toBeLessThan(80);
        expect(item.answer.length).toBeGreaterThan(30);
      }
    }
  });
});

describe('searchHelp', () => {
  it('returns everything without a query', () => {
    const matches = searchHelp('', null);
    expect(matches).toHaveLength(HELP_CATEGORIES.length);
  });

  it('filters by free text in answers and keywords', () => {
    const matches = searchHelp('اعشار', null);
    const ids = matches.flatMap((match) => match.items.map((item) => item.id));
    expect(ids).toContain('input-2');
    expect(matches.length).toBeLessThan(HELP_CATEGORIES.length);
  });

  it('filters by category', () => {
    const matches = searchHelp('', 'stats');
    expect(matches).toHaveLength(1);
    expect(matches[0]?.category.id).toBe('stats');
  });

  it('combines text and category', () => {
    const matches = searchHelp('صدا', 'look');
    expect(matches).toHaveLength(1);
    expect(matches[0]?.items.map((item) => item.id)).toContain('look-3');
  });

  it('returns nothing for an unknown term', () => {
    expect(searchHelp('زیگزاگ', null)).toEqual([]);
  });

  it('ignores surrounding spaces and case', () => {
    expect(searchHelp('  ENTER  ', 'keyboard')).toHaveLength(1);
  });
});
