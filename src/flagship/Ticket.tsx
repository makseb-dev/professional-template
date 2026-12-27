import { Link } from 'react-router-dom';
import { ArrowRight, Plane } from 'lucide-react';
import { num, obj, str } from '../types';
import { useI18n } from '../i18n';
import { duration } from '../translations';
import { formatDate, formatPrice, getOfferImage, localizeOffer, offerPlace, offerUrlId, type RichOffer } from '../offer';
import { Photo } from './Photo';

export function useOffer(offer: RichOffer): RichOffer {
  const { locale, isMain } = useI18n();
  return isMain ? offer : localizeOffer(offer, locale);
}

/** Nights when the agency gave them, else days. */
export function useStay(o: RichOffer): string {
  const { locale } = useI18n();
  if (o.durationNights) return duration(o.durationNights, 'nights', locale);
  return o.durationDays ? duration(o.durationDays, 'days', locale) : '';
}

/** The thin space French uses in figures almost disappears in this typeface. */
export function usePrice(o: RichOffer): string {
  const { t, locale } = useI18n();
  return o.priceFrom ? formatPrice(o.priceFrom, o.currency, locale).replace(/\u202f/g, '\u00a0') : t('board.ask');
}

/** Departure and arrival. Null unless both ends are known. */
export function routeOf(o: RichOffer) {
  const flight = obj(o, 'flight');
  const [from, to] = ['departure', 'arrival'].map((end) => {
    const code = str(flight, `${end}Airport`).trim();
    const city = str(flight, `${end}City`).trim();
    return { code: /^[A-Za-z]{3}$/.test(code) ? code.toUpperCase() : '', city: city || code };
  });
  return from.city && to.city ? { from, to } : null;
}

export function Route({ offer }: { offer: RichOffer }) {
  const route = routeOf(offer);
  if (!route) {
    // The title above already says it when there is no separate destination.
    if (!offer.destination || offer.destination === offer.title) return null;
    return (
      <p className="route-place">
        <strong>{offerPlace(offer)}</strong>
        {offer.country && offer.country !== offerPlace(offer) && <span>{offer.country}</span>}
      </p>
    );
  }
  const codes = route.from.code && route.to.code;
  const end = (e: typeof route.from) => (
    <span className="route-end">
      <strong>{codes ? e.code : e.city}</strong>
      {codes && e.city !== e.code && <span>{e.city}</span>}
    </span>
  );
  return (
    <p className={codes ? 'route' : 'route route-cities'}>
      {end(route.from)}
      <span className="route-line" aria-hidden="true"><Plane size={18} /></span>
      {end(route.to)}
    </p>
  );
}

/** An offer as a boarding pass: photo, route, facts, then the price on the stub. */
export function Ticket({ offer }: { offer: RichOffer }) {
  const { t, locale } = useI18n();
  const o = useOffer(offer);
  const price = usePrice(o);
  const discount = num(o, 'discountPercentage');
  const stars = num(obj(o, 'hotel'), 'stars');
  const facts = [
    [t('board.departure'), formatDate(o.departureDate, locale) || t('board.flexible')],
    [t('board.length'), useStay(o)],
    [t('detail.hotel'), stars > 0 && `${stars} ★`],
  ] as const;
  return (
    <Link className="ticket" to={`/offers/${offerUrlId(o)}`}>
      <div className="ticket-photo">
        <Photo src={getOfferImage(o)} alt="" />
        {discount > 0 && <span className="deal"><bdi dir="ltr">−{discount} %</bdi></span>}
      </div>
      <div className="ticket-body">
        <h3>{o.title}</h3>
        <Route offer={o} />
        <dl>
          {facts.map(([k, v]) => v && <div key={k}><dt>{k}</dt><dd><bdi>{v}</bdi></dd></div>)}
        </dl>
      </div>
      <div className="ticket-stub">
        <p>{o.priceFrom ? `${t('detail.from')} ` : ''}<strong>{price}</strong></p>
        <ArrowRight className="flip" size={22} aria-hidden="true" />
      </div>
    </Link>
  );
}
