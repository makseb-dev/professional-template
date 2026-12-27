import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
after(() => vite.close());
const { whatsappNumber, whatsappUrl } = await vite.ssrLoadModule('/src/site.ts');
const { arr, shownItems } = await vite.ssrLoadModule('/src/types.ts');
const { isOfferActive } = await vite.ssrLoadModule('/src/offer.ts');
const { pageExists } = await vite.ssrLoadModule('/src/site.ts');
const { refusedFields } = await vite.ssrLoadModule('/src/components/RequestForm.tsx');
const { iconFor } = await vite.ssrLoadModule('/src/flagship/icons.ts');
const { siteLanguages } = await vite.ssrLoadModule('/src/i18n.tsx');
const { slugify, searchOffers } = await vite.ssrLoadModule('/src/offer.ts');
const { localizeSite, pairs, textsIn, withArabic } = await vite.ssrLoadModule('/src/arabic.ts');
const { duration, translations } = await vite.ssrLoadModule('/src/translations.ts');

test('WhatsApp numbers get the Algerian prefix', () => {
  assert.equal(whatsappNumber('0550 11 22 33'), '213550112233');
  assert.equal(whatsappNumber('+213 550-11-22-33'), '213550112233');
  assert.equal(whatsappNumber('00213550112233'), '213550112233');
  assert.equal(whatsappNumber('+33 6 12 34 56 78'), '33612345678');
  assert.equal(whatsappNumber('123'), '');
});

test('WhatsApp link encodes the message and is empty without a number', () => {
  assert.equal(whatsappUrl('0550112233', 'Le Caire & Fès'), 'https://wa.me/213550112233?text=Le%20Caire%20%26%20F%C3%A8s');
  assert.equal(whatsappUrl('', 'x'), '');
});

test('unnamed items are hidden on the site but kept for the dashboard', () => {
  const content = { items: [{ title: 'Visa', icon: 'plane' }, { title: ' ', icon: 'plane' }, { icon: 'map' }], images: ['a.jpg', ''] };
  assert.deepEqual(shownItems(content, 'items'), [content.items[0], content.items[2]]);
  assert.deepEqual(shownItems(content, 'images'), ['a.jpg']);
  assert.equal(arr(content, 'items').length, 3);
  assert.deepEqual(shownItems({}, 'items'), []);
});

test('an offer stays visible through its last day', () => {
  const day = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
  assert.equal(isOfferActive({ validTo: day(0) }), true);
  assert.equal(isOfferActive({ validTo: day(-1) }), false);
  assert.equal(isOfferActive({}), true);
});


test('Arabic text replaces prose only, and links keep the original title', () => {
  const data = {
    agency: { name: 'A' }, template: null,
    sections: [
      { sectionKey: 'destinations', content: { heading: 'Où partir', cards: [{ title: 'Le Caire', image: 'https://x/a.jpg' }], ar: { 'Le Caire': 'القاهرة' } } },
      { sectionKey: 'offers', content: { items: [{ id: 'Le Caire', slug: 'le-caire', title: 'Le Caire', currency: 'DZD' }] } },
    ],
  };
  const [d, o] = localizeSite(data, 'ar').sections.map((s) => s.content);
  assert.equal(d.heading, 'Où partir');
  assert.deepEqual(d.cards[0], { title: 'القاهرة', image: 'https://x/a.jpg', slug: 'le-caire' });
  assert.deepEqual(o.items[0], { id: 'Le Caire', slug: 'le-caire', title: 'القاهرة', currency: 'DZD' });
  assert.equal(localizeSite(data, 'fr'), data);
  data.sections[1].content.ar = { 'Le Caire': 'مصر' };
  assert.deepEqual(localizeSite(data, 'ar').sections.map((s) => (s.content.cards ?? s.content.items)[0].title), ['القاهرة', 'مصر']);
});

test('saving keeps only translations that still match a text', () => {
  assert.deepEqual(textsIn({ title: 'Visa', icon: 'plane', price: '1000', ar: { x: 'y' } }), ['Visa']);
  assert.deepEqual(withArabic({ title: 'Visa', ar: { old: 'قديم' } }, { Visa: ' تأشيرة ', old: 'قديم' }), { title: 'Visa', ar: { Visa: 'تأشيرة' } });
  assert.deepEqual(withArabic({ title: 'Visa', ar: {} }, { Visa: ' ' }), { title: 'Visa' });
  assert.equal(localizeSite({ agency: {}, sections: [{ content: { title: 'constructor', ar: {} } }] }, 'ar').sections[0].content.title, 'constructor');
});

test('older offer translations are read into the list', () => {
  assert.deepEqual(
    pairs({ title: 'Dubai', slug: 'dubai', included: ['Hotel', 'Visa'] }, { title: 'دبي', slug: 'x', included: ['فندق'] }),
    { Dubai: 'دبي', Hotel: 'فندق' },
  );
});

test('every interface text exists in Arabic, with Arabic plurals', () => {
  for (const [key, text] of Object.entries(translations.ar)) assert.match(text, /\p{Script=Arabic}/u, key);
  assert.deepEqual([1, 2, 7, 11].map((n) => duration(n, 'days', 'ar')), ['يوم واحد', 'يومان', '7 أيام', '11 يومًا']);
  assert.equal(duration(1, 'nights', 'fr'), '1 nuit');
});

test('an agency shows its own language, plus the ones unlocked', () => {
  assert.deepEqual(siteLanguages({ language: 'ar', languages: [] }), ['ar']);
  assert.deepEqual(siteLanguages({ language: 'fr', languages: ['ar', 'fr'] }), ['fr', 'ar']);
  assert.deepEqual(siteLanguages({}), ['fr', 'ar', 'en']); // API without the fields
  const arabic = { agency: { language: 'ar' }, sections: [{ content: { title: 'Visa', ar: { Visa: 'x' } } }] };
  assert.equal(localizeSite(arabic, 'ar'), arabic);
});

test('Arabic titles make readable links, Latin ones are unchanged', () => {
  assert.equal(slugify('إسطنبول الجميلة، 2027!'), 'اسطنبول-الجميلة-2027');
  assert.equal(slugify('  Fès & Médina '), 'fes-medina');
});

test('links typed by an agency only open pages that exist', () => {
  const section = (sectionKey, content, isEnabled = true) => ({ sectionKey, content, isEnabled });
  const site = { agency: {}, sections: [
    section('offers', { items: [{ title: 'Rome', slug: 'rome' }, { title: 'Old', slug: 'old', validTo: '2020-01-01' }] }),
    section('destinations', { cards: [{ title: 'إسطنبول' }] }),
    section('contact', {}),
    section('blog', { items: [{ title: 'A' }] }, false),
    section('gallery', { images: [] }),
  ] };
  const open = ['/', '/offers', '/offers?month=2027-01', '/offers/rome', '/support#form', `/destinations/${encodeURIComponent(slugify('إسطنبول'))}`];
  const closed = ['/templates', '/offers/old', '/offers/rome/x', '/blog', '/gallery', '/support/x', '/admin', '/destinations/%'];
  for (const path of open) assert.equal(pageExists(site, path), true, path);
  for (const path of closed) assert.equal(pageExists(site, path), false, path);
});

test('trip search filters by destination, month and flight', () => {
  const offers = [
    { title: 'Rome', destination: 'Rome', departureDate: '2027-01-10', flight: { airline: 'AH' } },
    { title: 'Bali', destination: 'Bali', departureDate: '2027-02-10' },
    { title: 'Fes', destination: 'Fes' },
  ];
  const found = (q) => searchOffers(offers, new URLSearchParams(q)).map((o) => o.title);
  assert.deepEqual(found(''), ['Rome', 'Bali', 'Fes']);
  assert.deepEqual(found('destination=Bali'), ['Bali']);
  assert.deepEqual(found('month=2027-01'), ['Rome', 'Fes']); // no date fits any month
  assert.deepEqual(found('flight=1'), ['Rome']);
  assert.deepEqual(found('destination=Bali&month=2027-01'), []);
  assert.deepEqual(found('destination=Gone'), ['Rome', 'Bali', 'Fes']);
});

test('fields the API refuses are shown on the form', () => {
  assert.deepEqual(refusedFields({ status: 400, message: 'customerPhone must be a phone; adults must not be less than 1' }), ['phone', 'adults']);
  assert.deepEqual(refusedFields({ status: 400, fieldErrors: [{ field: 'customerEmail' }] }), ['email']);
  assert.deepEqual(refusedFields({ status: 500, message: 'customerPhone' }), []);
});

test('service icons accept names and icon addresses', () => {
  assert.ok(iconFor('Flight'));
  assert.equal(iconFor('https://api.iconify.design/lucide/plane.svg'), iconFor('plane'));
  assert.equal(iconFor('whatever'), undefined);
});
