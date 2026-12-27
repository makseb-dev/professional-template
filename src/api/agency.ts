import { api, AGENCY_ID } from './client';
import type { Locale } from '../translations';
import type {
  AdminSection,
  Booking,
  Me,
  SectionContent,
  SectionDetails,
  WebsiteData,
} from '../types';

let cachedWebsite: WebsiteData | null = null;

export async function fetchWebsiteContent(): Promise<WebsiteData> {
  if (cachedWebsite) return cachedWebsite;
  const data = await api.get<WebsiteData>(
    AGENCY_ID
      ? `/agency/website-content/${AGENCY_ID}`
      : `/agency/website-content?domain=${encodeURIComponent(window.location.hostname)}`,
  );
  cachedWebsite = data;
  return data;
}

export function resetWebsiteCache(): void {
  cachedWebsite = null;
}

export async function signin(
  emailOrPhone: string,
  password: string,
): Promise<void> {
  await api.post('/auth/signin', { emailOrPhone, password });
}

export const signout = () => api.post<void>('/auth/logout', {});

export const fetchMe = () => api.get<Me>('/auth/me');

export async function setLanguage(language: Locale): Promise<void> {
  await api.patch('/auth/me', { language });
  resetWebsiteCache();
}

export interface TripRequest {
  offerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  departureDate?: string;
  adults?: number;
  children?: number;
  message?: string;
  website?: string;
}

export const sendRequest = (agencyId: string, body: TripRequest) =>
  api.post<{ received: true }>(`/public/bookings/${agencyId}`, body);

export const fetchBookings = () => api.get<Booking[]>('/bookings');

export const updateBooking = (id: string, data: Partial<Pick<Booking, 'status' | 'notes'>>) =>
  api.patch<Booking>(`/bookings/${id}`, data);

export const deleteBooking = (id: string) => api.delete<unknown>(`/bookings/${id}`);

const MAX_SIDE = 2000;

/** Shrinks a photo in the browser, then sends it straight to image storage. */
export async function uploadImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(`${file.name} is not a photo this browser can read. Use JPG or PNG.`);
  });
  const ratio = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * ratio);
  canvas.height = Math.round(bitmap.height * ratio);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  // Browsers without a WebP encoder return PNG here, which the API also accepts.
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.85));
  if (!blob) throw new Error(`${file.name} could not be prepared for upload.`);

  const { uploadUrl, publicUrl } = await api.post<{ uploadUrl: string; publicUrl: string }>(
    '/uploads', { contentType: blob.type, size: blob.size },
  );
  const res = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'content-type': blob.type, 'cache-control': 'max-age=31536000' },
    body: blob,
  });
  if (!res.ok) throw new Error(`${file.name} could not be uploaded (${res.status}).`);
  return publicUrl;
}

export async function fetchSections(): Promise<AdminSection[]> {
  return api.get<AdminSection[]>('/agency/sections');
}

export async function fetchSectionDetails(
  templateSectionId: string,
): Promise<SectionDetails> {
  return api.get<SectionDetails>(
    `/agency/section-details/${templateSectionId}`,
  );
}

export async function saveSectionContent(
  templateSectionId: string,
  content: SectionContent,
): Promise<void> {
  await api.patch(`/agency/sections/${templateSectionId}`, { content });
  resetWebsiteCache();
}

export interface SectionOrderItem {
  templateSectionId: string;
  sortOrder: number;
  isEnabled?: boolean;
}

export async function reorderSections(
  items: SectionOrderItem[],
): Promise<AdminSection[]> {
  const list = await api.patch<AdminSection[]>('/agency/sections/order', {
    items,
  });
  resetWebsiteCache();
  return list;
}

export async function resetSectionsOrder(): Promise<AdminSection[]> {
  const list = await api.post<AdminSection[]>('/agency/sections/reset-order', {});
  resetWebsiteCache();
  return list;
}
