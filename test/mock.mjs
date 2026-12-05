// Test doubles for Workers KV and the Razorpay API, so the server can be tested without any accounts.
import crypto from 'node:crypto';

export const SECRETS = { RAZORPAY_KEY_SECRET: 'test_secret_abc123', RAZORPAY_WEBHOOK_SECRET: 'whsec_test_456', ADMIN_TOKEN: 'admin-token-1234567890' };

export class MemoryKV {
  constructor() { this.m = new Map(); this.writes = 0; }
  async get(k, type) { const e = this.m.get(k); if (!e) return null; return type === 'json' ? JSON.parse(e.v) : e.v; }
  async put(k, v, opts = {}) { this.writes++; this.m.set(k, { v: String(v), meta: opts.metadata || null }); }
  async delete(k) { this.m.delete(k); }
  async list({ prefix = '' } = {}) { return { keys: [...this.m.entries()].filter(([k]) => k.startsWith(prefix)).map(([name, e]) => ({ name, metadata: e.meta })), list_complete: true }; }
}

export function makeEnv(extra = {}) {
  return { LICENSES: new MemoryKV(), RAZORPAY_KEY_ID: 'rzp_test_KEY', PRICE_PAISE: '29900', MAX_DEVICES: '3', PRODUCT_ID: 'career-ready', PRODUCT_NAME: 'Career Ready', ...SECRETS, ...extra };
}

// A pretend Razorpay: orders and payments live in memory.
export class FakeRazorpay {
  constructor() { this.orders = new Map(); this.payments = new Map(); this.n = 0; this.calls = []; }
  install() {
    const real = globalThis.fetch;
    globalThis.fetch = async (url, init = {}) => {
      const u = String(url);
      if (!u.startsWith('https://api.razorpay.com/v1')) return real(url, init);
      const auth = (init.headers && init.headers.Authorization) || '';
      if (auth !== 'Basic ' + Buffer.from('rzp_test_KEY:' + SECRETS.RAZORPAY_KEY_SECRET).toString('base64')) return this.res(401, { error: { description: 'bad auth' } });
      const p = u.slice('https://api.razorpay.com/v1'.length), method = init.method || 'GET';
      this.calls.push(method + ' ' + p);
      if (method === 'POST' && p === '/orders') {
        const b = JSON.parse(init.body); const o = { id: 'order_T' + (++this.n), entity: 'order', amount: b.amount, currency: b.currency, notes: b.notes, status: 'created', receipt: b.receipt };
        this.orders.set(o.id, o); return this.res(200, o);
      }
      let m;
      if ((m = p.match(/^\/orders\/(.+)$/))) { const o = this.orders.get(decodeURIComponent(m[1])); return o ? this.res(200, o) : this.res(404, { error: {} }); }
      if ((m = p.match(/^\/payments\/([^/]+)\/capture$/)) && method === 'POST') { const x = this.payments.get(decodeURIComponent(m[1])); if (!x) return this.res(404, {}); x.status = 'captured'; return this.res(200, x); }
      if ((m = p.match(/^\/payments\/([^/]+)$/))) { const x = this.payments.get(decodeURIComponent(m[1])); return x ? this.res(200, x) : this.res(404, { error: {} }); }
      return this.res(404, {});
    };
    return this;
  }
  res(status, body) { return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }); }
  // Simulates a buyer finishing checkout. Returns what Razorpay Checkout hands back to the browser.
  pay(orderId, { status = 'captured', amount } = {}) {
    const o = this.orders.get(orderId); const id = 'pay_T' + (++this.n) + 'xYz';
    this.payments.set(id, { id, entity: 'payment', order_id: orderId, amount: amount || o.amount, currency: 'INR', status, amount_refunded: 0 });
    const sig = crypto.createHmac('sha256', SECRETS.RAZORPAY_KEY_SECRET).update(orderId + '|' + id).digest('hex');
    return { razorpay_order_id: orderId, razorpay_payment_id: id, razorpay_signature: sig };
  }
}

export function webhookRequest(base, event, secret = SECRETS.RAZORPAY_WEBHOOK_SECRET) {
  const raw = JSON.stringify(event);
  const sig = crypto.createHmac('sha256', secret).update(raw).digest('hex');
  return new Request(base + '/api/webhook', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Razorpay-Signature': sig }, body: raw });
}
