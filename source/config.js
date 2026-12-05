/* =====================================================================
   APP SETTINGS. Edit, then run:  npm run deploy
   ===================================================================== */
const CONFIG = {
  BRAND: 'Career Ready',                 // product name shown everywhere
  BY: 'AiPrayog',                        // small "by ..." line under the name; '' to hide
  TAGLINE: 'Your route to a first job offer',
  PRICE: '₹299',                         // price text shown to buyers. The amount actually charged is PRICE_PAISE in wrangler.toml: keep both the same
  PRICE_NOTE: 'one-time payment, yours for life',
  DEVICES: 3,                            // shown in the policy pages; keep the same as MAX_DEVICES in wrangler.toml
  API_URL: '',                           // leave '' when the app is served by the licence server (recommended)

  // Seller details for the policy pages. Razorpay checks these pages before it gives you live keys.
  // Replace every [bracketed] value; the build warns you while any are left.
  LEGAL_NAME: '[Your full legal name]',
  ADDRESS: '[Your full postal address with PIN code]',
  SUPPORT: '[support email address]',
  PHONE: '[Contact phone number]',
  GRIEVANCE_OFFICER: '[Name of grievance officer, usually you]',
  CITY: '[City for legal jurisdiction]',
  REFUND_DAYS: 7,
  POLICY_DATE: '16 November 2026'        // "last updated" date on the policy pages
};
