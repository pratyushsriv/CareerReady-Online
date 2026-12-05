// Tests the licence server with a pretend Razorpay and in-memory storage.  Run: npm test
import assert from 'node:assert/strict';
import worker from '../src/index.js';
import { makeEnv, FakeRazorpay, webhookRequest, SECRETS } from './mock.mjs';

const BASE = 'https://app.test';
let passed = 0;
const call = async (env, path, body, headers = {}) => {
  const res = await worker.fetch(new Request(BASE + '/api/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) }), env);
  return { status: res.status, body: await res.json() };
};
const test = async (name, fn) => { try { await fn(); passed++; console.log('  ok  ' + name); } catch (e) { console.log('  FAIL ' + name + '\n       ' + e.message); process.exitCode = 1; } };
const rz = new FakeRazorpay().install();

console.log('Licence server tests');

await test('buy: order, pay, verify gives a licence and the Pro content', async () => {
  const env = makeEnv();
  const o = await call(env, 'order', { email: 'Asha@Example.com ' });
  assert.equal(o.status, 200); assert.equal(o.body.amount, 29900); assert.equal(o.body.keyId, 'rzp_test_KEY');
  assert.equal(rz.orders.get(o.body.orderId).notes.email, 'asha@example.com');
  const v = await call(env, 'verify', { ...rz.pay(o.body.orderId), device: 'dev1' });
  assert.equal(v.status, 200, JSON.stringify(v.body));
  assert.match(v.body.key, /^CR-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.equal(v.body.email, 'asha@example.com');
  assert.ok(v.body.content.roles.data.weeks.length === 3 && v.body.content.common.length === 6 && v.body.content.hr.length > 0);
  assert.equal(v.body.maxDevices, 3);
});

await test('verify rejects a forged signature', async () => {
  const env = makeEnv();
  const o = await call(env, 'order', { email: 'b@example.com' });
  const p = rz.pay(o.body.orderId); p.razorpay_signature = p.razorpay_signature.replace(/.$/, c => c === 'a' ? 'b' : 'a');
  const v = await call(env, 'verify', { ...p, device: 'd' });
  assert.equal(v.status, 400); assert.match(v.body.error, /could not be verified/);
});

await test('verify rejects a payment for a different amount', async () => {
  const env = makeEnv();
  const o = await call(env, 'order', { email: 'c@example.com' });
  const v = await call(env, 'verify', { ...rz.pay(o.body.orderId, { amount: 100 }), device: 'd' });
  assert.equal(v.status, 400); assert.match(v.body.error, /amount/);
});

await test('verify captures an authorised payment, refuses a failed one', async () => {
  const env = makeEnv();
  const o1 = await call(env, 'order', { email: 'auth@example.com' });
  const v1 = await call(env, 'verify', { ...rz.pay(o1.body.orderId, { status: 'authorized' }), device: 'd' });
  assert.equal(v1.status, 200); assert.ok(rz.calls.some(c => c.endsWith('/capture')));
  const o2 = await call(env, 'order', { email: 'failed@example.com' });
  const v2 = await call(env, 'verify', { ...rz.pay(o2.body.orderId, { status: 'failed' }), device: 'd' });
  assert.equal(v2.status, 402);
});

await test('cannot buy twice with the same email', async () => {
  const env = makeEnv();
  const o = await call(env, 'order', { email: 'twice@example.com' });
  await call(env, 'verify', { ...rz.pay(o.body.orderId), device: 'd' });
  const again = await call(env, 'order', { email: 'twice@example.com' });
  assert.equal(again.status, 409); assert.equal(again.body.owned, true);
});

await test('content needs a real licence; device limit is enforced; release frees a slot', async () => {
  const env = makeEnv();
  const o = await call(env, 'order', { email: 'dev@example.com' });
  const { body: { key } } = await call(env, 'verify', { ...rz.pay(o.body.orderId), device: 'd1' });
  assert.equal((await call(env, 'content', { key: 'CR-AAAA-BBBB-CCCC', device: 'd1' })).status, 404);
  assert.equal((await call(env, 'content', { key: key.toLowerCase(), device: 'd1' })).status, 200);
  assert.equal((await call(env, 'content', { key, device: 'd2' })).status, 200);
  assert.equal((await call(env, 'content', { key, device: 'd3' })).status, 200);
  const blocked = await call(env, 'content', { key, device: 'd4' });
  assert.equal(blocked.status, 403); assert.equal(blocked.body.deviceLimit, true);
  const writes = env.LICENSES.writes; await call(env, 'content', { key, device: 'd2' });
  assert.equal(env.LICENSES.writes, writes, 'a known device must not cost a KV write');
  await call(env, 'release', { key, device: 'd3' });
  assert.equal((await call(env, 'content', { key, device: 'd4' })).status, 200);
});

await test('restore works with email + payment ID or email + key, and never with the wrong email', async () => {
  const env = makeEnv();
  const o = await call(env, 'order', { email: 'rs@example.com' });
  const p = rz.pay(o.body.orderId);
  const { body: { key } } = await call(env, 'verify', { ...p, device: 'a' });
  assert.equal((await call(env, 'restore', { email: 'RS@example.com', code: p.razorpay_payment_id, device: 'b' })).body.key, key);
  assert.equal((await call(env, 'restore', { email: 'rs@example.com', code: key.toLowerCase(), device: 'b' })).body.key, key);
  assert.equal((await call(env, 'restore', { email: 'thief@example.com', code: p.razorpay_payment_id, device: 'z' })).status, 404);
  assert.equal((await call(env, 'restore', { email: 'thief@example.com', code: key, device: 'z' })).status, 404);
});

await test('restore self-heals a payment the server never heard about', async () => {
  const env = makeEnv();
  const o = await call(env, 'order', { email: 'lost@example.com' });
  const p = rz.pay(o.body.orderId); // buyer closed the tab, webhook not configured
  const r = await call(env, 'restore', { email: 'lost@example.com', code: p.razorpay_payment_id, device: 'x' });
  assert.equal(r.status, 200, JSON.stringify(r.body)); assert.ok(r.body.content);
});

await test('webhook: bad signature refused; order.paid creates the same key the browser would get', async () => {
  const env = makeEnv();
  const o = await call(env, 'order', { email: 'wh@example.com' });
  const p = rz.pay(o.body.orderId);
  const order = rz.orders.get(o.body.orderId), payment = rz.payments.get(p.razorpay_payment_id);
  const evt = { event: 'order.paid', payload: { order: { entity: order }, payment: { entity: payment } } };
  assert.equal((await worker.fetch(webhookRequest(BASE, evt, 'wrong-secret'), env)).status, 400);
  assert.equal((await worker.fetch(webhookRequest(BASE, evt), env)).status, 200);
  assert.equal((await worker.fetch(webhookRequest(BASE, evt), env)).status, 200); // duplicate delivery is harmless
  const v = await call(env, 'verify', { ...p, device: 'd' });
  assert.equal(v.status, 200);
  const lics = (await env.LICENSES.list({ prefix: 'lic:' })).keys;
  assert.equal(lics.length, 1, 'one payment must produce exactly one licence'); assert.equal(lics[0].name, 'lic:' + v.body.key);
});

await test('webhook ignores payments for other products on the same Razorpay account', async () => {
  const env = makeEnv();
  rz.orders.set('order_OTHER', { id: 'order_OTHER', amount: 50000, currency: 'INR', notes: { email: 'x@example.com', product: 'something-else' } });
  rz.payments.set('pay_OTHER', { id: 'pay_OTHER', order_id: 'order_OTHER', amount: 50000, status: 'captured' });
  await worker.fetch(webhookRequest(BASE, { event: 'payment.captured', payload: { payment: { entity: rz.payments.get('pay_OTHER') } } }), env);
  assert.equal((await env.LICENSES.list({ prefix: 'lic:' })).keys.length, 0);
});

await test('full refund cancels the licence; partial refund does not', async () => {
  const env = makeEnv();
  const o = await call(env, 'order', { email: 'refund@example.com' });
  const p = rz.pay(o.body.orderId);
  const { body: { key } } = await call(env, 'verify', { ...p, device: 'd' });
  const partial = { event: 'refund.processed', payload: { refund: { entity: { id: 'rfnd_1', payment_id: p.razorpay_payment_id } }, payment: { entity: { amount: 29900, amount_refunded: 10000 } } } };
  await worker.fetch(webhookRequest(BASE, partial), env);
  assert.equal((await call(env, 'content', { key, device: 'd' })).status, 200);
  const full = { event: 'refund.processed', payload: { refund: { entity: { id: 'rfnd_2', payment_id: p.razorpay_payment_id } }, payment: { entity: { amount: 29900, amount_refunded: 29900 } } } };
  await worker.fetch(webhookRequest(BASE, full), env);
  const after = await call(env, 'content', { key, device: 'd' });
  assert.equal(after.status, 403); assert.equal(after.body.revoked, true);
});

await test('admin: token required; issue, lookup, reset, revoke, reinstate, list', async () => {
  const env = makeEnv();
  const H = { Authorization: 'Bearer ' + SECRETS.ADMIN_TOKEN };
  assert.equal((await call(env, 'admin', { action: 'list' })).status, 401);
  assert.equal((await call(env, 'admin', { action: 'list' }, { Authorization: 'Bearer nope' })).status, 401);
  const iss = await call(env, 'admin', { action: 'issue', email: 'college@example.com', note: 'Batch of 2026' }, H);
  assert.equal(iss.status, 200); const key = iss.body.licence.key;
  assert.equal((await call(env, 'restore', { email: 'college@example.com', code: key, device: 'p1' })).status, 200);
  assert.equal((await call(env, 'admin', { action: 'lookup', email: 'college@example.com' }, H)).body.licence.devices.length, 1);
  assert.equal((await call(env, 'admin', { action: 'reset', code: key }, H)).body.licence.devices.length, 0);
  await call(env, 'admin', { action: 'revoke', email: 'college@example.com' }, H);
  assert.equal((await call(env, 'content', { key, device: 'p1' })).status, 403);
  await call(env, 'admin', { action: 'reinstate', email: 'college@example.com' }, H);
  assert.equal((await call(env, 'content', { key, device: 'p1' })).status, 200);
  const list = await call(env, 'admin', { action: 'list' }, H);
  assert.equal(list.body.count, 1); assert.equal(list.body.licences[0].email, 'college@example.com');
  assert.equal((await call(makeEnv({ ADMIN_TOKEN: 'short' }), 'admin', { action: 'list' }, { Authorization: 'Bearer short' })).status, 503);
});

await test('bad input and missing setup give clear errors, never a crash', async () => {
  const env = makeEnv();
  assert.equal((await call(env, 'order', { email: 'not-an-email' })).status, 400);
  assert.equal((await call(env, 'verify', {})).status, 400);
  assert.equal((await call(env, 'nope', {})).status, 404);
  assert.equal((await call(makeEnv({ RAZORPAY_KEY_SECRET: '' }), 'order', { email: 'a@example.com' })).status, 503);
  const get = await worker.fetch(new Request(BASE + '/api/order'), env); assert.equal(get.status, 405);
  const pre = await worker.fetch(new Request(BASE + '/api/order', { method: 'OPTIONS' }), env); assert.equal(pre.status, 204);
});

console.log(`\n${passed} passed${process.exitCode ? ', some FAILED' : ''}`);
