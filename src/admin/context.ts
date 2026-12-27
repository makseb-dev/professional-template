import { useOutletContext } from 'react-router-dom';
import type { AdminSection, Booking, Me, SectionContent } from '../types';

export interface AdminContext {
  me: Me;
  /** Fetches the profile and sections again. */
  reload: () => Promise<void>;
  sections: AdminSection[];
  setSections: (sections: AdminSection[]) => void;
  /** Keeps the shared copy equal to what was just saved. */
  updateContent: (templateSectionId: string, content: SectionContent) => void;
  /** null while loading, or when loading failed (see bookingsError). */
  bookings: Booking[] | null;
  bookingsError: string;
  setBookings: (bookings: Booking[]) => void;
  reloadBookings: () => Promise<void>;
}

export const useAdmin = () => useOutletContext<AdminContext>();
