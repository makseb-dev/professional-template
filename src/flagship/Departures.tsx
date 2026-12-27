import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useI18n } from '../i18n';
import { formatDate, hasFlight, offerPlace, offerUrlId, type RichOffer } from '../offer';
import { activeOffers, useSite } from '../site';
import { routeOf, useOffer, usePrice, useStay } from './Ticket';

/* ---------- Trip finder ---------- */

/** Filters /offers through its address, so a search can be shared. */
export function Finder() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const offers = activeOffers(useSite());
  if (offers.length < 2) return null;

  const places = [...new Set(offers.map(offerPlace))].sort((a, b) => a.localeCompare(b, locale));
  const months = [...new Set(offers.map((o) => o.departureDate?.slice(0, 7)).filter((m) => m && /^\d{4}-\d\d$/.test(m)))] as string[];
  const flights = offers.filter(hasFlight).length;
  const monthName = (m: string) => new Date(`${m}-01T00:00:00Z`)
    .toLocaleDateString(locale === 'ar' ? 'ar-DZ' : locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const chosen = [...new FormData(e.currentTarget)].filter(([, v]) => v) as [string, string][];
    navigate({ pathname: '/offers', search: new URLSearchParams(chosen).toString() });
  };

  return (
    <form className="finder" role="search" aria-label={t('finder.title')} onSubmit={submit} key={params.toString()}>
      <label className="finder-field">
        <span>{t('board.destination')}</span>
        <select name="destination" defaultValue={params.get('destination') ?? ''}>
          <option value="">{t('finder.anywhere')}</option>
          {places.map((p) => <option key={p}>{p}</option>)}
        </select>
        <ChevronDown size={18} aria-hidden="true" />
      </label>
      {months.length > 1 && (
        <label className="finder-field">
          <span>{t('finder.month')}</span>
          <select name="month" defaultValue={params.get('month') ?? ''}>
            <option value="">{t('finder.anytime')}</option>
            {months.map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
          </select>
          <ChevronDown size={18} aria-hidden="true" />
        </label>
      )}
      {flights > 0 && flights < offers.length && (
        <label className="finder-check">
          <input type="checkbox" name="flight" value="1" defaultChecked={params.has('flight')} />
          {t('offers.flights')}
        </label>
      )}
      <button className="btn btn-brand btn-lg" type="submit">{t('finder.submit')}</button>
    </form>
  );
}

/* ---------- Split-flap board ---------- */

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const TICK = 48;
const MAX_TILES = 14;
const splits = (text: string) => text.length <= MAX_TILES && !/\p{Script=Arabic}/u.test(text);

/**
 * One tile per letter. Arabic letters join, and long names would not fit, so
 * those stay whole. `tick` is null once the board is still.
 */
function Flaps({ text, width, row, tick }: { text: string; width: number; row: number; tick: number | null }) {
  if (!splits(text)) return <strong className="flaps-whole">{text}</strong>;
  const letters = [...text.toUpperCase().padEnd(width)];
  return (
    <strong className="flaps">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" dir="ltr">
        {letters.map((letter, i) => {
          const turning = tick !== null && tick < 5 + row * 3 + i;
          const face = turning ? LETTERS[(tick * 7 + i * 5 + row * 3) % 26] : letter;
          return <i key={i} data-turning={turning || undefined}>{face.trim()}</i>;
        })}
      </span>
    </strong>
  );
}

function BoardRow({ offer, width, row, tick }: { offer: RichOffer; width: number; row: number; tick: number | null }) {
  const { t, locale } = useI18n();
  const o = useOffer(offer);
  const stay = useStay(o);
  const price = usePrice(o);
  const route = routeOf(o);
  return (
    <li>
      <Link to={`/offers/${offerUrlId(o)}`}>
        <Flaps text={offerPlace(o)} width={width} row={row} tick={tick} />
        <span className="board-date">{formatDate(o.departureDate, locale) || t('board.flexible')}</span>
        <span className="board-route">
          {route && (route.from.code && route.to.code
            ? <bdi dir="ltr">{route.from.code} – {route.to.code}</bdi>
            : `${route.from.city} – ${route.to.city}`)}
        </span>
        <span className="board-stay">{stay}</span>
        <span className="board-price">{price}</span>
      </Link>
    </li>
  );
}

export function Board() {
  const { t } = useI18n();
  const offers = activeOffers(useSite()).slice(0, 5);
  const list = useRef<HTMLUListElement>(null);
  const [tick, setTick] = useState<number | null>(null);
  const places = offers.map(offerPlace).filter(splits);
  const width = Math.max(0, ...places.map((p) => p.length));
  const last = 5 + offers.length * 3 + width;

  // Turns once, the first time the board is on screen.
  useEffect(() => {
    if (!list.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      let n = 0;
      setTick(0);
      timer = window.setInterval(() => {
        n += 1;
        if (n > last) clearInterval(timer);
        setTick(n > last ? null : n);
      }, TICK);
    }, { threshold: 0.35 });
    seen.observe(list.current);
    return () => { seen.disconnect(); clearInterval(timer); setTick(null); };
  }, [last]);

  if (offers.length === 0) return null;
  return (
    <div className="board" style={{ '--tiles': Math.max(width, 6) } as React.CSSProperties}>
      <div className="container">
        <div className="board-top">
          <h2>{t('board.title')}</h2>
          <Link className="text-link" to="/offers">{t('board.all')}</Link>
        </div>
        <div className="board-head" aria-hidden="true">
          <span>{t('board.destination')}</span>
          <span>{t('board.departure')}</span>
          <span>{offers.some(routeOf) && t('detail.flight')}</span>
          <span>{t('board.length')}</span>
          <span>{t('board.price')}</span>
        </div>
        <ul ref={list}>
          {offers.map((o, i) => <BoardRow key={offerUrlId(o)} offer={o} width={width} row={i} tick={tick} />)}
        </ul>
      </div>
    </div>
  );
}
