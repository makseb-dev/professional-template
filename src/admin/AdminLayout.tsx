import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BadgePercent, BarChart3, ExternalLink, FileText, Handshake, HelpCircle, Home, Image, Inbox, Info,
  LayoutDashboard, LayoutPanelTop, LogOut, Mail, MapPin, Menu, Package, PanelBottom, Star, Users,
  Wrench, X,
} from 'lucide-react';
import { fetchBookings, fetchMe, fetchSections, signout } from '../api/agency';
import type { AdminSection, Booking, Me } from '../types';
import { I18nProvider } from '../i18n';
import { SiteContext } from '../site';
import type { AdminContext } from './context';

const SECTION_ICONS: Record<string, typeof Home> = {
  hero: Home, about: Info, services: Wrench, destinations: MapPin, packages: Package,
  offers: BadgePercent, gallery: Image, testimonials: Star, team: Users, statistics: BarChart3,
  partners: Handshake, faq: HelpCircle, blog: FileText, contact: Mail, footer: PanelBottom,
};

export function AdminLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [me, setMe] = useState<Me | null>(null);
  const [sections, setSections] = useState<AdminSection[]>([]);
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [bookingsError, setBookingsError] = useState('');
  const [failure, setFailure] = useState<{ status?: number; message: string } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const reloadBookings = useCallback(async () => {
    try {
      setBookings(await fetchBookings());
      setBookingsError('');
    } catch (e) {
      setBookingsError((e as Error).message);
    }
  }, []);

  const load = useCallback(async () => {
    setFailure(null);
    try {
      const [profile, list] = await Promise.all([fetchMe(), fetchSections()]);
      setSections(list);
      setMe(profile);
      void reloadBookings();
    } catch (e) {
      setFailure(e as Error & { status?: number });
    }
  }, [reloadBookings]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => setMenuOpen(false), [pathname]);

  // What previews inside the admin render with. No agency id, so forms cannot send.
  const site = useMemo(() => me && {
    agency: { ...me, id: undefined },
    template: me.template,
    sections: sections.map((s) => ({ ...s, content: s.content ?? {} })),
  }, [me, sections]);

  if (failure?.status === 401) return <Navigate to="/admin/login" replace />;
  if (failure) {
    return (
      <div className="admin-splash">
        <div className="admin-card" role="alert">
          <h2>{failure.status === 403 ? 'Your account is not active' : 'The dashboard could not load'}</h2>
          <p>{failure.message}</p>
          <button type="button" className="btn btn-primary" onClick={load}>Try again</button>
        </div>
      </div>
    );
  }
  if (!me || !site) {
    return <div className="admin-splash" aria-busy="true"><div className="skeleton" style={{ height: '12rem', width: 'min(520px, 90vw)' }} /></div>;
  }

  const pending = bookings?.filter((b) => b.status === 'PENDING').length ?? 0;
  const link = (to: string, Icon: typeof Home, text: string, count = 0) => (
    <NavLink
      key={to} to={to} end={to === '/admin'}
      className={({ isActive }) => `admin-nav-link${isActive ? ' is-active' : ''}`}
    >
      <Icon size={16} /> {text}
      {count > 0 && <span className="nav-count" aria-label={`${count} waiting`}>{count}</span>}
    </NavLink>
  );

  const logout = async () => {
    try {
      await signout();
    } catch (e) {
      // An expired session is already signed out.
      if ((e as { status?: number }).status !== 401) {
        setFailure({ message: 'You are still signed in: the server did not answer. Try again.' });
        return;
      }
    }
    navigate('/admin/login');
  };

  const context: AdminContext = {
    me, reload: load, sections, setSections, bookings, bookingsError, setBookings, reloadBookings,
    updateContent: (id, content) =>
      setSections((prev) => prev.map((s) => (s.templateSectionId === id ? { ...s, content } : s))),
  };

  return (
    <I18nProvider agency={me}><SiteContext.Provider value={site}>
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <div className="admin-brand">
            <strong>{me.name}</strong>
            <button
              type="button" className="admin-menu-btn" aria-label="Open or close the menu"
              aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
          <nav className={`admin-nav${menuOpen ? ' is-open' : ''}`} aria-label="Dashboard">
            {link('/admin', LayoutDashboard, 'Overview')}
            {link('/admin/bookings', Inbox, 'Requests', pending)}
            {link('/admin/offers', BadgePercent, 'Offers')}
            {link('/admin/website-sections', LayoutPanelTop, 'Page order')}
            <span className="admin-nav-group">Website content</span>
            {sections.map((s) => link(
              `/admin/sections/${s.templateSectionId}`,
              SECTION_ICONS[s.sectionKey] ?? FileText,
              s.sectionKey === 'offers' ? 'Offers heading' : s.displayName || s.sectionKey,
            ))}
            <span className="admin-nav-group">Account</span>
            <a className="admin-nav-link" href="/" target="_blank" rel="noreferrer"><ExternalLink size={16} /> View website</a>
            <button type="button" className="admin-nav-link" onClick={logout}><LogOut size={16} /> Sign out</button>
          </nav>
        </aside>
        <main className="admin-body"><Outlet context={context} /></main>
      </div>
    </SiteContext.Provider></I18nProvider>
  );
}
