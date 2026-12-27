import type { ComponentType, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import type { SectionContent } from '../types';
import { num, obj, shownItems, str } from '../types';
import { useI18n } from '../i18n';
import { formatDate, itemSlug } from '../offer';
import { activeOffers, agencyContact, pageExists, useSite, whatsappUrl } from '../site';
import type { BlogItem, DestCard, PkgItem, SectionProps } from '../components/SectionRenderers';
import { RequestForm } from '../components/RequestForm';
import { SmartLink } from '../components/SmartLink';
import { Board, Finder } from './Departures';
import { iconFor } from './icons';
import { Photo } from './Photo';
import { Ticket } from './Ticket';

type Item = Record<string, unknown>;

/** `featured` is the home page: a heading, and only the first few items. */
function Section({
  name, content, featured, more, children,
}: SectionProps & { name: string; more?: string; children: ReactNode }) {
  const { t } = useI18n();
  const heading = str(content, 'heading');
  const text = str(content, 'description');
  return (
    <section className={`part part-${name}`}>
      <div className="container">
        {featured && (heading || text || more) && (
          <div className="part-head">
            {heading && <h2>{heading}</h2>}
            {text && <p>{text}</p>}
            {more && <Link className="text-link" to={more}>{t('common.viewAll')}</Link>}
          </div>
        )}
        <div className="part-body">{children}</div>
      </div>
    </section>
  );
}

function Hero({ content }: SectionProps) {
  const primary = obj(content, 'ctaButton');
  const secondary = obj(content, 'secondaryCTA');
  return (
    <>
      <section className={`cover cover-${str(content, 'placement', 'left')}`}>
        <Photo src={str(content, 'backgroundImage')} sizes="100vw" eager />
        <div className="container">
          <h1>{str(content, 'title')}</h1>
          <div className="cover-side">
            {str(content, 'subtitle') && <p className="cover-sub">{str(content, 'subtitle')}</p>}
            {str(content, 'description') && <p>{str(content, 'description')}</p>}
            <div className="actions">
              {str(primary, 'text') && (
                <SmartLink className="btn btn-primary btn-lg" to={str(primary, 'link')} fallback="/offers">
                  {str(primary, 'text')}
                </SmartLink>
              )}
              {str(secondary, 'text') && (
                <SmartLink className="btn btn-outline btn-lg" to={str(secondary, 'link')} fallback="/support">
                  {str(secondary, 'text')}
                </SmartLink>
              )}
            </div>
          </div>
        </div>
      </section>
      <div className="finder-strip"><div className="container"><Finder /></div></div>
      <Board />
    </>
  );
}

function StatRow({ items }: { items: [string, string][] }) {
  if (items.length === 0) return null;
  return (
    <dl className="figures">
      {items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd><bdi>{value}</bdi></dd></div>)}
    </dl>
  );
}

function About({ content, featured }: SectionProps) {
  const { t } = useI18n();
  const stats = shownItems<Item>(content, 'statistics').filter((s) => str(s, 'value'));
  const image = str(content, 'image');
  const points = (['mission', 'vision'] as const).filter((k) => str(content, k));
  return (
    <section className="part part-about">
      <div className="container">
        <div className={image ? 'story' : 'story story-plain'}>
          <div>
            {featured && <h2>{str(content, 'heading')}</h2>}
            <p className="story-text">{str(content, 'content')}</p>
            {points.length > 0 && (
              <dl className="story-points">
                {points.map((k) => <div key={k}><dt>{t(`about.${k}`)}</dt><dd>{str(content, k)}</dd></div>)}
              </dl>
            )}
          </div>
          {image && <Photo src={image} sizes="(max-width: 860px) 100vw, 50vw" />}
        </div>
        <StatRow items={stats.map((s) => [str(s, 'label'), str(s, 'value')])} />
      </div>
    </section>
  );
}

function Statistics({ content }: SectionProps) {
  const { t } = useI18n();
  const items = ['toursCompleted', 'happyClients', 'countriesCovered', 'yearsExperience']
    .filter((k) => str(content, k))
    .map((k): [string, string] => [t(`stat.${k}`), str(content, k)]);
  if (items.length === 0) return null;
  return <Section content={content} name="statistics"><StatRow items={items} /></Section>;
}

function Services(props: SectionProps) {
  const items = shownItems<Item>(props.content, 'items');
  if (items.length === 0) return null;
  const icons = items.map((it) => iconFor(str(it, 'icon')));
  // One unknown or repeated icon says nothing about its service: number them all instead.
  const useIcons = icons.every(Boolean) && new Set(icons).size === icons.length;
  return (
    <Section {...props} name="services">
      <ul className="services-list">
        {items.map((it, i) => {
          const Icon = icons[i];
          return (
            <li key={i}>
              <span className="service-mark" aria-hidden="true">{useIcons && Icon ? <Icon size={28} strokeWidth={1.5} /> : i + 1}</span>
              <div>
                <h3>{str(it, 'title')}</h3>
                <p>{str(it, 'description')}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

function Destinations(props: SectionProps) {
  const cards = shownItems<DestCard>(props.content, 'cards');
  if (cards.length === 0) return null;
  const card = (c: DestCard, i: number) => (
    <li key={i}>
      <Link className="place" to={`/destinations/${itemSlug(c, str(c, 'title'), i)}`}>
        <Photo src={str(c, 'image')} sizes={i ? '(max-width: 760px) 50vw, 25vw' : '(max-width: 760px) 100vw, 50vw'} />
        <div>
          <h3>{str(c, 'title')}</h3>
          {str(c, 'shortDescription') && <p>{str(c, 'shortDescription')}</p>}
          {str(c, 'price') && <span><bdi>{str(c, 'price')}</bdi></span>}
        </div>
      </Link>
    </li>
  );
  const first = cards.slice(0, 5);
  const rest = props.featured ? [] : cards.slice(5);
  return (
    <Section {...props} name="destinations" more="/destinations">
      <ul className="mosaic" data-count={first.length}>{first.map(card)}</ul>
      {rest.length > 0 && <ul className="mosaic-more">{rest.map((c, i) => card(c, i + 5))}</ul>}
    </Section>
  );
}

function Packages(props: SectionProps) {
  const items = shownItems<PkgItem>(props.content, 'items').slice(0, props.featured ? 3 : undefined);
  if (items.length === 0) return null;
  return (
    <Section {...props} name="packages" more="/packages">
      <ul className="trips">
        {items.map((it, i) => {
          const stops = (Array.isArray(it.features) ? it.features : []).filter((f) => typeof f === 'string' && f).slice(0, 3);
          return (
            <li key={i}>
              <Link className="trip" to={`/packages/${itemSlug(it, str(it, 'title'), i)}`}>
                <div className="trip-photo">
                  <Photo src={str(it, 'image')} />
                  {str(it, 'duration') && <span className="chip">{str(it, 'duration')}</span>}
                </div>
                <div className="trip-body">
                  <h3>{str(it, 'title')}</h3>
                  {str(it, 'destination') && <p>{str(it, 'destination')}</p>}
                  {stops.length > 0 && <ul className="stops">{stops.map((s, j) => <li key={j}>{s}</li>)}</ul>}
                  {str(it, 'price') && <strong><bdi>{str(it, 'price')}</bdi></strong>}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/** No departures: say so, and offer the two ways to ask for a trip. */
export function NoOffers({ children }: { children?: ReactNode }) {
  const { t } = useI18n();
  const site = useSite();
  const wa = whatsappUrl(agencyContact(site).whatsapp);
  return (
    <div className="no-offers">
      <div>
        <h3>{t('offers.emptyTitle')}</h3>
        <p>{t('offers.emptyText')}</p>
        <div className="actions">
          {!children && pageExists(site, '/support') && (
            <Link className="btn btn-primary btn-lg" to="/support">{t('request.askTitle')}</Link>
          )}
          {wa && (
            <a className="btn btn-whatsapp btn-lg" href={wa} target="_blank" rel="noreferrer">
              <MessageCircle size={20} aria-hidden="true" /> WhatsApp
            </a>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

function Offers(props: SectionProps) {
  const items = activeOffers(useSite()).slice(0, props.featured ? 3 : undefined);
  return (
    <Section {...props} name="offers" more={items.length ? '/offers' : undefined}>
      {items.length
        ? <ul className="tickets">{items.map((o, i) => <li key={o.id || i}><Ticket offer={o} /></li>)}</ul>
        : <NoOffers />}
    </Section>
  );
}

function Gallery(props: SectionProps) {
  const images = shownItems<string>(props.content, 'images').slice(0, props.featured ? 6 : undefined);
  if (images.length === 0) return null;
  return (
    <Section {...props} name="gallery" more="/gallery">
      <div className="wall">{images.map((src, i) => <Photo key={i} src={src} />)}</div>
    </Section>
  );
}

function Quote({ item }: { item: Item }) {
  return (
    <figure>
      <blockquote>{str(item, 'text')}</blockquote>
      <figcaption>
        {str(item, 'authorImage') && <img src={str(item, 'authorImage')} alt="" loading="lazy" />}
        <span>{str(item, 'authorName')}</span>
        {num(item, 'rating') > 0 && <bdi dir="ltr">{num(item, 'rating')} / 5</bdi>}
      </figcaption>
    </figure>
  );
}

function Testimonials(props: SectionProps) {
  const [first, ...others] = shownItems<Item>(props.content, 'items');
  if (!first) return null;
  return (
    <Section {...props} name="testimonials">
      <div className="voice"><Quote item={first} /></div>
      {others.length > 0 && <div className="voices">{others.map((q, i) => <Quote key={i} item={q} />)}</div>}
    </Section>
  );
}

function Team(props: SectionProps) {
  const items = shownItems<SectionContent>(props.content, 'items');
  if (items.length === 0) return null;
  return (
    <Section {...props} featured name="team">
      <ul className="crew">
        {items.map((m, i) => (
          <li key={i}>
            <Photo src={str(m, 'photo')} sizes="(max-width: 760px) 50vw, 25vw" />
            <h3>{str(m, 'name')}</h3>
            <p>{str(m, 'position')}</p>
            {shownItems<Item>(m, 'socialLinks').map((s, j) => (
              <SmartLink key={j} className="text-link" to={str(s, 'url')}>{str(s, 'platform')}</SmartLink>
            ))}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Partners(props: SectionProps) {
  const items = shownItems<Item>(props.content, 'items');
  if (items.length === 0) return null;
  return (
    <Section {...props} featured name="partners">
      <ul className="logos">
        {items.map((p, i) => (
          <li key={i}>
            {str(p, 'logo') ? <img src={str(p, 'logo')} alt={str(p, 'name')} loading="lazy" /> : str(p, 'name')}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Faq({ content }: SectionProps) {
  const items = shownItems<Item>(content, 'items');
  if (items.length === 0) return null;
  return (
    <Section content={content} featured name="faq">
      <div className="answers">
        {items.map((q, i) => (
          <details key={i}>
            <summary>{str(q, 'question')}</summary>
            <p>{str(q, 'answer')}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

function Blog(props: SectionProps) {
  const { locale } = useI18n();
  const items = shownItems<BlogItem>(props.content, 'items').slice(0, props.featured ? 4 : undefined);
  if (items.length === 0) return null;
  return (
    <Section {...props} name="blog" more="/blog">
      <ul className="stories" data-count={items.length}>
        {items.map((b, i) => (
          <li key={i}>
            <Link to={`/blog/${itemSlug(b, str(b, 'title'), i)}`}>
              <Photo src={str(b, 'cover')} sizes={i ? '160px' : '(max-width: 860px) 100vw, 58vw'} />
              <div>
                <p>{formatDate(str(b, 'date'), locale)}</p>
                <h3>{str(b, 'title')}</h3>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Contact({ content, featured }: SectionProps) {
  const { t } = useI18n();
  const site = useSite();
  const fallback = agencyContact(site);
  const phone = str(content, 'phone', fallback.phone);
  const email = str(content, 'email', fallback.email);
  const address = str(content, 'address', fallback.address);
  const wa = whatsappUrl(str(content, 'whatsapp', phone));
  const map = str(content, 'googleMap');
  return (
    <section className="part part-contact">
      <div className="container">
        <div>
          {featured && <h2>{str(content, 'heading', t('band.title'))}</h2>}
          <p>{t('band.text')}</p>
          <dl>
            {wa && <div><dt>WhatsApp</dt><dd><a href={wa} target="_blank" rel="noreferrer">{t('contact.write')}</a></dd></div>}
            {phone && <div><dt>{t('contact.call')}</dt><dd><a href={`tel:${phone}`}><bdi dir="ltr">{phone}</bdi></a></dd></div>}
            {email && <div><dt>{t('contact.email')}</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div>}
            {address && <div><dt>{t('contact.office')}</dt><dd>{address}</dd></div>}
          </dl>
          {!featured && /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(map) && (
            <iframe className="map" title={t('contact.office')} src={map} loading="lazy" />
          )}
        </div>
        <div className="sheet"><RequestForm /></div>
      </div>
    </section>
  );
}

export const FLAGSHIP_RENDERERS: Record<string, ComponentType<SectionProps>> = {
  hero: Hero, about: About, services: Services, destinations: Destinations, packages: Packages, offers: Offers,
  gallery: Gallery, testimonials: Testimonials, team: Team, statistics: Statistics, partners: Partners, faq: Faq,
  blog: Blog, contact: Contact,
};
