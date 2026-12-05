# Career Ready (by AiPrayog)

**Your route to a first job offer.** Career Ready is a browser-based job-readiness app for young job seekers, sold online for a one-time ₹299 payment.

This repository holds the online version: the app itself, a small licence server on Cloudflare Workers, Razorpay payments, and the policy pages Razorpay requires.

## What's inside

| Path | What it is |
|---|---|
| `source/` | The app's source: `app.js`, `data.js`, `style.css`, `config.js` (brand, price, seller details) and the legal-page text |
| `public/` | The built site (app + policy pages), produced by `build.mjs` and served by the Worker |
| `src/` | The Cloudflare Worker: licence server (`index.js`) and the paid Pro content it releases only to valid licences (`pro-content.js`) |
| `admin.html` | Small admin page for looking up and managing licences |
| `test/` | Worker tests with a mocked Razorpay and KV store |
| `wrangler.toml` | Cloudflare Workers configuration |
| `DEPLOY.md` | Full step-by-step guide to going live |

## How it works

1. A buyer opens the app and uses the free preview.
2. "Pay ₹299" creates a Razorpay order on the server and opens Razorpay checkout.
3. After payment the server verifies Razorpay's signature and confirms the payment with Razorpay, then issues a licence key (`CR-XXXX-XXXX-XXXX`) and sends the Pro content.
4. A Razorpay webhook acts as a backup, and a full refund cancels the licence automatically.
5. Each licence works on up to 3 devices (configurable).

## Quick start

```bash
npm install
cp .dev.vars.example .dev.vars   # fill in test values; never commit .dev.vars
npm test                          # build + run worker tests
npm run dev                       # build + run locally with wrangler
npm run deploy                    # build + deploy to Cloudflare
```

Secrets (`RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `ADMIN_TOKEN`) are set with `npx wrangler secret put NAME` and are never stored in this repository. See [DEPLOY.md](DEPLOY.md) for the full setup.
