import { useState } from 'react';
import { MessageCircle, Phone, Trash2 } from 'lucide-react';
import { deleteBooking, updateBooking } from '../api/agency';
import type { Booking, BookingStatus } from '../types';
import { formatDate, formatPrice } from '../offer';
import { whatsappUrl } from '../site';
import { useAdmin } from './context';
import { ConfirmDialog } from './fields';

const STATUS: Record<BookingStatus, string> = {
  PENDING: 'New', CONFIRMED: 'Confirmed', COMPLETED: 'Completed', CANCELLED: 'Cancelled',
};

export function Bookings() {
  const { me, bookings, bookingsError, setBookings, reloadBookings } = useAdmin();
  const [filter, setFilter] = useState<BookingStatus | 'ALL'>('ALL');
  const [removing, setRemoving] = useState<Booking | null>(null);
  const [error, setError] = useState('');

  if (!bookings) {
    return bookingsError
      ? <div className="error-banner" role="alert">{bookingsError} <button type="button" className="btn btn-secondary" onClick={reloadBookings}>Try again</button></div>
      : <div className="skeleton" style={{ height: '12rem' }} aria-busy="true" />;
  }

  const change = async (id: string, data: Parameters<typeof updateBooking>[1]) => {
    setError('');
    try {
      const updated = await updateBooking(id, data);
      setBookings(bookings.map((b) => (b.id === id ? updated : b)));
    } catch (e) {
      setError((e as Error).message);
      throw e;
    }
  };

  const remove = async () => {
    if (!removing) return;
    setError('');
    try {
      await deleteBooking(removing.id);
      setBookings(bookings.filter((b) => b.id !== removing.id));
    } catch (e) {
      setError((e as Error).message);
    }
    setRemoving(null);
  };

  const shown = filter === 'ALL' ? bookings : bookings.filter((b) => b.status === filter);
  const count = (s: BookingStatus) => bookings.filter((b) => b.status === s).length;

  return (
    <div className="admin-page">
      <div className="admin-head">
        <h1>Requests</h1>
        <button type="button" className="btn btn-secondary" onClick={reloadBookings}>Check for new requests</button>
      </div>
      {(error || bookingsError) && <div className="error-banner" role="alert">{error || bookingsError}</div>}
      <div className="filters">
        {(['ALL', ...Object.keys(STATUS)] as (BookingStatus | 'ALL')[]).map((s) => (
          <button key={s} type="button" className="filter" aria-pressed={filter === s} onClick={() => setFilter(s)}>
            {s === 'ALL' ? `All (${bookings.length})` : `${STATUS[s]} (${count(s)})`}
          </button>
        ))}
      </div>
      {shown.length === 0 && (
        <div className="admin-card">
          <p>{bookings.length === 0
            ? 'No requests yet. Share an offer on WhatsApp or Facebook: requests sent from its page arrive here.'
            : 'No requests with this status.'}</p>
        </div>
      )}
      {shown.map((b) => (
        <BookingCard key={b.id} booking={b} agency={me.name} onChange={change} onRemove={() => setRemoving(b)} />
      ))}
      <ConfirmDialog
        open={removing !== null}
        title="Delete this request?"
        message={`The request from ${removing?.customerName} will be deleted for good.`}
        confirmLabel="Delete request"
        tone="danger"
        onConfirm={remove}
        onCancel={() => setRemoving(null)}
      />
    </div>
  );
}

function BookingCard({
  booking: b, agency, onChange, onRemove,
}: {
  booking: Booking;
  agency: string;
  onChange: (id: string, data: { status?: BookingStatus; notes?: string }) => Promise<void>;
  onRemove: () => void;
}) {
  const [notes, setNotes] = useState(b.notes ?? '');
  const [saving, setSaving] = useState(false);
  const wa = whatsappUrl(b.customerPhone, `Bonjour ${b.customerName}, ici ${agency}. Vous nous avez écrit à propos de : ${b.offerTitle}.`);
  const save = async (data: { status?: BookingStatus; notes?: string }) => {
    setSaving(true);
    await onChange(b.id, data).catch(() => {}); // the page shows the message
    setSaving(false);
  };
  const party = `${b.adults} adult${b.adults > 1 ? 's' : ''}${b.children ? `, ${b.children} child${b.children > 1 ? 'ren' : ''}` : ''}`;
  return (
    <article className={`admin-card booking is-${b.status.toLowerCase()}`}>
      <div className="booking-main">
        <h2>{b.customerName}</h2>
        <p className="booking-offer">{b.offerTitle}</p>
        <p>
          {b.departureDate && `${formatDate(b.departureDate, 'en-GB')}, `}
          {(b.offerSlug || b.totalAmount > 0) && party}
          {b.totalAmount > 0 && `, about ${formatPrice(b.totalAmount, b.currency, 'fr')}`}
        </p>
        {b.message && <p className="booking-message">{b.message}</p>}
        <p className="muted">Received {new Date(b.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}{b.customerEmail && `, ${b.customerEmail}`}</p>
      </div>
      <div className="booking-side">
        {wa && <a className="btn btn-whatsapp" href={wa} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Reply on WhatsApp</a>}
        <a className="btn btn-secondary" href={`tel:${b.customerPhone}`}><Phone size={16} /> {b.customerPhone}</a>
        <div className="field">
          <label htmlFor={`status-${b.id}`}>Status</label>
          <select id={`status-${b.id}`} value={b.status} disabled={saving} onChange={(e) => save({ status: e.target.value as BookingStatus })}>
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>
      <div className="booking-notes field">
        <label htmlFor={`notes-${b.id}`}>Notes (only you see these)</label>
        <textarea id={`notes-${b.id}`} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        <div className="booking-actions">
          <button type="button" className="btn btn-secondary" disabled={saving || notes === (b.notes ?? '')} onClick={() => save({ notes })}>
            {saving ? 'Saving…' : 'Save notes'}
          </button>
          <button type="button" className="icon-btn icon-btn-danger" onClick={onRemove} aria-label={`Delete the request from ${b.customerName}`}><Trash2 size={15} /></button>
        </div>
      </div>
    </article>
  );
}
