import { useState } from 'react';
import { Check, X } from 'lucide-react';
import type { WebsiteData } from '../types';
import { shownItems, num, obj, str } from '../types';
import { useI18n } from '../i18n';
import { duration } from '../translations';
import {
  formatDate, formatPrice, getCoordinates, getOfferGallery, isOfferActive, localizeOffer,
  offerUrlId, osmEmbedUrl, slugify, textOf, type RichOffer,
} from '../offer';
import { getSection } from '../components/SectionsView';
import { DetailHead } from '../components/DetailHead';
import { RequestForm } from '../components/RequestForm';
import { useTitle } from '../site';
import { NotFound } from './NotFound';

export function OfferDetail({ data, slug }: { data: WebsiteData | null; slug: string }) {
  const { t, locale, isMain } = useI18n();
  const [photo, setPhoto] = useState(0);

  const found = shownItems<RichOffer>(getSection(data?.sections, 'offers')?.content ?? {}, 'items')
    .filter(isOfferActive)
    .find((o) => offerUrlId(o) === slug || o.id === slug || slugify(str(o, 'title')) === slug);
  const offer = found && (isMain ? found : localizeOffer(found, locale));
  useTitle(offer?.title, data?.agency.name);

  if (!offer) {
    return <NotFound title="detail.notFound" text="detail.notFoundText" to="/offers" link="nav.offers" />;
  }

  const gallery = getOfferGallery(offer);
  const hotel = obj(offer, 'hotel');
  const flight = obj(offer, 'flight');
  const pricing = obj(offer, 'pricing');
  const activities = Array.isArray(offer.activities) ? offer.activities : [];
  const coords = getCoordinates(offer);
  const money = (n: number) => formatPrice(n, offer.currency, locale);
  const label = (k: string) => {
    const s = t(`detail.${k}`);
    return s.startsWith('detail.') ? k : s;
  };
  const place = (kind: 'departure' | 'arrival') => {
    const code = str(flight, `${kind}Airport`);
    return `${str(flight, `${kind}City`)}${code && ` (${code})`}`.trim();
  };
  const facts: [string, string][] = [
    [t('detail.departureDate'), formatDate(offer.departureDate, locale) || t('board.flexible')],
    [t('detail.returnDate'), formatDate(offer.returnDate, locale)],
    [t('detail.duration'), offer.durationDays
      ? [
        duration(offer.durationDays, 'days', locale),
        offer.durationNights && duration(offer.durationNights, 'nights', locale),
      ].filter(Boolean).join(locale === 'ar' ? '، ' : ', ')
      : ''],
    [t('detail.flight'), [place('departure'), place('arrival')].filter(Boolean).join(' – ')],
    [t('detail.airline'), str(flight, 'airline')],
    [t('detail.baggage'), str(flight, 'baggage')],
    [t('detail.hotel'), `${str(hotel, 'name')}${num(hotel, 'stars') ? ` (${num(hotel, 'stars')}★)` : ''}`.trim()],
  ];
  const prices = (['adult', 'child', 'singleSupplement', 'taxes'] as const)
    .filter((k) => num(pricing, k) > 0);

  return (
    <article className="container detail">
      <DetailHead
        title={str(offer, 'title')}
        text={str(offer, 'tagline', str(offer, 'subtitle'))}
        back="/offers"
        backLabel={t('nav.offers')}
      />
      {gallery.length > 0 && (
        <div className="detail-gallery">
          <img className="detail-photo" src={gallery[photo] ?? gallery[0]} alt="" />
          {gallery.length > 1 && (
            <div className="thumbs">
              {gallery.map((src, i) => (
                <button
                  key={i} type="button" aria-pressed={i === photo}
                  aria-label={`${t('detail.photo')} ${i + 1}`} onClick={() => setPhoto(i)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="detail-grid">
        <div className="detail-main">
          <dl className="facts">
            {facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <TextBlock title={t('detail.overview')} text={str(offer, 'overview')} />
          <ListBlock title={t('detail.highlights')} items={offer.highlights} />
          <div className="detail-pair">
            <ListBlock title={t('detail.included')} items={offer.included} icon={<Check size={16} />} />
            <ListBlock title={t('detail.excluded')} items={offer.excluded} icon={<X size={16} />} />
          </div>
          <TextBlock title={t('detail.hotel')} text={str(hotel, 'description')} />
          <ListBlock title={t('detail.amenities')} items={shownItems<string>(hotel, 'amenities')} />
          {activities.length > 0 && (
            <section>
              <h2>{t('detail.activities')}</h2>
              {activities.map((a, i) => (
                <div key={i}><h3>{str(a, 'title')}</h3><p>{str(a, 'description')}</p></div>
              ))}
            </section>
          )}
          {prices.length > 0 && (
            <section>
              <h2>{t('detail.pricing')}</h2>
              <dl className="facts">
                {prices.map((k) => <div key={k}><dt>{t(`detail.${k}`)}</dt><dd>{money(num(pricing, k))}</dd></div>)}
              </dl>
            </section>
          )}
          <TextBlock title={t('detail.requirements')} text={textOf(offer.requirements, label)} />
          <TextBlock title={t('detail.conditions')} text={textOf(offer.conditions, label)} />
          {coords && (
            <iframe
              className="map" title={str(offer, 'destination', str(offer, 'title'))}
              src={osmEmbedUrl(coords.lat, coords.lng)} loading="lazy"
            />
          )}
        </div>
        <aside className="request-panel" id="request">
          {offer.priceFrom ? (
            <p className="request-price">{t('detail.from')} <strong>{money(offer.priceFrom)}</strong> {t('detail.perPerson')}</p>
          ) : <p className="request-price"><strong>{t('board.ask')}</strong></p>}
          <RequestForm key={offer.id} offer={offer} />
        </aside>
      </div>
      <a className="btn btn-primary request-jump" href="#request">{t('detail.book')}</a>
    </article>
  );
}

function TextBlock({ title, text }: { title: string; text: string }) {
  return text ? <section><h2>{title}</h2><p className="pre">{text}</p></section> : null;
}

function ListBlock({ title, items, icon }: { title: string; items?: string[]; icon?: React.ReactNode }) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return (
    <section>
      <h2>{title}</h2>
      <ul className={icon ? 'checks' : 'plain-list'}>
        {items.map((x, i) => <li key={i}>{icon}{x}</li>)}
      </ul>
    </section>
  );
}
