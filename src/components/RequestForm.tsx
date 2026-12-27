import { useId, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { sendRequest } from '../api/agency';
import { useI18n } from '../i18n';
import { formatDate, type RichOffer } from '../offer';
import { agencyContact, useSite, whatsappUrl } from '../site';

/** API field, and the form field it comes from. */
const FIELDS = {
  customerName: 'name', customerPhone: 'phone', customerEmail: 'email', message: 'message',
  departureDate: 'date', adults: 'adults', children: 'children',
} as const;

/** Fields the API refused. Its messages start with the field name, in English, so only the name is used. */
export function refusedFields(error: unknown): string[] {
  const e = error as { status?: number; message?: string; fieldErrors?: { field: string }[] };
  if (e?.status !== 400) return [];
  const names = e.fieldErrors?.map((f) => f.field) ?? (e.message ?? '').split('; ').map((m) => m.split(' ')[0]);
  return Object.entries(FIELDS).filter(([api]) => names.includes(api)).map(([, field]) => field);
}

const EMPTY = {
  name: '', phone: '', email: '', adults: '2', children: '0', date: '', message: '', website: '',
};

/**
 * Saves the request with the agency first, then offers WhatsApp. If saving
 * fails, WhatsApp still carries the full request so the lead is not lost.
 */
export function RequestForm({ offer, about }: { offer?: RichOffer; about?: string }) {
  const { t, locale } = useI18n();
  const site = useSite();
  const id = useId();
  const [form, setForm] = useState({ ...EMPTY, message: about ? `${about} : ` : '' });
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [refused, setRefused] = useState<string[]>([]);

  const date = offer?.departureDate || form.date;
  const text = [
    offer && `${t('request.offer')} : ${offer.title}`,
    `${t('request.name')} : ${form.name}`,
    `${t('request.phone')} : ${form.phone}`,
    offer && `${t('request.adults')} : ${form.adults}, ${t('request.children')} : ${form.children}`,
    offer && date && `${t('request.date')} : ${formatDate(date, locale)}`,
    form.message,
  ].filter(Boolean).join('\n');
  const wa = whatsappUrl(agencyContact(site).whatsapp, text);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!site?.agency.id) return; // admin preview
    setState('sending');
    setRefused([]);
    try {
      await sendRequest(site.agency.id, {
        customerName: form.name.trim(),
        customerPhone: form.phone.trim(),
        customerEmail: form.email.trim() || undefined,
        message: form.message.trim() || undefined,
        website: form.website || undefined,
        ...(offer && {
          offerId: offer.id,
          departureDate: date || undefined,
          adults: Number(form.adults),
          children: Number(form.children),
        }),
      });
      setState('sent');
      // Usually blocked or ignored on desktop. The button below is the reliable way.
      if (wa) window.open(wa, '_blank', 'noopener');
    } catch (error) {
      const fields = refusedFields(error);
      setRefused(fields);
      setState(fields.length ? 'idle' : 'failed');
      if (fields[0]) document.getElementById(`${id}-${fields[0]}`)?.focus();
    }
  };

  const waLink = wa && (
    <a className="btn btn-whatsapp" href={wa} target="_blank" rel="noreferrer">
      <MessageCircle size={18} /> {t('request.whatsapp')}
    </a>
  );

  if (state === 'sent') {
    return (
      <div className="request-done" role="status">
        <h3>{t('request.sent')}</h3>
        <p>{t('request.sentText')}</p>
        {waLink}
      </div>
    );
  }

  const problem = (key: string) => refused.includes(key) && {
    'aria-invalid': true, 'aria-describedby': `${id}-${key}-error`,
  };
  const hint = (key: string) => refused.includes(key) && (
    <p className="field-error" id={`${id}-${key}-error`}>
      {t('request.check')} {key === 'phone' && t('request.phoneHint')}
    </p>
  );

  const field = (
    key: keyof typeof EMPTY,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <div className="field">
      <label htmlFor={`${id}-${key}`}>{t(`request.${key}`)}</label>
      <input
        id={`${id}-${key}`}
        value={form[key]}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        {...problem(key)}
        {...props}
      />
      {hint(key)}
    </div>
  );

  return (
    <form className="request-form" onSubmit={submit}>
      {field('name', { required: true, maxLength: 120, autoComplete: 'name' })}
      {field('phone', {
        required: true, type: 'tel', autoComplete: 'tel',
        pattern: String.raw`\+?[\d\s\(\).\-]{8,24}`, title: t('request.phoneHint'),
      })}
      {field('email', { type: 'email', maxLength: 200, autoComplete: 'email' })}
      {offer && (
        <div className="field-row">
          {field('adults', { type: 'number', min: 1, max: 50, required: true })}
          {field('children', { type: 'number', min: 0, max: 50, required: true })}
        </div>
      )}
      {offer && !offer.departureDate &&
        field('date', { type: 'date', min: new Date().toISOString().slice(0, 10) })}
      <div className="field">
        <label htmlFor={`${id}-message`}>{t('request.message')}</label>
        <textarea
          id={`${id}-message`}
          rows={offer ? 2 : 5}
          maxLength={2000}
          required={!offer}
          value={form.message}
          {...problem('message')}
          onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
        />
        {hint('message')}
      </div>
      {/* Hidden from people. Bots fill it in and are dropped by the API. */}
      <input
        className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
        value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
      />
      {state === 'failed' && (
        <div className="request-failed" role="alert">
          <p>{t(wa ? 'request.failedWhatsapp' : 'request.failed')}</p>
          {waLink}
        </div>
      )}
      <button className="btn btn-primary btn-lg" type="submit" disabled={state === 'sending'}>
        {t(state === 'sending' ? 'request.sending' : 'request.send')}
      </button>
    </form>
  );
}
