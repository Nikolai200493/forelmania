import assert from 'node:assert/strict';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import { test } from 'node:test';
import contactHandler from '../api/contact.js';
import orderHandler from '../api/order.js';
import { deliverOrder, orderSchema } from '../server/order.js';
import { sheetRow } from '../server/sheets.js';
import { notifyContact } from '../server/telegram.js';
import { cartLines, cartTotal, resolveCart, subtractOrderedItems } from '../src/lib/cart.js';
import { checkoutSchema, contactSchema, deliveryTimes, getTomorrowDate } from '../src/lib/forms.js';

const contact = { name: ' Анна ', phone: '+7 (999) 123-45-67', email: 'test@example.org' };
const customer = {
  ...contact, address: 'Москва, дом 1', comment: '=текст',
  deliveryDate: getTomorrowDate(), deliveryTime: deliveryTimes[1],
};
const line = { productId: 'trout-whole', quantity: 2 };
const request = { customer, items: [line] };
const order = orderSchema.parse(request);

test('Moscow delivery date rolls over at midnight, including New Year', () => {
  assert.equal(getTomorrowDate(new Date('2026-12-30T20:59:59Z')), '2026-12-31');
  assert.equal(getTomorrowDate(new Date('2026-12-30T21:00:00Z')), '2027-01-01');
});

test('checkout and contact reject malformed contacts and missing fields', () => {
  for (const invalid of [{ phone: '-------' }, { name: ' ' }, { email: 'not-an-email' }, { name: 42 }]) {
    assert.equal(checkoutSchema.safeParse({ ...customer, ...invalid }).success, false);
    assert.equal(contactSchema.safeParse({ ...contact, ...invalid, message: 'Вопрос' }).success, false);
  }
  assert.equal(contactSchema.safeParse({ ...contact, message: ' ' }).success, false);
  assert.equal(contactSchema.safeParse({ ...contact, email: '', message: 'Вопрос' }).success, true);
  assert.equal(order.customer.name, 'Анна');
});

test('checkout rejects invalid dates, expired slots, unknown time and blank addresses', () => {
  for (const invalid of [
    { deliveryDate: '2024-01-01' }, { deliveryDate: '2099-02-29' },
    { deliveryTime: '04:00' }, { address: '  ' },
  ]) {
    assert.equal(checkoutSchema.safeParse({ ...customer, ...invalid }).success, false);
  }
});

test('catalog determines name, weight and price, and a stale total requires confirmation', () => {
  const input = { ...request, items: [{ ...line, name: 'X', price: 1, weight: '0' }] };
  const result = orderSchema.parse(input);
  assert.equal(result.totalPrice, result.items[0].product.price * line.quantity);
  assert.equal(result.items[0].product.name, 'Форель радужная целая');
  assert.equal(result.items[0].product.weight, '1 кг');
  assert.equal(orderSchema.safeParse({ ...input, totalPrice: 2 }).success, false);
  assert.deepEqual(orderSchema.parse({ ...input, totalPrice: result.totalPrice }), result);
});

test('invalid lines never produce a partial order', () => {
  for (const items of [
    [], null, {}, [null], [line, line], [line, { productId: 'unknown', quantity: 1 }],
    ...[0, -1, 1.5, '2', NaN, Number.MAX_SAFE_INTEGER].map(quantity => [{ ...line, quantity }]),
  ]) {
    assert.equal(orderSchema.safeParse({ customer, items }).success, false);
  }
});

test('cart storage contains only IDs and quantities and reloads the catalog', () => {
  const lines = cartLines(order.items);
  assert.deepEqual(lines, [line]);
  const restored = resolveCart(JSON.parse(JSON.stringify(lines)));
  assert.ok(restored);
  assert.equal(cartTotal(restored), order.totalPrice);
  assert.equal(resolveCart('not a cart'), null);
});

test('confirmation clears only ordered units, including after edits in flight', () => {
  assert.deepEqual(subtractOrderedItems(order.items, order.items), []);
  const current = resolveCart([{ ...line, quantity: 3 }, { productId: 'cod-fillet', quantity: 2 }]);
  assert.ok(current);
  assert.deepEqual(cartLines(subtractOrderedItems(current, order.items)), [
    { ...line, quantity: 1 }, { productId: 'cod-fillet', quantity: 2 },
  ]);
});

test('spreadsheet preserves the first nine columns and includes delivery details', () => {
  const row = sheetRow('FM-test', order);
  assert.equal(row.length, 12);
  assert.equal(row[3], contact.phone);
  assert.equal(row[8], 'Новый');
  assert.deepEqual(row.slice(9), [customer.deliveryDate, customer.deliveryTime, customer.comment]);
});

test('an order needs one confirmed destination and uses the same ID in both', async t => {
  t.mock.method(console, 'error', () => {});
  const ids: string[] = [];
  async function fail(id: string) { ids.push(id); throw new Error('unavailable'); }
  async function save(id: string) { ids.push(id); }
  const result = await deliverOrder(order, { Telegram: fail, Sheets: save });
  assert.match(result.orderId, /^FM-\d{6}-[0-9a-f]{12}$/);
  assert.deepEqual(ids, [result.orderId, result.orderId]);
  await assert.rejects(deliverOrder(order, { Telegram: fail, Sheets: fail }));
  await assert.rejects(deliverOrder(order, {}));
});

async function status(handler: typeof orderHandler, body: unknown, method = 'POST', type = 'application/json') {
  const req = Object.assign(new IncomingMessage(new Socket()), { method, body });
  req.headers['content-type'] = type;
  const res = new ServerResponse(req);
  await handler(req, res);
  return res.statusCode;
}

test('production handlers reject bad input before attempting delivery', async () => {
  assert.equal(await status(orderHandler, null, 'GET'), 405);
  assert.equal(await status(contactHandler, null, 'POST', 'text/plain'), 415);
  assert.equal(await status(contactHandler, null), 400);
  assert.equal(await status(orderHandler, { ...request, totalPrice: 1 }), 400);
});

test('missing credentials never report success in production', async t => {
  const env = process.env;
  process.env = {};
  t.after(() => { process.env = env; });
  t.mock.method(console, 'error', () => {});
  assert.equal(await status(orderHandler, request), 503);
  assert.equal(await status(contactHandler, { ...contact, message: 'Вопрос' }), 503);
});

test('Telegram text is sent literally and both HTTP and API errors fail', async t => {
  const env = process.env;
  process.env = { TELEGRAM_BOT_TOKEN: 'test', TELEGRAM_CHAT_ID: 'test' };
  t.after(() => { process.env = env; });
  const message = { ...contact, message: '*Заказ* [текст] _вопрос_' };
  let response = Response.json({ ok: true });
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    assert.ok(body.text.endsWith(message.message));
    assert.equal(body.parse_mode, undefined);
    return response;
  });
  await notifyContact(message);
  response = Response.json({ ok: false });
  await assert.rejects(notifyContact(message));
  response = new Response('', { status: 400 });
  assert.equal(await status(contactHandler, message), 503);
});
