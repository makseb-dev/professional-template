import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, MessageCircle, Moon, PenLine, Phone, Sun, X } from 'lucide-react';
import type { WebsiteData } from '../types';
import { shownItems, str } from '../types';
import { useTheme } from '../hooks/useTheme';
import { useI18n } from '../i18n';
import { SmartLink } from '../components/SmartLink';
import { agencyContact, navLinks, pageExists, socialLinks, useSite, whatsappUrl } from '../site';
import { LANGUAGE_NAMES, type Locale } from '../translations';

function LanguagePicker() {
  const { locale, languages, setLocale } = useI18n();
  if (languages.length < 2) return null;
  return (
    <label className="lang">
      <span className="sr-only">Langue / اللغة</span>
      <select value={locale} onChange={(e) => setLocale(e.target.value as Locale)}>
        {languages.map((l) => <option key={l} value={l}>{LANGUAGE_NAMES[l]}</option>)}
      </select>
      <ChevronDown size={16} aria-hidden="true" />
    </label>
  );
}

function ThemeButton() {
  const { t } = useI18n();
  const { theme, toggle } = useTheme();
  return (
    <button type="button" className="round-btn" aria-label={t('nav.theme')} onClick={toggle}>
      {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}

const Brand = ({ data }: { data: WebsiteData }) => (
  <Link to="/" className="brand">
    {data.agency.logo ? <img src={data.agency.logo} alt={data.agency.name} /> : <bdi>{data.agency.name}</bdi>}
  </Link>
);

export function Header({ data }: { data: WebsiteData }) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  // A native dialog keeps focus inside, closes on Escape and gives focus back.
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => menu.current?.close(), [pathname]);

  const links = navLinks(data).map((n) => <NavLink key={n.to} to={n.to}>{t(n.key)}</NavLink>);
  const quote = pageExists(data, '/support')
    && <Link className="btn btn-brand" to="/support">{t('request.askTitle')}</Link>;

  return (
    <header className="masthead">
      <div className="container">
        <Brand data={data} />
        <nav className="masthead-nav" aria-label={t('nav.main')}>{links}</nav>
        <div className="masthead-tools">
          <LanguagePicker />
          <ThemeButton />
          {quote}
          <button
            type="button" className="round-btn menu-open" aria-label={t('nav.menu')} aria-haspopup="dialog"
            onClick={() => menu.current?.showModal()}
          >
            <Menu size={24} />
          </button>
        </div>
      </div>
      <dialog
        className="menu" ref={menu} aria-label={t('nav.main')}
        onClick={(e) => (e.target as Element).closest('a') && menu.current?.close()}
      >
        <div className="menu-top">
          <Brand data={data} />
          <button type="button" className="round-btn" aria-label={t('nav.close')} onClick={() => menu.current?.close()}>
            <X size={24} />
          </button>
        </div>
        <nav aria-label={t('nav.main')}>{links}</nav>
        <div className="menu-end">{quote}<LanguagePicker /></div>
      </dialog>
    </header>
  );
}

/** Asks for the trip once more at the end of pages that have no form of their own. */
export function EnquiryBand() {
  const { t } = useI18n();
  const site = useSite();
  const wa = whatsappUrl(agencyContact(site).whatsapp);
  const form = pageExists(site, '/support');
  if (!form && !wa) return null;
  return (
    <section className="band">
      <div className="container">
        <h2>{t('band.title')}</h2>
        <p>{t('band.text')}</p>
        <div className="actions">
          {form && <Link className="btn btn-primary btn-lg" to="/support">{t('request.askTitle')}</Link>}
          {wa && (
            <a className="btn btn-outline btn-lg" href={wa} target="_blank" rel="noreferrer">
              <MessageCircle size={20} aria-hidden="true" /> WhatsApp
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

export function Footer({ data }: { data: WebsiteData }) {
  const { t } = useI18n();
  const content = data.sections.find((s) => s.sectionKey === 'footer')?.content ?? {};
  const contact = agencyContact(data);
  const wa = whatsappUrl(contact.whatsapp);
  const socials = socialLinks(data);
  const links = shownItems<{ label: string; url: string }>(content, 'quickLinks');
  return (
    <footer className="foot">
      <div className="container">
        <p className="wordmark" style={{ '--letters': data.agency.name.length } as React.CSSProperties}>
          <bdi>{data.agency.name}</bdi>
        </p>
        <div className="foot-grid">
          <p>{str(content, 'description')}</p>
          <ul>{links.map((l, i) => <li key={i}><SmartLink to={str(l, 'url')}>{str(l, 'label')}</SmartLink></li>)}</ul>
          <ul>
            {contact.phone && <li><a href={`tel:${contact.phone}`}><bdi dir="ltr">{contact.phone}</bdi></a></li>}
            {wa && <li><a href={wa} target="_blank" rel="noreferrer">WhatsApp</a></li>}
            {contact.email && <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
            {contact.address && <li>{contact.address}</li>}
          </ul>
          <ul>{socials.map((s, i) => <li key={i}><SmartLink to={s.url}>{s.name}</SmartLink></li>)}</ul>
        </div>
        <p className="foot-end">© {new Date().getFullYear()} <bdi>{data.agency.name}</bdi>. {t('footer.rights')}</p>
      </div>
    </footer>
  );
}

/** Phone only. Leaves the screen while a form is visible, so it never covers a field. */
export function ActionBar({ data }: { data: WebsiteData }) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const [formVisible, setFormVisible] = useState(false);
  useEffect(() => {
    const visible = new Set<Element>();
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) visible[e.isIntersecting ? 'add' : 'delete'](e.target);
      setFormVisible(visible.size > 0);
    });
    document.querySelectorAll('.app form').forEach((f) => watch.observe(f));
    return () => { watch.disconnect(); setFormVisible(false); };
  }, [pathname]);

  const { phone, whatsapp } = agencyContact(data);
  const wa = whatsappUrl(whatsapp);
  const quote = pageExists(data, '/support');
  // The offer page has its own booking button.
  if (/^\/offers\/./.test(pathname) || (!phone && !wa && !quote)) return null;
  return (
    <div className="action-bar" data-away={formVisible || undefined}>
      {phone && <a href={`tel:${phone}`}><Phone size={20} aria-hidden="true" />{t('bar.call')}</a>}
      {wa && <a href={wa} target="_blank" rel="noreferrer"><MessageCircle size={20} aria-hidden="true" />WhatsApp</a>}
      {quote && <Link to="/support"><PenLine size={20} aria-hidden="true" />{t('bar.request')}</Link>}
    </div>
  );
}
