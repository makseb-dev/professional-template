export interface RichOffer {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  discountPercentage: number;
  validFrom?: string;
  validTo?: string;
  ctaLink: string;
  slug?: string;
  destination?: string;
  country?: string;
  countryFlag?: string;
  tagline?: string;
  heroImage?: string;
  gallery?: string[];
  priceFrom?: number;
  currency?: string;
  durationDays?: number;
  durationNights?: number;
  departureDate?: string;
  returnDate?: string;
  rating?: number;
  reviewsCount?: number;
  highlights?: string[];
  overview?: string;
  included?: string[];
  excluded?: string[];
  flight?: Record<string, unknown>;
  hotel?: Record<string, unknown>;
  activities?: Record<string, unknown>[];
  pricing?: Record<string, unknown>;
  requirements?: string | Record<string, unknown>;
  conditions?: string | Record<string, unknown>;
  reviews?: Record<string, unknown>[];
  translations?: Record<string, Record<string, unknown>>;
}

function shortHash(value: string): string {
  let h = 0;
  for (let i = 0; i < value.length; i++) {
    h = ((h << 5) - h + value.charCodeAt(i)) | 0;
  }
  return Math.abs(h).toString(36);
}

/**
 * Stable, unique, never-empty URL identifier for an offer.
 * Used by BOTH the card link and the detail-page lookup so they can never
 * disagree. Precedence: explicit slug → id → slugified title → hashed fallback
 * (covers non-Latin/empty titles so the link never resolves to `/offers/`).
 */
export function offerUrlId(offer: RichOffer | Record<string, unknown>): string {
  const o = (offer ?? {}) as Record<string, unknown>;
  const slug = typeof o.slug === 'string' ? o.slug.trim() : '';
  if (slug) return slug;
  const id = typeof o.id === 'string' ? o.id.trim() : '';
  if (id) return id;
  const title = typeof o.title === 'string' ? o.title.trim() : '';
  const base = slugify(title);
  if (base) return base;
  return `offer-${shortHash(id || title)}`;
}

export function getOfferSlug(offer: RichOffer | Record<string, unknown>): string {
  return offerUrlId(offer);
}

export const isOfferAt = (o: RichOffer, slug: string) =>
  offerUrlId(o) === slug || o.id === slug || slugify(o.title) === slug;

export function slugify(value: string): string {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9\p{Script=Arabic}]+/gu, '-')
    .replace(/(^-|-$)/g, '');
}

export function itemSlug(
  item: unknown,
  fallback: string,
  index = 0,
): string {
  const explicit = String((item as { slug?: unknown } | null | undefined)?.slug ?? '');
  return explicit || slugify(fallback) || `item-${index}`;
}

/** Published through the end of its last day, in UTC. Same rule as the API. */
export function isOfferActive(offer: unknown): boolean {
  const validTo = (offer as { validTo?: unknown } | null)?.validTo;
  if (typeof validTo !== 'string' || !validTo) return true;
  const end = Date.parse(`${validTo.slice(0, 10)}T23:59:59.999Z`);
  return Number.isNaN(end) || end >= Date.now();
}

/** Dated departures first, soonest at the top. */
export function byDeparture(a: RichOffer, b: RichOffer): number {
  return (a.departureDate || '9999').localeCompare(b.departureDate || '9999');
}

export const offerPlace = (o: RichOffer): string => o.destination || o.title;

/**
 * Offers matching ?destination=, ?month=YYYY-MM and ?flight=1. Offers without a
 * date fit any month. A destination nobody sells any more is ignored.
 */
export function searchOffers(offers: RichOffer[], params: URLSearchParams): RichOffer[] {
  const place = params.get('destination');
  const month = params.get('month');
  const known = offers.some((o) => offerPlace(o) === place);
  return offers.filter((o) =>
    (!known || offerPlace(o) === place)
    && (!month || !o.departureDate || o.departureDate.startsWith(month))
    && (!params.get('flight') || hasFlight(o)));
}

export function formatDate(value: string | null | undefined, locale: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(locale === 'ar' ? 'ar-DZ' : locale, {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });
}

export function formatPrice(amount: number, currency: string | undefined, locale: string): string {
  const code = currency || 'DZD';
  // Algerian Arabic writes figures the same way as French.
  if (locale === 'ar') return `${amount.toLocaleString('fr')} ${code === 'DZD' ? 'دج' : code}`;
  return `${amount.toLocaleString(locale)} ${code}`;
}

/** Free text, or the older object form flattened to one line per entry. */
export function textOf(value: unknown, label: (key: string) => string = (k) => k): string {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return '';
  return Object.entries(value)
    .map(([k, v]) => [label(k), Array.isArray(v) ? v.join(', ') : v] as const)
    .filter(([, v]) => typeof v === 'string' && v)
    .map(([k, v]) => `${k} : ${v}`)
    .join('\n');
}

export function hasFlight(offer: unknown): boolean {
  const f = (offer as { flight?: unknown } | null | undefined)?.flight;
  return !!f && typeof f === 'object' && !Array.isArray(f) && Object.keys(f).length > 0;
}

export function getCoordinates(
  offer: unknown,
): { lat: number; lng: number } | null {
  const o = (offer ?? {}) as { latitude?: unknown; longitude?: unknown };
  const lat = o.latitude;
  const lng = o.longitude;
  if (
    typeof lat === 'number' && typeof lng === 'number' &&
    Number.isFinite(lat) && Number.isFinite(lng)
  ) {
    return { lat, lng };
  }
  return null;
}

export function osmEmbedUrl(lat: number, lng: number): string {
  const d = 0.045;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d}%2C${lat - d}%2C${lng + d}%2C${lat + d}&layer=mapnik&marker=${lat}%2C${lng}`;
}

export function getOfferImage(offer: RichOffer | Record<string, unknown>): string {
  const hero = offer?.heroImage;
  const gallery = offer?.gallery;
  const img = Array.isArray(gallery) && gallery.length > 0 ? gallery[0] : undefined;
  return String(offer?.imageUrl ?? hero ?? img ?? '');
}

export function getOfferGallery(offer: RichOffer | Record<string, unknown>): string[] {
  const gallery = Array.isArray(offer?.gallery) ? offer.gallery : [];
  const image = getOfferImage(offer);
  return gallery.length > 0 ? gallery : image ? [image] : [];
}

export function localizeOffer<T extends RichOffer>(
  offer: T,
  locale: string,
): T {
  if (locale === 'en') return offer;
  const tr = offer.translations?.[locale];
  if (!tr) return offer;
  return {
    ...offer,
    title: (tr.title as string) ?? offer.title,
    subtitle: (tr.subtitle as string) ?? (tr.tagline as string) ?? offer.subtitle,
    tagline: (tr.tagline as string) ?? offer.tagline,
    destination: (tr.destination as string) ?? offer.destination,
    country: (tr.country as string) ?? offer.country,
    overview: (tr.overview as string) ?? offer.overview,
    highlights: Array.isArray(tr.highlights) ? (tr.highlights as string[]) : offer.highlights,
    included: Array.isArray(tr.included) ? (tr.included as string[]) : offer.included,
    excluded: Array.isArray(tr.excluded) ? (tr.excluded as string[]) : offer.excluded,
    flight: tr.flight ? { ...offer.flight, ...(tr.flight as Record<string, unknown>) } : offer.flight,
    hotel: tr.hotel ? { ...offer.hotel, ...(tr.hotel as Record<string, unknown>) } : offer.hotel,
    activities: Array.isArray(tr.activities) ? (tr.activities as Record<string, unknown>[]) : offer.activities,
    requirements: tr.requirements ? (tr.requirements as RichOffer['requirements']) : offer.requirements,
    conditions: tr.conditions ? (tr.conditions as RichOffer['conditions']) : offer.conditions,
    reviews: Array.isArray(tr.reviews) ? (tr.reviews as Record<string, unknown>[]) : offer.reviews,
  };
}
