import { useState } from 'react';
import { ChevronDown, Copy, Pencil, Plus, Share2, Trash2, X } from 'lucide-react';
import { saveSectionContent } from '../api/agency';
import type { SectionContent } from '../types';
import { arr, num, str } from '../types';
import { OfferCard } from '../components/SectionRenderers';
import {
  formatDate, formatPrice, isOfferActive, offerUrlId, slugify, textOf, type RichOffer,
} from '../offer';
import { dictionaryOf, pairs, textsIn, translate, withArabic, type Dictionary } from '../arabic';
import { siteLanguages, useI18n } from '../i18n';
import { useSite } from '../site';
import { ArabicFields } from './ArabicFields';
import { useAdmin } from './context';
import {
  ConfirmDialog, DateInput, ImageUploader, ListEditor, NumberInput,
  SelectInput, TextArea, TextInput,
} from './fields';

type OfferRow = Record<string, unknown>;

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, days: number): Date {
  const next = new Date(d);
  next.setDate(next.getDate() + days);
  return next;
}

const newId = () => `offer-${crypto.randomUUID()}`;

function blankOffer(): OfferRow {
  const departure = addDays(new Date(), 30);
  return {
    id: newId(),
    title: '',
    subtitle: '',
    tagline: '',
    destination: '',
    country: '',
    countryFlag: '',
    imageUrl: '',
    priceFrom: 0,
    currency: 'DZD',
    discountPercentage: 0,
    durationDays: 0,
    durationNights: 0,
    rating: 0,
    reviewsCount: 0,
    validFrom: '',
    validTo: toISODate(departure), // off the site once the group has left
    departureDate: toISODate(departure),
    returnDate: toISODate(addDays(departure, 7)),
    slug: '',
    ctaLink: '',
    overview: '',
    highlights: [],
    included: [],
    excluded: [],
    requirements: '',
    conditions: '',
    flight: {},
    hotel: {},
    activities: [],
    gallery: [],
    reviews: [],
    translations: {},
  };
}

function getGal(draft: OfferRow): string[] {
  const g = draft.gallery;
  if (Array.isArray(g) && g.length > 0) return g as string[];
  const cover = str(draft, 'imageUrl');
  return cover ? [cover] : [];
}

export function OffersEditor() {
  const { me, sections, updateContent } = useAdmin();
  const hasArabic = siteLanguages(me).slice(1).includes('ar');
  const section = sections.find((s) => s.sectionKey === 'offers');
  const items = arr<OfferRow>(section?.content ?? {}, 'items');

  const [editing, setEditing] = useState<number | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<number | null>(null);
  const [draft, setDraft] = useState<OfferRow>(blankOffer());
  const [arabic, setArabic] = useState<Dictionary>({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  if (!section) {
    return <div className="error-banner">Your design has no offers section. Contact us.</div>;
  }

  const live = items.filter(isOfferActive).length;
  const limit = me.plan?.maxOffers ?? null;

  const open = (index: number, row: OfferRow) => {
    setEditing(index);
    setDraft(row);
    // The website shows the older per-offer Arabic first, so the form does too.
    setArabic({ ...dictionaryOf(section.content), ...pairs(row, sub(row.translations).ar) });
    setError('');
    setNotice('');
  };

  const persist = async (next: OfferRow[], done: string, ar = dictionaryOf(section.content)) => {
    setSaving(true);
    setError('');
    setNotice('');
    const content = withArabic({ ...(section.content ?? {}), items: next } as SectionContent, ar);
    try {
      await saveSectionContent(section.templateSectionId, content);
      updateContent(section.templateSectionId, content);
      setNotice(`${done} Your website shows the change within 5 minutes.`);
      setEditing(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
      setConfirmRemove(null);
    }
  };

  const duplicate = (src: OfferRow) => open(items.length, {
    ...structuredClone(src),
    id: newId(),
    title: `${str(src, 'title')} (copy)`,
    slug: '',
    ctaLink: '',
  });

  const uniqueSlug = (title: string): string => {
    const base = slugify(title) || 'offer';
    let slug = base;
    for (let i = 2; items.some((it) => str(it, 'slug') === slug); i++) slug = `${base}-${i}`;
    return slug;
  };

  const saveDraft = () => {
    const title = str(draft, 'title').trim();
    if (!title) {
      setError('Give this offer a title before publishing.');
      return;
    }
    const slug = slugify(str(draft, 'slug')) || uniqueSlug(title);
    // Its Arabic moves to the section's list, which is what the form edits.
    const { ar: _moved, ...translations } = sub(draft.translations);
    const ready = { ...draft, title, slug, ...(hasArabic && { translations }) };
    const next = [...items];
    next[editing ?? items.length] = ready;
    void persist(next, 'Offer published.', hasArabic ? arabic : undefined);
  };

  const share = (it: OfferRow) => {
    const url = `${location.origin}/offers/${offerUrlId(it)}`;
    const price = num(it, 'priceFrom');
    const text = [
      str(it, 'title'),
      price ? `Dès ${formatPrice(price, str(it, 'currency'), 'fr')}` : '',
      url,
    ].filter(Boolean).join('\n');
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  const setField = (key: string, value: unknown) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="admin-page">
      <div className="admin-head">
        <div>
          <h1>Offers</h1>
          <p className="muted">{live} published{limit !== null && ` of ${limit} in your plan`}{items.length > live && `, ${items.length - live} ended`}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => open(items.length, blankOffer())}>
          <Plus size={16} /> New offer
        </button>
      </div>

      {error && editing === null && <div className="error-banner" role="alert">{error}</div>}
      {notice && <div className="success-banner" role="status">{notice}</div>}

      <ul className="offer-rows">
        {items.length === 0 && <li>No offers yet. Create your first one to start receiving requests.</li>}
        {items.map((it, i) => (
          <li key={str(it, 'id') || i}>
            {getGal(it)[0] ? <img src={getGal(it)[0]} alt="" loading="lazy" /> : <span className="no-photo" />}
            <div>
              <strong>{str(it, 'title')}</strong>
              <span className="muted">
                {num(it, 'priceFrom') ? formatPrice(num(it, 'priceFrom'), str(it, 'currency'), 'fr') : 'No price'}
                {str(it, 'departureDate') && `, leaves ${formatDate(str(it, 'departureDate'), 'en-GB')}`}
              </span>
            </div>
            <span className={`badge ${isOfferActive(it) ? 'badge-live' : 'badge-off'}`}>
              {isOfferActive(it) ? 'Published' : `Ended ${formatDate(str(it, 'validTo'), 'en-GB')}`}
            </span>
            <div className="row-actions">
              {isOfferActive(it) && <button type="button" className="icon-btn" onClick={() => share(it)} title="Share on WhatsApp" aria-label={`Share ${str(it, 'title')} on WhatsApp`}><Share2 size={15} /></button>}
              <button type="button" className="icon-btn" onClick={() => duplicate(it)} title="Duplicate" aria-label={`Duplicate ${str(it, 'title')}`}><Copy size={15} /></button>
              <button type="button" className="icon-btn" onClick={() => open(i, { ...it })} title="Edit" aria-label={`Edit ${str(it, 'title')}`}><Pencil size={15} /></button>
              <button type="button" className="icon-btn icon-btn-danger" onClick={() => setConfirmRemove(i)} title="Delete" aria-label={`Delete ${str(it, 'title')}`}><Trash2 size={15} /></button>
            </div>
          </li>
        ))}
      </ul>

      {editing !== null && (
        <OfferModal
          draft={draft}
          isNew={editing >= items.length}
          setField={setField}
          arabic={arabic}
          setArabic={setArabic}
          onClose={() => setEditing(null)}
          onSave={saveDraft}
          saving={saving}
          error={error}
        />
      )}

      <ConfirmDialog
        open={confirmRemove !== null}
        title="Delete this offer?"
        confirmLabel="Delete offer"
        tone="danger"
        busy={saving}
        message={`“${confirmRemove !== null ? str(items[confirmRemove] ?? {}, 'title') : ''}” will be removed from your website. Requests already received stay.`}
        onConfirm={() => void persist(items.filter((_, i) => i !== confirmRemove), 'Offer deleted.')}
        onCancel={() => setConfirmRemove(null)}
      />
    </div>
  );
}

/* --------------------------------------------------------------------
   OfferModal — human-friendly offer editor. No JSON, no arrays, no
   technical field names. Everything is converted internally.
   -------------------------------------------------------------------- */

function OfferModal({
  draft,
  isNew,
  setField,
  arabic,
  setArabic,
  onClose,
  onSave,
  saving,
  error,
}: {
  draft: OfferRow;
  isNew: boolean;
  setField: (key: string, value: unknown) => void;
  arabic: Dictionary;
  setArabic: (next: Dictionary) => void;
  onClose: () => void;
  onSave: () => void;
  saving: boolean;
  error: string;
}) {
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set(['basics', 'media', 'dates', 'pricing']));

  const site = useSite();
  const { locale, dir, isMain } = useI18n();
  const hasArabic = siteLanguages(site?.agency).slice(1).includes('ar');
  const card = locale === 'ar' && !isMain ? translate({ ...draft, translations: {} }, arabic) : draft;
  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const photos = getGal(draft);
  const setPhotos = (list: string[]) => {
    setField('gallery', list);
    setField('imageUrl', list[0] ?? '');
  };

  return (
    <div className="modal-overlay">
      <div className="modal" role="dialog" aria-modal="true" aria-label={isNew ? 'New offer' : 'Edit offer'}>
        <div className="modal-head">
          <h3>{isNew ? 'New offer' : `Edit: ${str(draft, 'title') || 'untitled'}`}</h3>
          <button type="button" className="icon-btn" onClick={onClose} title="Close" aria-label="Close">
            <X size={17} />
          </button>
        </div>
        {error && <div className="error-banner" role="alert">{error}</div>}
        <div className="modal-body">
          <div className="modal-offer-preview">
            <div className="site" data-template={site?.template?.templateId} lang={locale} dir={dir} inert>
              <OfferCard offer={card as unknown as RichOffer} />
            </div>
          </div>

          <ModalAccordion id="basics" label="Offer details" description="Title, destination and tagline shown on cards and the detail page." openGroups={openGroups} onToggle={(id) => toggleGroup(id)}>
            <TextInput label="Title" required value={str(draft, 'title')} onChange={(v) => setField('title', v)} placeholder="e.g. Summer trip to Istanbul" hint="The name of the trip. Shown everywhere." />
            <TextInput label="Tagline" value={str(draft, 'tagline')} onChange={(v) => setField('tagline', v)} placeholder="e.g. Domes, bazaars & Bosphorus sunsets" hint="A short, catchy line under the title." />
            <div className="field-row">
              <TextInput label="Destination" value={str(draft, 'destination')} onChange={(v) => setField('destination', v)} placeholder="e.g. Istanbul" />
              <TextInput label="Country" value={str(draft, 'country')} onChange={(v) => setField('country', v)} placeholder="e.g. Türkiye" />
            </div>
            <TextInput label="Country flag" value={str(draft, 'countryFlag')} onChange={(v) => setField('countryFlag', v)} placeholder="e.g. 🇹🇷" hint="A flag emoji shown next to the destination." />
          </ModalAccordion>

          <ModalAccordion id="media" label="Photos" description="Upload the pictures of this trip. The first photo is the cover." openGroups={openGroups} onToggle={(id) => toggleGroup(id)}>
            <ImageUploader images={photos} onChange={setPhotos} label="Trip photos" />
          </ModalAccordion>

          <ModalAccordion id="dates" label="Travel dates" description="When the trip leaves and returns, and how long the offer stays published." openGroups={openGroups} onToggle={(id) => toggleGroup(id)}>
            <div className="field-row">
              <DateInput label="Departure date" value={str(draft, 'departureDate')} onChange={(v) => setField('departureDate', v)} />
              <DateInput label="Return date" value={str(draft, 'returnDate')} onChange={(v) => setField('returnDate', v)} />
            </div>
            <div className="field-row">
              <DateInput label="Offer valid until" value={str(draft, 'validTo')} onChange={(v) => setField('validTo', v)} hint="Last day on the website. Leave empty to keep it published." />
            </div>
          </ModalAccordion>

          <ModalAccordion id="pricing" label="Pricing & rating" description="Starting price, discount and customer rating." openGroups={openGroups} onToggle={(id) => toggleGroup(id)}>
            <div className="field-row">
              <NumberInput label="Price from" value={num(draft, 'priceFrom', 0)} onChange={(v) => setField('priceFrom', v)} prefix={str(draft, 'currency', 'DZD')} placeholder="85000" />
              <NumberInput label="Discount" value={num(draft, 'discountPercentage', 0)} onChange={(v) => setField('discountPercentage', v)} suffix="%" hint="e.g. 20 for −20%" />
            </div>
            <div className="field-row">
              <SelectInput label="Currency" value={str(draft, 'currency', 'DZD')} onChange={(v) => setField('currency', v)} options={['DZD', 'EUR', 'USD', 'MAD', 'TND']} />
              <NumberInput label="Rating" value={num(draft, 'rating', 0)} onChange={(v) => setField('rating', Math.min(5, Math.max(0, v)))} min={0} max={5} step={0.1} hint="0 to 5 stars" />
            </div>
            <NumberInput label="Number of reviews" value={num(draft, 'reviewsCount', 0)} onChange={(v) => setField('reviewsCount', Math.max(0, Math.floor(v)))} min={0} />
          </ModalAccordion>

          <ModalAccordion id="duration" label="Trip length" description="How long the trip lasts." openGroups={openGroups} onToggle={(id) => toggleGroup(id)}>
            <div className="field-row">
              <NumberInput label="Days" value={num(draft, 'durationDays', 0)} onChange={(v) => setField('durationDays', Math.max(0, Math.floor(v)))} min={0} placeholder="7" />
              <NumberInput label="Nights" value={num(draft, 'durationNights', 0)} onChange={(v) => setField('durationNights', Math.max(0, Math.floor(v)))} min={0} placeholder="6" />
            </div>
          </ModalAccordion>

          <ModalAccordion id="trip" label="What's included" description="Description, highlights and inclusions shown on the offer page." openGroups={openGroups} onToggle={(id) => toggleGroup(id)}>
            <TextArea label="Description" value={str(draft, 'overview')} onChange={(v) => setField('overview', v)} placeholder="e.g. Discover Istanbul with our 7-day travel package…" rows={4} />
            <ListEditor label="Highlights" value={arrOf(draft.highlights)} onChange={(v) => setField('highlights', v)} placeholder="e.g. 5★ Bosphorus hotel, direct flights…" addLabel="Add highlight" />
            <ListEditor label="Included" value={arrOf(draft.included)} onChange={(v) => setField('included', v)} placeholder="e.g. Round-trip flights, daily breakfast…" addLabel="Add included item" />
            <ListEditor label="Not included" value={arrOf(draft.excluded)} onChange={(v) => setField('excluded', v)} placeholder="e.g. Travel insurance…" addLabel="Add not-included item" />
          </ModalAccordion>

          <ModalAccordion id="flight" label="Flight" description="Flight information shown on the offer page." openGroups={openGroups} onToggle={(id) => toggleGroup(id)}>
            <FlightFields draft={draft} setField={setField} />
          </ModalAccordion>

          <ModalAccordion id="hotel" label="Hotel" description="Where travellers stay. Shown on the offer page." openGroups={openGroups} onToggle={(id) => toggleGroup(id)}>
            <HotelFields draft={draft} setField={setField} />
          </ModalAccordion>

          <ModalAccordion id="terms" label="Requirements & conditions" description="Documents travellers need and cancellation rules." openGroups={openGroups} onToggle={(id) => toggleGroup(id)}>
            <TextArea label="Documents & requirements" value={textOf(draft.requirements)} onChange={(v) => setField('requirements', v)} placeholder="e.g. Valid passport with 6+ months, visa required…" rows={3} />
            <TextArea label="Cancellation & conditions" value={textOf(draft.conditions)} onChange={(v) => setField('conditions', v)} placeholder="e.g. Free cancellation 14 days before departure…" rows={3} />
          </ModalAccordion>

          {hasArabic && (
            <ModalAccordion id="arabic" label="Arabic" description="Shown to visitors who read the website in Arabic." openGroups={openGroups} onToggle={(id) => toggleGroup(id)}>
              <ArabicFields texts={textsIn(draft)} value={arabic} onChange={setArabic} />
            </ModalAccordion>
          )}

          <ModalAccordion id="advanced" label="Web address" description="Optional. Changing it breaks links you already shared." openGroups={openGroups} onToggle={(id) => toggleGroup(id)}>
            <TextInput label="Web link" value={str(draft, 'slug')} onChange={(v) => setField('slug', v)} placeholder="auto-created from the title" hint="Leave empty — we create a link from the title automatically." />
          </ModalAccordion>
        </div>
        <div className="modal-foot">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="button" className="btn btn-primary" onClick={onSave} disabled={saving}>
            {saving ? 'Publishing…' : 'Publish offer'}
          </button>
        </div>
      </div>
    </div>
  );
}

function arrOf(v: unknown): string[] {
  return Array.isArray(v) ? (v as string[]) : [];
}

function sub(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

function FlightFields({
  draft,
  setField,
}: {
  draft: OfferRow;
  setField: (key: string, value: unknown) => void;
}) {
  const f = sub(draft.flight);
  const set = (k: string, v: string) => setField('flight', { ...f, [k]: v });
  return (
    <>
      <div className="field-row">
        <TextInput label="Airline" value={str(f, 'airline')} onChange={(v) => set('airline', v)} placeholder="e.g. Turkish Airlines" />
      </div>
      <div className="field-row">
        <TextInput label="Departure city" value={str(f, 'departureCity')} onChange={(v) => set('departureCity', v)} placeholder="e.g. Algiers" />
        <TextInput label="Departure airport" value={str(f, 'departureAirport')} onChange={(v) => set('departureAirport', v)} placeholder="ALG" />
      </div>
      <div className="field-row">
        <TextInput label="Arrival city" value={str(f, 'arrivalCity')} onChange={(v) => set('arrivalCity', v)} placeholder="e.g. Istanbul" />
        <TextInput label="Arrival airport" value={str(f, 'arrivalAirport')} onChange={(v) => set('arrivalAirport', v)} placeholder="IST" />
      </div>
      <div className="field-row">
        <TextInput label="Baggage" value={str(f, 'baggage')} onChange={(v) => set('baggage', v)} placeholder="e.g. 23 kg" />
      </div>
    </>
  );
}

function HotelFields({
  draft,
  setField,
}: {
  draft: OfferRow;
  setField: (key: string, value: unknown) => void;
}) {
  const h = sub(draft.hotel);
  const set = (k: string, v: unknown) => setField('hotel', { ...h, [k]: v });
  return (
    <>
      <div className="field-row">
        <TextInput label="Hotel name" value={str(h, 'name')} onChange={(v) => set('name', v)} placeholder="e.g. Pera Palace Hotel" />
        <NumberInput label="Stars" value={num(h, 'stars', 0)} onChange={(v) => set('stars', Math.min(5, Math.max(0, v)))} min={0} max={5} />
      </div>
      <TextArea label="Hotel description" value={str(h, 'description')} onChange={(v) => set('description', v)} rows={3} placeholder="e.g. Boutique hotel overlooking the Golden Horn…" />
      <ListEditor label="Amenities" value={arrOf(h.amenities)} onChange={(v) => set('amenities', v)} placeholder="e.g. Free Wi-Fi, breakfast included…" addLabel="Add amenity" />
    </>
  );
}

function ModalAccordion({
  id,
  label,
  description,
  openGroups,
  onToggle,
  children,
}: {
  id: string;
  label: string;
  description?: string;
  openGroups: Set<string>;
  onToggle: (id: string) => void;
  children: React.ReactNode;
}) {
  const open = openGroups.has(id);
  return (
    <div className={`field-group ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        className="field-accordion-summary modal-accordion-summary"
        aria-expanded={open}
        onClick={() => onToggle(id)}
      >
        <ChevronDown size={16} className="field-accordion-chevron" />
        <span className="field-accordion-title">
          <strong>{label}</strong>
          {description && <em className="field-accordion-desc">{description}</em>}
        </span>
      </button>
      {open && <div className="field-accordion-body">{children}</div>}
    </div>
  );
}