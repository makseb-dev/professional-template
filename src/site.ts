import { createContext, useContext, useEffect } from 'react';
import type { WebsiteData } from './types';
import { isEnabled, shownItems, str } from './types';
import { NAV_LINKS, PREMIUM_TEMPLATE } from './config';
import { byDeparture, isOfferActive, isOfferAt, itemSlug, type RichOffer } from './offer';

/** The website being shown: the public site, or the admin's working copy in previews. */
export const SiteContext = createContext<WebsiteData | null>(null);
export const useSite = () => useContext(SiteContext);

export const isPremium = (data: WebsiteData | null) =>
  data?.template?.templateId === PREMIUM_TEMPLATE;

const sectionOf = (data: WebsiteData | null, key: string) =>
  data?.sections.find((s) => s.sectionKey === key && isEnabled(s));

/** Pages this agency has something to show on. */
export const navLinks = (data: WebsiteData | null) => NAV_LINKS.filter(({ section, list }) => {
  if (!section) return true;
  const s = sectionOf(data, section);
  return s && (!list || shownItems(s.content, list).length > 0);
});

/** Whether a path inside the website opens a real page. Agencies type links by hand. */
export function pageExists(data: WebsiteData | null, path: string): boolean {
  const [, page, slug, ...rest] = path.split(/[?#]/)[0].split('/');
  if (!page) return true;
  const link = navLinks(data).find((l) => l.to === `/${page}`);
  if (!link || rest.some(Boolean)) return false;
  if (!slug) return true;
  if (!link.detail) return false;
  let name = slug;
  try { name = decodeURIComponent(slug); } catch { /* a stray % sign: compare as typed */ }
  const items = shownItems<Record<string, unknown>>(sectionOf(data, page)?.content ?? {}, link.list ?? 'items');
  return page === 'offers'
    ? items.some((o) => isOfferActive(o) && isOfferAt(o as unknown as RichOffer, name))
    : items.some((it, i) => itemSlug(it, str(it, 'title'), i) === name);
}

/** Offers a visitor can book now, soonest first. */
export const activeOffers = (data: WebsiteData | null) =>
  shownItems<RichOffer>(sectionOf(data, 'offers')?.content ?? {}, 'items').filter(isOfferActive).sort(byDeparture);

/** Digits for wa.me. Local Algerian numbers (0550…) get the 213 prefix. */
export function whatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').replace(/^00/, '');
  if (/^0\d{8,9}$/.test(digits)) return `213${digits.slice(1)}`;
  return digits.length >= 9 ? digits : '';
}

export function whatsappUrl(raw: string, text = ''): string {
  const number = whatsappNumber(raw);
  return number && `https://wa.me/${number}${text && `?text=${encodeURIComponent(text)}`}`;
}

export function agencyContact(data: WebsiteData | null) {
  const c = data?.sections.find((s) => s.sectionKey === 'contact')?.content ?? {};
  const phone = str(c, 'phone', data?.agency.phoneNumber ?? '');
  return {
    phone,
    whatsapp: str(c, 'whatsapp', phone),
    email: str(c, 'email', data?.agency.email ?? ''),
    address: str(c, 'address'),
  };
}

const NETWORKS: Record<string, string> = {
  facebook: 'Facebook', insta: 'Instagram', instagram: 'Instagram', tiktok: 'TikTok',
  youtube: 'YouTube', linkedin: 'LinkedIn', twitter: 'X',
};

/** Links from the footer section, else the ones given at sign-up. */
export function socialLinks(data: WebsiteData): { name: string; url: string }[] {
  const footer = data.sections.find((s) => s.sectionKey === 'footer')?.content ?? {};
  const own = shownItems<{ platform: string; url: string }>(footer, 'socialIcons');
  const links = own.length
    ? own.map((s) => [str(s, 'platform'), str(s, 'url')])
    : Object.entries(data.agency.contacts ?? {}).filter(([k, v]) => NETWORKS[k] && typeof v === 'string') as [string, string][];
  return links.map(([platform, url]) => ({ name: NETWORKS[platform.toLowerCase()] ?? platform, url }));
}

export function useTitle(...parts: (string | undefined)[]) {
  const title = parts.filter(Boolean).join(' | ');
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);
}
