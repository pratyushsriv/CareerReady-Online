/* Policy pages served next to the app (about.html, pricing.html, terms.html, privacy.html, refunds.html,
   delivery.html, contact.html). Razorpay asks for these links before it gives you live payment keys.

   These are starting templates written for a one-time digital licence sold by an individual in India.
   They are not legal advice. Read every line, change anything that does not match how you work,
   and get professional advice if you are unsure. Words in {{DOUBLE_BRACES}} come from source/config.js. */
const LEGAL = {
  about: { title: 'About', body: `
<p>{{BRAND}} is a self-paced career preparation app for students and recent graduates in India. It helps you pick a direction, follow a 12-week skills roadmap, build portfolio projects, write a resume that gets shortlisted, track applications and practise interviews.</p>
<p>{{BRAND}} is made and sold by {{LEGAL_NAME}}{{BY_LINE}}. It runs in your web browser. Everything you type into the app stays on your own device.</p>
<p>Questions? See the <a href="contact.html">contact page</a>.</p>` },

  pricing: { title: 'Pricing', body: `
<h2>Free preview</h2>
<p>The quiz and all 12 role profiles, the first 3 weeks of every roadmap, the starter project, the resume builder and score, tracking for up to 5 applications, a sample of interview questions, 3 aptitude sprints and 2 AI coach prompts. No payment or sign-up needed.</p>
<h2>{{BRAND}} Pro: {{PRICE}}, one-time</h2>
<p>All 12 weeks of every roadmap, all project briefs, job-description match, PDF export, unlimited application tracking, the full interview question bank, the STAR story builder, unlimited aptitude sprints and all AI coach prompts. Use it on up to {{DEVICES}} of your own devices.</p>
<p>The price shown at checkout is the total you pay. There are no subscriptions and no automatic renewals. Payments are processed by Razorpay and can be made by UPI, debit or credit card, net banking or wallet.</p>
<p>See the <a href="refunds.html">refund policy</a> and <a href="terms.html">terms</a>.</p>` },

  terms: { title: 'Terms and conditions', body: `
<p>These terms apply when you use {{BRAND}} (the "app") or buy {{BRAND}} Pro. The app is provided by {{LEGAL_NAME}} ("we", "us"). By using the app or paying for Pro, you agree to these terms.</p>
<h2>1. What you get</h2>
<p>Buying Pro gives you a personal, non-transferable licence to use the Pro features and content for your own preparation, on up to {{DEVICES}} devices that you own or use. The licence is tied to the email address used at purchase.</p>
<h2>2. What you may not do</h2>
<p>You may not share, sell or publish your licence key, or copy, republish or resell the app's content. We may cancel a licence that is being shared or misused.</p>
<h2>3. No guarantee of a job</h2>
<p>The app is an educational tool. It does not guarantee a job, an interview, a shortlist or any salary. Resume scores and keyword matches are guides based on common screening practice, not the result of any employer's software. Links to third-party websites and learning resources are provided for convenience; we do not control them.</p>
<h2>4. Your data</h2>
<p>How we handle data is described in the <a href="privacy.html">privacy policy</a>.</p>
<h2>5. Refunds</h2>
<p>Refunds follow the <a href="refunds.html">refund policy</a>. A refunded licence stops working.</p>
<h2>6. Availability</h2>
<p>We aim to keep the app available but cannot promise it will always be uninterrupted or error-free. Pro keeps working offline for a period after it was last checked online.</p>
<h2>7. Liability</h2>
<p>To the extent the law allows, our total liability for any claim relating to the app is limited to the amount you paid for Pro.</p>
<h2>8. Changes</h2>
<p>We may update these terms. The version on this page applies from the date shown below.</p>
<h2>9. Law</h2>
<p>These terms are governed by the laws of India. Courts at {{CITY}} have jurisdiction.</p>
<h2>10. Contact</h2>
<p>{{LEGAL_NAME}}, {{ADDRESS}}. Email {{SUPPORT}}.</p>` },

  privacy: { title: 'Privacy policy', body: `
<p>This policy explains what personal data {{BRAND}} handles and why. It is provided by {{LEGAL_NAME}} ("we").</p>
<h2>Data that stays on your device</h2>
<p>Everything you type into the app, such as your name, resume, applications, notes and progress, is stored only in your browser on your device. We do not receive it. You can download a backup or erase it from Settings at any time.</p>
<h2>Data we store when you buy or restore Pro</h2>
<p>Your email address, the Razorpay order and payment IDs, your licence key, a random device code created by the app for each device you activate (not a hardware identifier), and the dates involved. We use this only to issue and check your licence, prevent misuse, handle refunds and support, and keep records the law requires.</p>
<h2>Payments</h2>
<p>Payments are handled by Razorpay. We never see or store your card, UPI or bank details. Razorpay's own privacy policy applies to the payment.</p>
<h2>Service providers</h2>
<p>The app and licence records are hosted on Cloudflare, which may process technical data such as IP addresses to deliver and secure the service. Fonts are loaded from Google Fonts. We do not sell your data and we do not use advertising trackers.</p>
<h2>How long we keep it</h2>
<p>Licence records are kept while your licence is valid and for as long as tax and accounting laws require afterwards.</p>
<h2>Your choices</h2>
<p>You can ask to see, correct or delete the data we hold about you by emailing {{SUPPORT}}. Deleting your licence record ends your Pro licence.</p>
<h2>Grievance officer</h2>
<p>{{GRIEVANCE_OFFICER}}, {{SUPPORT}}, {{PHONE}}. We respond within 2 business days.</p>` },

  refunds: { title: 'Cancellation and refund policy', body: `
<p>{{BRAND}} Pro is a one-time digital licence. There is no subscription to cancel.</p>
<h2>Refunds</h2>
<p>If you are not satisfied, email {{SUPPORT}} within {{REFUND_DAYS}} days of purchase with the email you paid with and your Razorpay payment ID (it starts with pay_ and is in your receipt). We will refund the full amount to your original payment method. Approved refunds are processed within 5 to 7 business days; your bank may take a few more days to show it.</p>
<p>After a refund, the licence is cancelled and Pro stops working on all devices.</p>
<p>After {{REFUND_DAYS}} days we refund only if you were charged twice, or if Pro could not be activated and we could not fix it.</p>
<h2>Failed or pending payments</h2>
<p>If money was deducted but the payment did not complete, it is reversed automatically by your bank or by Razorpay, usually within 5 to 7 business days.</p>` },

  delivery: { title: 'Delivery policy', body: `
<p>{{BRAND}} Pro is delivered digitally. There is no physical product and nothing is shipped.</p>
<p>Pro unlocks in the app as soon as your payment is confirmed, usually within a few seconds. Your licence key is shown in the app under Settings.</p>
<p>If Pro does not unlock, choose Unlock Pro, then Restore purchase, and enter your email and the payment ID from your Razorpay receipt. If that does not work within 30 minutes, email {{SUPPORT}}.</p>` },

  contact: { title: 'Contact us', body: `
<p><b>{{LEGAL_NAME}}</b><br>{{ADDRESS}}</p>
<p>Email: {{SUPPORT}}<br>Phone: {{PHONE}}</p>
<p>We reply within 2 business days. For a purchase question, include the email you paid with and your Razorpay payment ID.</p>
<h2>Grievance officer</h2>
<p>{{GRIEVANCE_OFFICER}}<br>Email: {{SUPPORT}}</p>` }
};
