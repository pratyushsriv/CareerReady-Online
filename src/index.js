/*
 * Career Ready licence server (Cloudflare Worker).
 *
 * What it does
 *   - Serves the app (public/index.html) and this API from one address.
 *   - Creates Razorpay orders and verifies every payment on the server.
 *   - Issues a licence key per payment and stores it in Workers KV.
 *   - Hands out the Pro content only to valid licences, on up to MAX_DEVICES devices.
 *   - Listens to Razorpay webhooks so a purchase is never lost if the buyer closes the tab,
 *     and cancels the licence when a payment is fully refunded.
 *   - Gives you admin actions (look up, issue, reset devices, revoke) behind ADMIN_TOKEN.
 *
 * Settings (wrangler.toml [vars]):  RAZORPAY_KEY_ID, PRICE_PAISE, MAX_DEVICES, PRODUCT_ID, PRODUCT_NAME
 * Secrets (npx wrangler secret put): RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, ADMIN_TOKEN
 * KV binding: LICENSES
 */
import PRO from './pro-content.js';

const enc = new TextEncoder();
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400'
};
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...CORS } });
const fail = (error, status = 400, extra = {}) => json({ error, ...extra }, status);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const normEmail = e => String(e || '').trim().toLowerCase();
const clean = (s, max = 200) => String(s || '').trim().slice(0, max);

class HttpError extends Error { constructor(status, message, extra) { super(message); this.status = status; this.extra = extra || {}; } }

/* ---------- crypto helpers ---------- */
async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}
const hex = bytes => [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I
const formatKey = bytes => 'CR-' + [...bytes.slice(0, 12)].map(b => ALPHABET[b % 32]).join('').match(/.{4}/g).join('-');
const randomKey = () => formatKey(crypto.getRandomValues(new Uint8Array(12)));
// Same payment always gives the same key, so the browser and the webhook can never create two licences.
const keyForPayment = async (env, paymentId) => formatKey(await hmac(env.RAZORPAY_KEY_SECRET, 'licence:' + paymentId));

/* ---------- settings ---------- */
const price = env => parseInt(env.PRICE_PAISE || '29900', 10);
const maxDevices = env => parseInt(env.MAX_DEVICES || '3', 10);
const productId = env => env.PRODUCT_ID || 'career-ready';

/* ---------- Razorpay API ---------- */
async function rzp(env, path, method = 'GET', body) {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) throw new HttpError(503, 'Payments are not set up yet. Please try again later.');
  let res;
  try {
    res = await fetch('https://api.razorpay.com/v1' + path, {
      method,
      headers: { Authorization: 'Basic ' + btoa(env.RAZORPAY_KEY_ID + ':' + env.RAZORPAY_KEY_SECRET), 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (e) {
    console.log('Razorpay unreachable', path, e && e.message);
    throw new HttpError(502, 'The payment service did not respond. Please try again in a minute.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.log('Razorpay error', path, res.status, JSON.stringify(data));
    throw new HttpError(res.status === 404 ? 404 : 502, res.status === 404 ? 'Payment not found.' : 'The payment service did not respond. Please try again in a minute.');
  }
  return data;
}

/* ---------- licence storage (Workers KV) ---------- */
const getLic = async (env, key) => key ? env.LICENSES.get('lic:' + key, 'json') : null;
async function putLic(env, lic) {
  await env.LICENSES.put('lic:' + lic.key, JSON.stringify(lic), {
    metadata: { email: lic.email, created: lic.created, source: lic.source, revoked: !!lic.revoked, devices: lic.devices.length }
  });
}
async function licByEmail(env, email) { const k = await env.LICENSES.get('email:' + email); return k ? getLic(env, k) : null; }

async function createLicence(env, { email, paymentId, orderId, amount, source, note }) {
  if (paymentId) {
    const existingKey = await env.LICENSES.get('pay:' + paymentId);
    if (existingKey) { const lic = await getLic(env, existingKey); if (lic) return lic; }
  }
  const key = paymentId ? await keyForPayment(env, paymentId) : randomKey();
  const lic = { key, email, paymentId: paymentId || null, orderId: orderId || null, amount: amount || 0, source, note: clean(note, 300) || '', created: new Date().toISOString(), devices: [], revoked: false };
  await putLic(env, lic);
  await env.LICENSES.put('email:' + email, key);
  if (paymentId) await env.LICENSES.put('pay:' + paymentId, key);
  return lic;
}

function checkUsable(lic) {
  if (!lic) throw new HttpError(404, 'No purchase matches those details. Check the email and code, or contact support.');
  if (lic.revoked) throw new HttpError(403, 'This licence has been cancelled, for example after a refund. Contact support if you think this is a mistake.', { revoked: true });
}

async function addDevice(env, lic, device) {
  device = clean(device, 64);
  if (!device) throw new HttpError(400, 'Missing device id.');
  if (lic.devices.some(d => d.id === device)) return lic;
  if (lic.devices.length >= maxDevices(env)) {
    throw new HttpError(403, `This licence is already in use on ${maxDevices(env)} devices. Remove it from one of them in Settings, or contact support to reset it.`, { deviceLimit: true });
  }
  lic.devices.push({ id: device, at: new Date().toISOString() });
  await putLic(env, lic);
  return lic;
}

const granted = (env, lic) => json({ key: lic.key, email: lic.email, maxDevices: maxDevices(env), content: PRO });

/* ---------- payment checks ---------- */
async function orderFor(env, orderId) {
  const order = await rzp(env, '/orders/' + encodeURIComponent(orderId));
  if (!order.notes || order.notes.product !== productId(env)) throw new HttpError(400, 'This payment is not for this product.');
  return order;
}
async function confirmPaid(env, paymentId, order) {
  let p = await rzp(env, '/payments/' + encodeURIComponent(paymentId));
  if (p.order_id !== order.id) throw new HttpError(400, 'This payment does not belong to that order.');
  if (p.amount !== order.amount) throw new HttpError(400, 'The amount paid does not match the price.');
  if (p.status === 'authorized') p = await rzp(env, '/payments/' + encodeURIComponent(paymentId) + '/capture', 'POST', { amount: p.amount, currency: p.currency });
  if (p.status !== 'captured') throw new HttpError(402, 'This payment has not completed. If money was deducted, it will be refunded by your bank automatically.');
  return p;
}

/* ---------- API routes ---------- */
const routes = {
  // 1. Browser asks for an order before opening Razorpay Checkout.
  async order(env, b) {
    const email = normEmail(b.email);
    if (!EMAIL_RE.test(email)) throw new HttpError(400, 'Enter a valid email address. Your licence is tied to it.');
    const owned = await licByEmail(env, email);
    if (owned && !owned.revoked) throw new HttpError(409, 'This email already has Pro. Use Restore purchase with your payment ID or licence key.', { owned: true });
    const order = await rzp(env, '/orders', 'POST', {
      amount: price(env), currency: 'INR', receipt: 'cr_' + Date.now(),
      notes: { email, product: productId(env) }
    });
    return json({ orderId: order.id, keyId: env.RAZORPAY_KEY_ID, amount: order.amount, currency: order.currency, name: env.PRODUCT_NAME || 'Career Ready' });
  },

  // 2. Browser sends Razorpay's success response. The server checks the signature and the payment itself.
  async verify(env, b) {
    const orderId = clean(b.razorpay_order_id, 64), paymentId = clean(b.razorpay_payment_id, 64), sig = clean(b.razorpay_signature, 128);
    if (!orderId || !paymentId || !sig) throw new HttpError(400, 'Incomplete payment details.');
    const expected = hex(await hmac(env.RAZORPAY_KEY_SECRET, orderId + '|' + paymentId));
    if (!safeEqual(expected, sig)) throw new HttpError(400, 'This payment could not be verified.');
    const order = await orderFor(env, orderId);
    const p = await confirmPaid(env, paymentId, order);
    const lic = await createLicence(env, { email: normEmail(order.notes.email), paymentId, orderId, amount: p.amount, source: 'razorpay' });
    checkUsable(lic);
    return granted(env, await addDevice(env, lic, b.device));
  },

  // 3. Every app start (at most once a day): is this licence still good on this device?
  async content(env, b) {
    const lic = await getLic(env, clean(b.key, 40).toUpperCase());
    checkUsable(lic);
    return granted(env, await addDevice(env, lic, b.device));
  },

  // 4. New phone, cleared browser, or a key you issued by hand: email + payment ID or licence key.
  async restore(env, b) {
    const email = normEmail(b.email), code = clean(b.code, 64);
    if (!EMAIL_RE.test(email) || !code) throw new HttpError(400, 'Enter the email you paid with and your payment ID or licence key.');
    let lic = null;
    if (/^cr-/i.test(code)) {
      lic = await getLic(env, code.toUpperCase());
    } else if (/^pay_/.test(code)) {
      const k = await env.LICENSES.get('pay:' + code);
      lic = k ? await getLic(env, k) : null;
      if (!lic) {
        // Self-heal: the payment succeeded but neither the browser nor the webhook reached us.
        try {
          const p = await rzp(env, '/payments/' + encodeURIComponent(code));
          if (p.order_id) {
            const order = await orderFor(env, p.order_id);
            if (normEmail(order.notes.email) === email) {
              const paid = await confirmPaid(env, code, order);
              lic = await createLicence(env, { email, paymentId: code, orderId: order.id, amount: paid.amount, source: 'razorpay' });
            }
          }
        } catch (e) { if (!(e instanceof HttpError) || e.status >= 500) throw e; }
      }
    }
    if (!lic || lic.email !== email) lic = null;
    checkUsable(lic);
    return granted(env, await addDevice(env, lic, b.device));
  },

  // 5. "Remove licence from this device" in Settings frees a device slot.
  async release(env, b) {
    const lic = await getLic(env, clean(b.key, 40).toUpperCase());
    if (lic) { const before = lic.devices.length; lic.devices = lic.devices.filter(d => d.id !== clean(b.device, 64)); if (lic.devices.length !== before) await putLic(env, lic); }
    return json({ ok: true });
  }
};

/* ---------- Razorpay webhook ---------- */
async function webhook(request, env) {
  if (!env.RAZORPAY_WEBHOOK_SECRET) return fail('Webhook secret not set.', 503);
  const raw = await request.text();
  const sig = request.headers.get('X-Razorpay-Signature') || '';
  if (!safeEqual(hex(await hmac(env.RAZORPAY_WEBHOOK_SECRET, raw)), sig)) return fail('Bad signature.', 400);
  let evt; try { evt = JSON.parse(raw); } catch (e) { return fail('Bad JSON.', 400); }
  const pl = evt.payload || {};
  try {
    if (evt.event === 'order.paid' || evt.event === 'payment.captured') {
      const p = pl.payment && pl.payment.entity;
      let order = pl.order && pl.order.entity;
      if (p && p.order_id) {
        if (!order) order = await rzp(env, '/orders/' + encodeURIComponent(p.order_id));
        if (order.notes && order.notes.product === productId(env) && p.status === 'captured' && p.amount === order.amount) {
          await createLicence(env, { email: normEmail(order.notes.email), paymentId: p.id, orderId: order.id, amount: p.amount, source: 'razorpay' });
        }
      }
    } else if (evt.event === 'refund.processed') {
      const r = pl.refund && pl.refund.entity, p = pl.payment && pl.payment.entity;
      const fullyRefunded = !p || (p.amount_refunded || 0) >= p.amount;
      if (r && r.payment_id && fullyRefunded) {
        const k = await env.LICENSES.get('pay:' + r.payment_id);
        const lic = k && await getLic(env, k);
        if (lic && !lic.revoked) { lic.revoked = true; lic.note = (lic.note ? lic.note + ' | ' : '') + 'Revoked after refund ' + r.id; await putLic(env, lic); }
      }
    }
  } catch (e) {
    console.log('Webhook error', evt.event, e.message);
    return fail('Temporary error, please retry.', 500); // Razorpay retries non-2xx deliveries
  }
  return json({ ok: true });
}

/* ---------- admin (for you only) ---------- */
async function admin(request, env, b) {
  if (!env.ADMIN_TOKEN || env.ADMIN_TOKEN.length < 16) return fail('Set an ADMIN_TOKEN of at least 16 characters first.', 503);
  const auth = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!safeEqual(auth, env.ADMIN_TOKEN)) return fail('Wrong admin token.', 401);
  const email = normEmail(b.email);
  const findLic = async () => {
    const code = clean(b.code, 64);
    if (/^cr-/i.test(code)) return getLic(env, code.toUpperCase());
    if (/^pay_/.test(code)) { const k = await env.LICENSES.get('pay:' + code); return k ? getLic(env, k) : null; }
    return email ? licByEmail(env, email) : null;
  };
  switch (b.action) {
    case 'lookup': { const lic = await findLic(); return lic ? json({ licence: lic }) : fail('No licence found.', 404); }
    case 'issue': {
      if (!EMAIL_RE.test(email)) return fail('Enter a valid email.');
      const have = await licByEmail(env, email);
      if (have && !have.revoked) return json({ licence: have, existing: true });
      return json({ licence: await createLicence(env, { email, source: 'admin', note: b.note }) });
    }
    case 'reset': case 'revoke': case 'reinstate': {
      const lic = await findLic(); if (!lic) return fail('No licence found.', 404);
      if (b.action === 'reset') lic.devices = [];
      if (b.action === 'revoke') lic.revoked = true;
      if (b.action === 'reinstate') lic.revoked = false;
      await putLic(env, lic); return json({ licence: lic });
    }
    case 'list': {
      const out = []; let cursor;
      do {
        const page = await env.LICENSES.list({ prefix: 'lic:', cursor, limit: 1000 });
        page.keys.forEach(k => out.push({ key: k.name.slice(4), ...(k.metadata || {}) }));
        cursor = page.list_complete ? null : page.cursor;
      } while (cursor && out.length < 5000);
      out.sort((a, b2) => String(b2.created).localeCompare(String(a.created)));
      return json({ count: out.length, licences: out });
    }
    default: return fail('Unknown action.');
  }
}

/* ---------- entry point ---------- */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (request.method !== 'POST') return fail('Use POST.', 405);
    const name = url.pathname.slice(5).replace(/\/+$/, '');
    try {
      if (name === 'webhook') return await webhook(request, env);
      const body = await request.json().catch(() => ({}));
      if (name === 'admin') return await admin(request, env, body);
      if (!Object.prototype.hasOwnProperty.call(routes, name)) return fail('Not found.', 404);
      return await routes[name](env, body);
    } catch (e) {
      if (e instanceof HttpError) return fail(e.message, e.status, e.extra);
      console.log('Unhandled error', name, e && e.stack);
      return fail('Something went wrong on our side. Please try again.', 500);
    }
  }
};
