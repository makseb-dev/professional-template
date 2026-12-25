import { createContext, useContext, useEffect } from 'react';
import type { WebsiteData } from './types';
import { str } from './types';
import { PREMIUM_TEMPLATE } from './config';

/** The website being shown: the public site, or the admin's working copy in previews. */
export const SiteContext = createContext<WebsiteData | null>(null);
export const useSite = () => useContext(SiteContext);

export const isPremium = (data: WebsiteData | null) =>
  data?.template?.templateId === PREMIUM_TEMPLATE;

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

export function useTitle(...parts: (string | undefined)[]) {
  const title = parts.filter(Boolean).join(' | ');
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);
}
