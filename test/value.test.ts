import { describe, expect, it } from 'vitest';
import { ICONS } from '../src/icons.generated';
import { findIcon, readIconName, searchIcons, toFieldValue } from '../src/lib/value';

describe('icon data', () => {
  it('has the 36 icons of sauna-icons with clean inline SVG', () => {
    expect(ICONS).toHaveLength(36);
    expect(new Set(ICONS.map((i) => i.name)).size).toBe(36);
    for (const icon of ICONS) {
      expect(icon.svg.startsWith('<svg aria-hidden="true" focusable="false" ')).toBe(true);
      expect(icon.svg).not.toMatch(/<title>|<script|\son\w+=/i);
      expect(icon.svg).toContain('stroke="currentColor"');
    }
  });
});

describe('search', () => {
  it('returns everything for an empty query', () => {
    expect(searchIcons('  ')).toHaveLength(36);
  });
  it('matches names, titles and tags, all words', () => {
    expect(searchIcons('stove').map((i) => i.name)).toContain('sauna-stove');
    expect(searchIcons('kiuas').map((i) => i.name)).toEqual(['sauna-stove']);
    expect(searchIcons('BUCKET hat').map((i) => i.name)).toContain('bucket-hat');
    expect(searchIcons('zzz')).toEqual([]);
  });
});

describe('field values', () => {
  it('string fields store the icon name', () => {
    const hat = findIcon('sauna-hat')!;
    expect(toFieldValue(hat, 'string')).toBe('sauna-hat');
    expect(readIconName('sauna-hat', 'string')).toBe('sauna-hat');
    expect(readIconName('', 'string')).toBeNull();
    expect(readIconName(null, 'string')).toBeNull();
    expect(toFieldValue(null, 'string')).toBeNull();
  });
  it('JSON fields store name, title, svg and set as a JSON string', () => {
    const stove = findIcon('sauna-stove')!;
    const raw = toFieldValue(stove, 'json')!;
    const parsed = JSON.parse(raw);
    expect(parsed).toEqual({ name: 'sauna-stove', title: stove.title, svg: stove.svg, set: 'sauna-icons@1.0.0' });
    expect(readIconName(raw, 'json')).toBe('sauna-stove');
    expect(readIconName(parsed, 'json')).toBe('sauna-stove');
    expect(readIconName('{bad json', 'json')).toBeNull();
    expect(readIconName('{"title":"x"}', 'json')).toBeNull();
  });
});
