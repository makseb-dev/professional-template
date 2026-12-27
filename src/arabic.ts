import type { SectionContent, WebsiteData } from './types';
import { slugify } from './offer';

/**
 * Agency text in Arabic. Each section can carry `ar`, a list of
 * original text -> Arabic text. Matching by text means a translation follows
 * its item when the list is reordered, and lapses when the original changes.
 */
export type Dictionary = Record<string, string>;

/** Values that are not prose: addresses of things, codes, dates, layout options. */
const NOT_TEXT = /(url|image|link|slug|icon|logo|photo|cover|flag|currency|phone|whatsapp|email|platform|placement|layout|airport|map|date)$|^(id|type|validFrom|validTo|gallery|images|reviews|translations|ar|contactForm|copyright|socialIcons|socialLinks)$/i;

/** Copy of a value with `fn` applied to every piece of prose in it. */
export function mapTexts<T>(value: T, fn: (text: string) => string): T {
  if (typeof value === 'string') return (/\p{L}/u.test(value) ? fn(value) : value) as T;
  if (Array.isArray(value)) return value.map((v) => mapTexts(v, fn)) as T;
  if (!value || typeof value !== 'object') return value;
  const out = Object.fromEntries(Object.entries(value)
    .map(([k, v]) => [k, NOT_TEXT.test(k) ? v : mapTexts(v, fn)]));
  // Links are made from the title, so they must keep the original one.
  const { title, slug } = value as { title?: unknown; slug?: unknown };
  if (typeof title === 'string' && !slug && out.title !== title) out.slug = slugify(title);
  return out as T;
}

export function textsIn(value: unknown): string[] {
  const found = new Set<string>();
  mapTexts(value, (s) => {
    if (s.trim()) found.add(s);
    return s;
  });
  return [...found];
}

export function dictionaryOf(content: SectionContent | null | undefined): Dictionary {
  const ar = content?.ar;
  return ar && typeof ar === 'object' && !Array.isArray(ar) ? (ar as Dictionary) : {};
}

export const translate = <T>(value: T, dictionary: Dictionary): T =>
  mapTexts(value, (s) => (Object.hasOwn(dictionary, s) && dictionary[s]) || s);

/** Sections share their lists, so "Istanbul" is translated once. A section's own list wins. */
export function localizeSite(data: WebsiteData, locale: string): WebsiteData {
  if (locale !== 'ar' || data.agency.language === 'ar') return data;
  const all: Dictionary = Object.assign({}, ...data.sections.map((s) => dictionaryOf(s.content)));
  return {
    ...data,
    sections: data.sections.map((s) => ({ ...s, content: translate(s.content, { ...all, ...dictionaryOf(s.content) }) })),
  };
}

/** The section content to save: only translations that still match a text. */
export function withArabic(content: SectionContent, dictionary: Dictionary): SectionContent {
  const { ar: _old, ...rest } = content;
  const kept = textsIn(rest).filter((s) => dictionary[s]?.trim()).map((s) => [s, dictionary[s].trim()]);
  return kept.length ? { ...rest, ar: Object.fromEntries(kept) } : rest;
}

/** Reads the older per-field `translations.ar` of an offer as a dictionary. */
export function pairs(source: unknown, arabic: unknown): Dictionary {
  if (typeof source === 'string' && typeof arabic === 'string') return source && arabic ? { [source]: arabic } : {};
  if (!source || !arabic || typeof source !== 'object' || typeof arabic !== 'object') return {};
  return Object.assign({}, ...Object.entries(arabic)
    .filter(([k]) => !NOT_TEXT.test(k))
    .map(([k, v]) => pairs((source as Record<string, unknown>)[k], v)));
}
