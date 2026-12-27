import type { Locale } from './translations';

export type SectionContent = Record<string, unknown>;

export interface SectionEntry {
  sectionKey: string;
  displayName: string;
  isFixed: boolean;
  sortOrder: number;
  content: SectionContent;
  isEnabled: boolean;
}

export interface AgencyInfo {
  id?: string;
  name: string;
  email: string;
  phoneNumber?: string | null;
  contacts?: Record<string, unknown> | null;
  logo?: string | null;
  website?: string | null;
  /** Main language of the website, the one its content is written in. */
  language?: Locale;
  /** Extra languages unlocked for this agency. */
  languages?: Locale[];
}

export interface WebsiteData {
  agency: AgencyInfo;
  template: { templateId: string; name: string; globalSettings?: Record<string, unknown> } | null;
  sections: SectionEntry[];
}

export interface Me extends AgencyInfo {
  subscriptionEndDate: string | null;
  plan: { name: string; maxOffers: number | null } | null;
  template: WebsiteData['template'];
}

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface Booking {
  id: string;
  offerTitle: string;
  offerSlug: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  departureDate: string | null;
  adults: number;
  children: number;
  totalAmount: number;
  currency: string;
  status: BookingStatus;
  message: string | null;
  notes: string | null;
  createdAt: string;
}

export interface AdminSection {
  templateSectionId: string;
  sectionKey: string;
  displayName: string;
  isFixed: boolean;
  sortOrder: number;
  defaultConfig: Record<string, unknown> | null;
  content: SectionContent | null;
  isEnabled: boolean;
  agencySectionId: string | null;
}

export interface FieldSchema {
  type: 'string' | 'number' | 'boolean' | 'object' | 'array' | 'json';
  required: boolean;
  description?: string;
  options?: string[];
  fields?: Record<string, FieldSchema>;
  itemShape?: Record<string, FieldSchema>;
  arrayItemType?: 'string' | 'number';
}

export interface SectionSchema {
  sectionKey: string;
  displayName: string;
  description?: string;
  fields: Record<string, FieldSchema>;
}

export interface SectionDetails {
  templateSectionId: string;
  sectionKey: string;
  displayName: string;
  isFixed: boolean;
  sortOrder: number;
  content: SectionContent | null;
  agencySectionId: string | null;
  schema: SectionSchema;
}

export interface ValidationError {
  field: string;
  message: string;
}

export function str<T extends object>(content: T, key: string, fb = ''): string {
  const v = (content as Record<string, unknown>)[key];
  return typeof v === 'string' && v ? v : fb;
}

export function num<T extends object>(content: T, key: string, fb = 0): number {
  const v = (content as Record<string, unknown>)[key];
  return typeof v === 'number' ? v : fb;
}

export function arr<T>(content: SectionContent, key: string): T[] {
  const v = content[key];
  return Array.isArray(v) ? (v as T[]) : [];
}

/** List items for the public site. Items added in the dashboard but left without a name are skipped. */
export function shownItems<T>(content: SectionContent, key: string): T[] {
  return arr<T>(content, key).filter((item) => {
    if (!item || typeof item !== 'object') return Boolean(item);
    const it = item as Record<string, unknown>;
    return !['title', 'name', 'question', 'authorName'].some((k) => k in it && !String(it[k] ?? '').trim());
  });
}

export function obj<T extends object>(content: T, key: string): SectionContent {
  const v = (content as Record<string, unknown>)[key];
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as SectionContent) : {};
}

export function isEnabled(section: SectionEntry): boolean {
  return section.isEnabled !== false;
}
