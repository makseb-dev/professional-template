import { Link } from 'react-router-dom';
import type { SectionContent } from '../types';
import { arr, str } from '../types';
import { formatDate, getOfferImage, isOfferActive, type RichOffer } from '../offer';
import { useAdmin } from './context';

const DAY = 864e5;

export function Overview() {
  const { me, sections, bookings, bookingsError } = useAdmin();
  const contentOf = (key: string) =>
    (sections.find((s) => s.sectionKey === key)?.content ?? {}) as SectionContent;
  const linkTo = (key: string) =>
    `/admin/sections/${sections.find((s) => s.sectionKey === key)?.templateSectionId}`;

  const offers = arr<RichOffer>(contentOf('offers'), 'items');
  const live = offers.filter(isOfferActive);
  const pending = bookings?.filter((b) => b.status === 'PENDING').length;
  const confirmed = bookings?.filter((b) => b.status === 'CONFIRMED').length;
  const limit = me.plan?.maxOffers ?? null;
  const end = me.subscriptionEndDate;
  const daysLeft = end ? Math.ceil((Date.parse(end) - Date.now()) / DAY) : null;

  const contact = contentOf('contact');
  const todo: [string, string][] = [];
  if (live.length === 0) todo.push(['Publish an offer. Your website has nothing to book yet.', '/admin/offers']);
  const noPhoto = live.filter((o) => !getOfferImage(o)).length;
  if (noPhoto) todo.push([`Add a photo to ${noPhoto} published offer${noPhoto > 1 ? 's' : ''}.`, '/admin/offers']);
  const noPrice = live.filter((o) => !o.priceFrom).length;
  if (noPrice) todo.push([`Add a price to ${noPrice} published offer${noPrice > 1 ? 's' : ''}.`, '/admin/offers']);
  if (!str(contact, 'whatsapp') && !str(contact, 'phone')) todo.push(['Add your WhatsApp number so customers can write to you.', linkTo('contact')]);
  if (!str(contact, 'address')) todo.push(['Add your office address.', linkTo('contact')]);

  return (
    <div className="admin-page">
      <h1>Overview</h1>

      {daysLeft !== null && daysLeft <= 14 && (
        <div className="error-banner" role="alert">
          {daysLeft > 0
            ? `Your subscription ends in ${daysLeft} day${daysLeft > 1 ? 's' : ''}, on ${formatDate(end, 'en-GB')}. Contact us to renew.`
            : `Your subscription ended on ${formatDate(end, 'en-GB')}. Your website goes offline 7 days after that date.`}
        </div>
      )}

      <div className="overview-grid">
        <Link className="admin-card overview-main" to="/admin/bookings">
          <strong>{pending ?? '–'}</strong>
          <span>{pending === 1 ? 'new request to answer' : 'new requests to answer'}</span>
          <span className="muted">{bookingsError || `${confirmed ?? '–'} confirmed`}</span>
        </Link>
        <Link className="admin-card" to="/admin/offers">
          <h2>Offers</h2>
          <p>{live.length} published{limit !== null && ` of ${limit}`}</p>
          {offers.length > live.length && <p className="muted">{offers.length - live.length} ended</p>}
          {limit !== null && <progress max={limit} value={Math.min(live.length, limit)} aria-label="Published offers used" />}
        </Link>
        <div className="admin-card">
          <h2>Plan</h2>
          <p>{me.plan?.name ?? 'No plan'}{me.template && `, ${me.template.name} design`}</p>
          <p className="muted">{end ? `Active until ${formatDate(end, 'en-GB')}` : 'No end date'}</p>
        </div>
      </div>

      <div className="admin-card">
        <h2>{todo.length ? 'To do' : 'Your website is ready'}</h2>
        {todo.length === 0
          ? <p>Share an offer on WhatsApp or Facebook to receive requests.</p>
          : <ul className="todo">{todo.map(([text, to]) => <li key={text}><Link to={to}>{text}</Link></li>)}</ul>}
      </div>
    </div>
  );
}
