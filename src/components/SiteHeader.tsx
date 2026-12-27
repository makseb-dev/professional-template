import { Link, NavLink, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import type { WebsiteData } from '../types';
import { shownItems, isEnabled } from '../types';
import { NAV_LINKS } from '../config';
import { useTheme } from '../hooks/useTheme';
import { useI18n } from '../i18n';
import { LANGUAGE_NAMES, type Locale } from '../translations';

export function SiteHeader({ data }: { data: WebsiteData | null }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { t, locale, languages, setLocale } = useI18n();
  const { pathname } = useLocation();

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const name = data?.agency.name ?? '';
  const links = NAV_LINKS.filter(({ section, list }) => {
    if (!section) return true;
    const s = data?.sections.find((x) => x.sectionKey === section);
    return s && isEnabled(s) && (!list || shownItems(s.content, list).length > 0);
  }).map((n) => (
    <NavLink key={n.to} to={n.to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
      {t(n.key)}
    </NavLink>
  ));

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="site-brand">
          {data?.agency.logo ? <img src={data.agency.logo} alt={name} /> : name}
        </Link>
        <nav className="nav-desktop" aria-label={t('nav.main')}>{links}</nav>
        <div className="header-actions">
          {languages.length > 1 && (
            <select
              className="header-btn lang-select"
              aria-label="Langue / اللغة"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
            >
              {languages.map((l) => <option key={l} value={l}>{LANGUAGE_NAMES[l]}</option>)}
            </select>
          )}
          <button type="button" className="header-btn" aria-label={t('nav.theme')} onClick={toggle}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            type="button"
            className="header-btn menu-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={t('nav.menu')}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {menuOpen && <nav className="container mobile-menu" aria-label={t('nav.main')}>{links}</nav>}
    </header>
  );
}
