import { ICONS, ICON_SET_VERSION, type SaunaIcon } from '../icons.generated';

export type SupportedFieldType = 'string' | 'json';
export const FIELD_TYPES: SupportedFieldType[] = ['string', 'json'];

/** What a JSON field stores. */
export type JsonValue = { name: string; title: string; svg: string; set: string };

const BY_NAME = new Map(ICONS.map((i) => [i.name, i]));

export function findIcon(name: unknown): SaunaIcon | undefined {
  return typeof name === 'string' ? BY_NAME.get(name) : undefined;
}

/** Icons whose name, title or tags contain every word of the query. */
export function searchIcons(query: string): SaunaIcon[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return ICONS;
  return ICONS.filter((icon) => {
    const hay = [icon.name.replace(/-/g, ' '), icon.title, ...icon.tags].join(' ').toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** Read the selected icon name from a field value (string field: the name; JSON field: a JSON string or object). */
export function readIconName(raw: unknown, fieldType: string): string | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (fieldType === 'json') {
    let v: unknown = raw;
    if (typeof raw === 'string') {
      try {
        v = JSON.parse(raw);
      } catch {
        return null;
      }
    }
    const name = v && typeof v === 'object' ? (v as { name?: unknown }).name : null;
    return typeof name === 'string' && name ? name : null;
  }
  return typeof raw === 'string' ? raw : null;
}

/** The value to save for an icon (or null to clear). JSON fields in DatoCMS hold a JSON string. */
export function toFieldValue(icon: SaunaIcon | null, fieldType: string): string | null {
  if (!icon) return null;
  if (fieldType === 'json') {
    const v: JsonValue = { name: icon.name, title: icon.title, svg: icon.svg, set: `sauna-icons@${ICON_SET_VERSION}` };
    return JSON.stringify(v);
  }
  return icon.name;
}
