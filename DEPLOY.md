# Career Ready: going live with Razorpay

This folder is the online version of Career Ready: the app, a small licence server, and the policy pages Razorpay asks for. It all runs on one free Cloudflare Workers account and takes about an hour to set up, mostly waiting for Razorpay's account verification.

## How it works

```
Buyer opens your link ──► the app (free preview) is served by Cloudflare
      │
      ├─ clicks "Pay ₹299" ──► server creates a Razorpay order
      │                         └─ Razorpay checkout opens (UPI, cards, net banking, wallets)
      │
      ├─ pays ──► server checks Razorpay's signature AND asks Razorpay if the payment really completed
      │            └─ issues licence key CR-XXXX-XXXX-XXXX, stores it, sends the Pro content
      │
      └─ Razorpay webhook (backup) ──► same licence is created even if the buyer closed the tab
                                       full refund ──► licence cancelled automatically
```

What this fixes compared with the earlier single-file version:

| Problem in the old version | Now |
|---|---|
| The key generator's secret was inside the app file, so anyone who viewed the source could make keys | No secret in the app. Keys are issued only by the server, after Razorpay confirms the money arrived |
| All Pro content was inside the file, so editing one line unlocked everything | The paid roadmap weeks, projects and questions are not in the public file. The server sends them only to a valid licence |
| One key could be passed around freely | Each licence works on up to 3 devices (you can change this) |
| A refund left the buyer with Pro | A full refund in Razorpay cancels the licence automatically |
| You had to email every key by hand | Pro unlocks instantly after payment. You only step in for support |

What is still possible, so you know: a paying buyer can copy the content they can see, as with any course. The on/off switches for the built-in tools (JD match, PDF export, more than 5 tracked applications, STAR builder, unlimited aptitude sprints, extra coach prompts) still run in the browser, so a skilled person could switch those tools on by editing the page. They cannot get the paid curriculum that way.

## Costs

- **Razorpay:** 2% of each payment plus 18% GST on that fee, so ₹7.06 on a ₹299 sale. One-time ₹199 + GST KYC fee. New accounts activated on or after 1 July 2026 pay no platform fee on their first ₹5 lakh, for 90 days. Settlement to your bank is usually T+2 business days. Check razorpay.com/pricing for current rates.
- **Cloudflare Workers free plan:** 100,000 requests a day; licence storage gets 100,000 reads and 1,000 writes a day. A sale uses about 4 writes and each extra device 1 write, so roughly 200 sales a day before you would need the $5 a month plan.

## What you need

1. **Node.js** (the LTS version) from nodejs.org. Check it with `node -v` in Command Prompt or PowerShell.
2. **A Razorpay account.** Sign up at razorpay.com as *Individual / Unregistered business*: your PAN and a savings bank account are enough, and GST is not mandatory. Test mode works immediately; live payments need KYC approval.
3. **A Cloudflare account** (free) at dash.cloudflare.com.

## Setup, step by step

Open PowerShell in this folder (Shift + right-click in the folder, "Open PowerShell window here").

### 1. Fill in your details

Open `source/config.js` and replace every `[bracketed]` value: your legal name, address, support email, phone, grievance officer and city. These appear on the policy pages that Razorpay reviews. Read the policy templates in `source/legal.js` and adjust anything that does not match how you work. They are templates, not legal advice.

### 2. Install and log in to Cloudflare

```
npm install
npx wrangler login
```

A browser window opens; approve access.

### 3. Create the licence storage

```
npx wrangler kv namespace create LICENSES
```

Copy the `id` it prints into `wrangler.toml`, replacing `PASTE_YOUR_KV_NAMESPACE_ID_HERE`. (If wrangler offers to add it to the config for you, say yes.)

### 4. Get your Razorpay test keys

Razorpay Dashboard, switch to **Test Mode**, then **Account & Settings > API Keys > Generate Key**. You get a Key ID (starts `rzp_test_`) and a Key Secret.

Paste the **Key ID** into `wrangler.toml` as `RAZORPAY_KEY_ID`. The Key ID is public; never put the Key Secret in any file.

### 5. Deploy

```
npm run deploy
```

It prints your address, something like `https://career-ready.yourname.workers.dev`. That is your app and your shop.

### 6. Set the three secrets

Make two long random strings, one for the webhook and one for your admin access:

```
node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
```

Then set each secret (wrangler asks you to paste the value):

```
npx wrangler secret put RAZORPAY_KEY_SECRET
npx wrangler secret put RAZORPAY_WEBHOOK_SECRET
npx wrangler secret put ADMIN_TOKEN
```

Keep the webhook and admin values in a password manager. Secrets take effect immediately.

### 7. Add the Razorpay webhook

Razorpay Dashboard (still in Test Mode), **Account & Settings > Webhooks > Add New Webhook**:

- Webhook URL: `https://YOUR-ADDRESS/api/webhook`
- Secret: the same text you set as `RAZORPAY_WEBHOOK_SECRET`
- Active events: `order.paid`, `payment.captured`, `refund.processed`

### 8. Test a purchase (no real money)

1. Open your address, pick a role, choose **Unlock Pro**, enter your email and pay.
2. In Razorpay's test checkout choose UPI and enter `success@razorpay` (or `failure@razorpay` to see a failure).
3. Pro should unlock within seconds and Settings shows your licence key.
4. Open the app in a different browser and use **Restore purchase** with your email and the key.
5. In Razorpay test mode, refund that payment in full; within a minute or two the licence is cancelled (the app drops back to the free preview at its next daily check, or straight away from Settings > Check again).
6. Open `admin.html` on your computer (double-click it), enter your address and admin token, and choose **Show all licences**.

### 9. Go live

Once Razorpay approves your KYC, add your website in the Razorpay Dashboard. Razorpay asks for links to About, Contact, Pricing, Terms, Privacy and Refund pages before it gives you live keys. Yours are:

```
https://YOUR-ADDRESS/about        https://YOUR-ADDRESS/contact
https://YOUR-ADDRESS/pricing      https://YOUR-ADDRESS/terms
https://YOUR-ADDRESS/privacy      https://YOUR-ADDRESS/refunds
https://YOUR-ADDRESS/delivery     (shipping/delivery policy)
```

Then:

1. In **Live Mode**, generate API keys. Put the live Key ID (starts `rzp_live_`) in `wrangler.toml`.
2. `npx wrangler secret put RAZORPAY_KEY_SECRET` and paste the **live** secret.
3. Add a webhook in **Live Mode** (the same URL, secret and events as in step 7; test and live webhooks are separate).
4. `npm run deploy`
5. Buy it once yourself with a real payment, then refund yourself, to confirm the whole loop.

Licences created during testing stay in storage. Revoke them from `admin.html` if you like.

### 10. Your own domain (optional)

If you own a domain on Cloudflare, open the worker in the Cloudflare dashboard and add it under **Settings > Domains & Routes**. Use that address for the Razorpay website details and webhook.

## Everyday tasks

| Task | How |
|---|---|
| Change the price | `PRICE_PAISE` in `wrangler.toml` (29900 = ₹299) **and** `PRICE` in `source/config.js`, then `npm run deploy` |
| Change name, colours, text | Edit files in `source/`, then `npm run deploy` |
| Change what is free | `FREE` at the top of `build.mjs` |
| Change devices per licence | `MAX_DEVICES` in `wrangler.toml` and `DEVICES` in `source/config.js` |
| Check your changes work | `npm test` (no accounts needed) |
| Try it on your computer first | Copy `.dev.vars.example` to `.dev.vars`, put your **test** secret in it, run `npm run dev`, open http://localhost:8787 |

## Support playbook (admin.html)

| Buyer says | Do this |
|---|---|
| "I paid but Pro did not unlock" | Ask them to use Restore purchase with their email and the `pay_` ID from Razorpay's receipt. The server re-checks Razorpay and creates the licence if it was missed. Or look them up in admin.html |
| "It says my licence is on 3 devices" | admin.html > enter their email > **Reset devices** |
| A college wants 50 licences | Take payment however you agree, then **Issue licence** once per student email, and send each student their key |
| A key is being shared online | **Revoke** it, then issue the buyer a fresh licence on request |
| Refund | Refund in the Razorpay Dashboard. The licence is cancelled automatically by the webhook |

## Files

| Path | What it is |
|---|---|
| `source/config.js` | Name, price text, your seller details |
| `source/data.js` | All roles, roadmaps, projects and questions (free and Pro together) |
| `source/legal.js` | Policy page templates |
| `source/app.js`, `style.css`, `index.tpl.html` | The app itself |
| `build.mjs` | Splits content into the free app and the server's Pro content; refuses to build if Pro text would leak into the public file |
| `src/index.js` | The licence server |
| `public/`, `src/pro-content.js` | Generated by the build. Do not edit by hand |
| `wrangler.toml` | Cloudflare settings |
| `admin.html` | Your support tool. Keep it on your computer |
| `test/` | Automated tests with a pretend Razorpay |

Never upload or share `.dev.vars`, your Key Secret, webhook secret or admin token.
