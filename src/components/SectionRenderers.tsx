import type { ComponentType, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, Compass, MapPin, Plane, ShieldCheck, Sparkles, Star, Users,
} from 'lucide-react';
import type { SectionContent } from '../types';
import { shownItems, num, obj, str } from '../types';
import { useI18n } from '../i18n';
import { duration } from '../translations';
import {
  byDeparture, formatDate, formatPrice, getOfferImage, isOfferActive, itemSlug, localizeOffer,
  offerUrlId, type RichOffer,
} from '../offer';
import { agencyContact, isPremium, useSite, whatsappUrl } from '../site';
import { RequestForm } from './RequestForm';
import { SmartLink } from './SmartLink';

/**
 * `featured` is the home page version: it shows the section heading and only
 * the first few items. Inner pages already carry the heading in their banner.
 */
export interface SectionProps {
  content: SectionContent;
  featured?: boolean;
}

function Shell({
  name, content, featured, more, children,
}: SectionProps & { name: string; more?: string; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <section className={`section section-${name}`}>
      <div className="container">
        {featured && (
          <div className="section-head">
            <h2>{str(content, 'heading')}</h2>
            {str(content, 'description') && <p>{str(content, 'description')}</p>}
            {more && <Link className="more-link" to={more}>{t('common.viewAll')}</Link>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

/* ============================== HERO ============================== */
function DeparturesBoard() {
  const { t, locale, isMain } = useI18n();
  const site = useSite();
  const section = site?.sections.find((s) => s.sectionKey === 'offers' && s.isEnabled !== false);
  const offers = shownItems<RichOffer>(section?.content ?? {}, 'items')
    .filter(isOfferActive)
    .sort(byDeparture)
    .slice(0, 5);
  if (offers.length === 0) return null;
  return (
    <div className="board">
      <div className="board-head" aria-hidden="true">
        <span>{t('board.destination')}</span>
        <span>{t('board.departure')}</span>
        <span>{t('board.length')}</span>
        <span>{t('board.price')}</span>
      </div>
      <ul>
        {offers.map((raw, i) => {
          const o = isMain ? raw : localizeOffer(raw, locale);
          return (
            <li key={offerUrlId(o)} style={{ animationDelay: `${i * 90}ms` }}>
              <Link to={`/offers/${offerUrlId(o)}`}>
                <strong>{str(o, 'destination', str(o, 'title'))}</strong>
                <span>{formatDate(o.departureDate, locale) || t('board.flexible')}</span>
                <span>{o.durationDays ? duration(o.durationDays, 'days', locale) : ''}</span>
                <span className="board-price">
                  {o.priceFrom ? formatPrice(o.priceFrom, o.currency, locale) : t('board.ask')}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Hero({ content }: SectionProps) {
  const site = useSite();
  const primary = obj(content, 'ctaButton');
  const secondary = obj(content, 'secondaryCTA');
  const image = str(content, 'backgroundImage');
  return (
    <section className={`hero hero-${str(content, 'placement', 'left')}`}>
      {image && <div className="hero-media"><img src={image} alt="" fetchPriority="high" /></div>}
      <div className="container hero-content">
        <h1>{str(content, 'title')}</h1>
        <p className="hero-sub">{str(content, 'subtitle')}</p>
        <p className="hero-lead">{str(content, 'description')}</p>
        <div className="hero-cta">
          {str(primary, 'text') && (
            <SmartLink className="btn btn-primary btn-lg" to={str(primary, 'link', '/offers')}>
              {str(primary, 'text')}
            </SmartLink>
          )}
          {str(secondary, 'text') && (
            <SmartLink className="btn btn-outline btn-lg" to={str(secondary, 'link', '/support')}>
              {str(secondary, 'text')}
            </SmartLink>
          )}
        </div>
      </div>
      {!isPremium(site) && <div className="container"><DeparturesBoard /></div>}
    </section>
  );
}

/* ============================== ABOUT ============================== */
export function About({ content, featured }: SectionProps) {
  const { t } = useI18n();
  const stats = shownItems<Record<string, unknown>>(content, 'statistics').filter((s) => str(s, 'value'));
  const image = str(content, 'image');
  return (
    <section className="section section-about">
      <div className={`container about-grid${image ? '' : ' no-image'}`}>
        <div>
          {featured && <h2>{str(content, 'heading')}</h2>}
          <p className="lead">{str(content, 'content')}</p>
          <dl className="about-points">
            {(['mission', 'vision'] as const).map((k) => str(content, k) && (
              <div key={k}><dt>{t(`about.${k}`)}</dt><dd>{str(content, k)}</dd></div>
            ))}
          </dl>
          <StatRow items={stats.map((s) => [str(s, 'label'), str(s, 'value')])} />
        </div>
        {image && <div className="about-media"><img src={image} alt="" loading="lazy" /></div>}
      </div>
    </section>
  );
}

function StatRow({ items }: { items: [string, string][] }) {
  if (items.length === 0) return null;
  return (
    <dl className="stat-row">
      {items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}

export function Statistics({ content }: SectionProps) {
  const { t } = useI18n();
  const items = ['toursCompleted', 'happyClients', 'countriesCovered', 'yearsExperience']
    .filter((k) => str(content, k))
    .map((k): [string, string] => [t(`stat.${k}`), str(content, k)]);
  if (items.length === 0) return null;
  return <section className="section section-statistics"><div className="container"><StatRow items={items} /></div></section>;
}

/* ============================== SERVICES ============================== */
const ICONS: Record<string, typeof Plane> = {
  plane: Plane, building: Building2, shield: ShieldCheck, users: Users, compass: Compass, map: MapPin,
};

export function Services(props: SectionProps) {
  const items = shownItems<Record<string, unknown>>(props.content, 'items');
  if (items.length === 0) return null;
  return (
    <Shell {...props} name="services">
      <ul className="services">
        {items.map((it, i) => {
          const Icon = ICONS[str(it, 'icon').toLowerCase()] ?? Sparkles;
          return (
            <li key={i}>
              <Icon size={24} aria-hidden="true" />
              <h3>{str(it, 'title')}</h3>
              <p>{str(it, 'description')}</p>
            </li>
          );
        })}
      </ul>
    </Shell>
  );
}

/* ============================== DESTINATIONS ============================== */
export interface DestCard { title: string; image: string; shortDescription: string; price: string }

export function Destinations(props: SectionProps) {
  const cards = shownItems<DestCard>(props.content, 'cards').slice(0, props.featured ? 4 : undefined);
  if (cards.length === 0) return null;
  return (
    <Shell {...props} name="destinations" more="/destinations">
      <ul className="destinations">
        {cards.map((c, i) => (
          <li key={i}>
            <Link className="destination" to={`/destinations/${itemSlug(c, str(c, 'title'), i)}`}>
              <div className="media">{str(c, 'image') && <img src={c.image} alt="" loading="lazy" />}</div>
              <div className="destination-text">
                <h3>{str(c, 'title')}</h3>
                <p>{str(c, 'shortDescription')}</p>
                <span>{str(c, 'price')}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

/* ============================== PACKAGES ============================== */
export interface PkgItem {
  title: string; destination: string; duration: string; price: string;
  rating: number; image: string; features: string[];
}

export function Packages(props: SectionProps) {
  const items = shownItems<PkgItem>(props.content, 'items').slice(0, props.featured ? 3 : undefined);
  if (items.length === 0) return null;
  return (
    <Shell {...props} name="packages" more="/packages">
      <div className="card-grid">
        {items.map((it, i) => (
          <Link key={i} className="tile" to={`/packages/${itemSlug(it, str(it, 'title'), i)}`}>
            <div className="media">{str(it, 'image') && <img src={it.image} alt="" loading="lazy" />}</div>
            <div className="tile-body">
              <h3>{str(it, 'title')}</h3>
              <p>{[str(it, 'destination'), str(it, 'duration')].filter(Boolean).join(', ')}</p>
              <p className="tile-price">{str(it, 'price')}</p>
            </div>
          </Link>
        ))}
      </div>
    </Shell>
  );
}

/* ============================== OFFERS ============================== */
export function OfferCard({ offer }: { offer: RichOffer }) {
  const { t, locale, isMain } = useI18n();
  const o = isMain ? offer : localizeOffer(offer, locale);
  const image = getOfferImage(o);
  const discount = num(o, 'discountPercentage');
  const rating = num(o, 'rating');
  const facts = [
    formatDate(o.departureDate, locale) || t('board.flexible'),
    o.durationDays ? duration(o.durationDays, 'days', locale) : '',
  ].filter(Boolean).join(locale === 'ar' ? '، ' : ', ');
  return (
    <Link className="offer-card" to={`/offers/${offerUrlId(o)}`}>
      <div className="media">
        {image && <img src={image} alt="" loading="lazy" />}
        {discount > 0 && <span className="discount">−{discount} %</span>}
      </div>
      <div className="offer-body">
        <h3>{str(o, 'title')}</h3>
        <p className="offer-facts">{facts}</p>
        <p className="offer-sub">{str(o, 'tagline', str(o, 'subtitle'))}</p>
        {rating > 0 && (
          <p className="offer-rating"><Star size={14} fill="currentColor" aria-hidden="true" /> {rating.toFixed(1)} / 5</p>
        )}
        <p className="offer-price">
          {o.priceFrom
            ? <>{t('detail.from')} <strong>{formatPrice(o.priceFrom, o.currency, locale)}</strong></>
            : <strong>{t('board.ask')}</strong>}
        </p>
      </div>
    </Link>
  );
}

export function Offers(props: SectionProps) {
  const items = shownItems<RichOffer>(props.content, 'items')
    .filter(isOfferActive)
    .sort(byDeparture)
    .slice(0, props.featured ? 3 : undefined);
  if (items.length === 0) return null;
  return (
    <Shell {...props} name="offers" more="/offers">
      <div className="offer-grid">
        {items.map((o, i) => <OfferCard key={o.id || i} offer={o} />)}
      </div>
    </Shell>
  );
}

/* ============================== GALLERY ============================== */
export function Gallery(props: SectionProps) {
  const images = shownItems<string>(props.content, 'images').slice(0, props.featured ? 6 : undefined);
  if (images.length === 0) return null;
  return (
    <Shell {...props} name="gallery" more="/gallery">
      <div className={str(props.content, 'layout') === 'masonry' ? 'gallery is-masonry' : 'gallery'}>
        {images.map((src, i) => <img key={i} src={src} alt="" loading="lazy" />)}
      </div>
    </Shell>
  );
}

/* ============================== PEOPLE ============================== */
export function Testimonials(props: SectionProps) {
  const items = shownItems<Record<string, unknown>>(props.content, 'items');
  if (items.length === 0) return null;
  return (
    <Shell {...props} name="testimonials">
      <div className="quotes">
        {items.map((q, i) => (
          <figure key={i}>
            <blockquote>{str(q, 'text')}</blockquote>
            <figcaption>
              {str(q, 'authorImage') && <img src={str(q, 'authorImage')} alt="" loading="lazy" />}
              {str(q, 'authorName')}
              {num(q, 'rating') > 0 && <span>{num(q, 'rating')} / 5</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    </Shell>
  );
}

export function Team(props: SectionProps) {
  const items = shownItems<SectionContent>(props.content, 'items');
  if (items.length === 0) return null;
  return (
    <Shell {...props} featured name="team">
      <ul className="team">
        {items.map((m, i) => (
          <li key={i}>
            {str(m, 'photo') && <img src={str(m, 'photo')} alt="" loading="lazy" />}
            <h3>{str(m, 'name')}</h3>
            <p>{str(m, 'position')}</p>
            {shownItems<Record<string, unknown>>(m, 'socialLinks').map((s, j) => (
              <SmartLink key={j} to={str(s, 'url')}>{str(s, 'platform')}</SmartLink>
            ))}
          </li>
        ))}
      </ul>
    </Shell>
  );
}

export function Partners(props: SectionProps) {
  const items = shownItems<Record<string, unknown>>(props.content, 'items');
  if (items.length === 0) return null;
  return (
    <Shell {...props} featured name="partners">
      <ul className="partners">
        {items.map((p, i) => (
          <li key={i}>
            {str(p, 'logo') ? <img src={str(p, 'logo')} alt={str(p, 'name')} loading="lazy" /> : str(p, 'name')}
          </li>
        ))}
      </ul>
    </Shell>
  );
}

/* ============================== FAQ ============================== */
export function Faq({ content }: SectionProps) {
  const items = shownItems<Record<string, unknown>>(content, 'items');
  if (items.length === 0) return null;
  return (
    <Shell content={content} featured name="faq">
      <div className="faq-list">
        {items.map((q, i) => (
          <details key={i}>
            <summary>{str(q, 'question')}</summary>
            <p>{str(q, 'answer')}</p>
          </details>
        ))}
      </div>
    </Shell>
  );
}

/* ============================== BLOG ============================== */
export interface BlogItem { title: string; cover: string; author: string; content: string; date: string }

export function Blog(props: SectionProps) {
  const { locale } = useI18n();
  const items = shownItems<BlogItem>(props.content, 'items').slice(0, props.featured ? 3 : undefined);
  if (items.length === 0) return null;
  return (
    <Shell {...props} name="blog" more="/blog">
      <div className="card-grid">
        {items.map((b, i) => (
          <Link key={i} className="tile" to={`/blog/${itemSlug(b, str(b, 'title'), i)}`}>
            <div className="media">{str(b, 'cover') && <img src={b.cover} alt="" loading="lazy" />}</div>
            <div className="tile-body">
              <h3>{str(b, 'title')}</h3>
              <p>{formatDate(str(b, 'date'), locale)}</p>
            </div>
          </Link>
        ))}
      </div>
    </Shell>
  );
}

/* ============================== CONTACT ============================== */
export function Contact({ content, featured }: SectionProps) {
  const { t } = useI18n();
  const site = useSite();
  const fallback = agencyContact(site);
  const phone = str(content, 'phone', fallback.phone);
  const email = str(content, 'email', fallback.email);
  const address = str(content, 'address', fallback.address);
  const wa = whatsappUrl(str(content, 'whatsapp', phone));
  const map = str(content, 'googleMap');
  return (
    <section className="section section-contact">
      <div className="container contact-grid">
        <div>
          {featured && <h2>{str(content, 'heading')}</h2>}
          <dl className="contact-list">
            {phone && <div><dt>{t('contact.call')}</dt><dd><a href={`tel:${phone}`}>{phone}</a></dd></div>}
            {wa && <div><dt>WhatsApp</dt><dd><a href={wa} target="_blank" rel="noreferrer">{t('contact.write')}</a></dd></div>}
            {email && <div><dt>{t('contact.email')}</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div>}
            {address && <div><dt>{t('contact.office')}</dt><dd>{address}</dd></div>}
          </dl>
          {/^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(map) && (
            <iframe className="map" title={t('contact.office')} src={map} loading="lazy" />
          )}
        </div>
        <RequestForm />
      </div>
    </section>
  );
}

export const SECTION_RENDERERS: Record<string, ComponentType<SectionProps>> = {
  hero: Hero,
  about: About,
  services: Services,
  destinations: Destinations,
  packages: Packages,
  offers: Offers,
  gallery: Gallery,
  testimonials: Testimonials,
  team: Team,
  statistics: Statistics,
  partners: Partners,
  faq: Faq,
  blog: Blog,
  contact: Contact,
};
