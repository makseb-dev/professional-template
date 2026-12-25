import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
after(() => vite.close());
const { whatsappNumber, whatsappUrl } = await vite.ssrLoadModule('/src/site.ts');
const { arr, shownItems } = await vite.ssrLoadModule('/src/types.ts');
const { isOfferActive } = await vite.ssrLoadModule('/src/offer.ts');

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
