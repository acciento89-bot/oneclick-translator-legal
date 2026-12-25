# OneClick Translator · Website

Independent static GitHub Pages website for the OneClick Translator Discord app. The root website contains the English/German homepage (features, installation, pricing and FAQ) and the existing legal, contact and support pages.

The conversation redesign uses a solid indigo/orange brand, the original app icon, a responsive layout and a local demonstration of private translation. The demonstration does not call any translation API. Existing Discord links are configured in `site-config.js`; the contact form retains its existing Formspree action. Do not send test messages to that endpoint.

## Local preview

```sh
python3 -m http.server 3116 --bind 127.0.0.1
```

Open `http://127.0.0.1:3116/`. No build step, backend credentials or production database are required.

## Verification

Run the browser suite with Playwright available on your machine. Install the package and browser into a temporary directory if you don't already have them. The suite hosts files locally, blocks all external requests, tests German and English, mobile navigation, example interaction, configured link destinations, existing contact-form fields, all root OneClick pages and responsive layout from 320 to 1440 pixels.

```sh
npm install --prefix /tmp/oneclick-qa --no-save playwright-core
PLAYWRIGHT_CORE=/tmp/oneclick-qa/node_modules/playwright-core \
PLAYWRIGHT_CHROME=/absolute/path/to/installed/chrome-headless-shell \
node tests/redesign.mjs
```

Other product-specific privacy/support pages in this repository belong to separate applications and are intentionally not affected by the OneClick redesign.

## DE/EN legal release review (25 December 2026)

Root-only static routes: `privacy.html`, `terms.html`, `support.html`, `contact.html`, `imprint.html`, and the corresponding `-de.html` files. They link to each other and use ordinary static links, no JS required. The homepage selects language using the URL `?lang=de|en`; this implementation no longer reads or writes cookies, localStorage or sessionStorage. The demo remains entirely local. Other product-specific legal subdirectories must not be changed by this release.

Premium uses the existing Discord purchase/settings flow, not a local web checkout. Verify the actual checkout seller and platform-specific obligations against the [Discord Monetization Terms](https://support.discord.com/hc/en-us/articles/5330075836311-Monetization-Terms), [Premium cancellation guidance](https://support.discord.com/hc/en-us/articles/26729692307351-How-to-Cancel-your-Premium-App-Subscription) and [refund policy](https://support.discord.com/hc/en-us/articles/360012668071-Refund-Policy). The terms describe Discord’s reseller role for EU/UK sellers; the website links to official cancellation/billing/refund routes without claiming to directly cancel subscriptions or submit a statutory declaration. Statutory consumer rights are not waived.

**Release gates, not a legal-compliance certification:**

- The published [OneClick product privacy notice](https://kamilunavo.com/oneclick-translator/privacy) identifies Kamilunavo's bot server and database infrastructure as Hetzner in Germany. The user's deployment output (OneClick bot and PostgreSQL compose file) and public Kamilunavo HTTPS/DNS at a German Hetzner IP corroborate the published provider. Both static legal pages now use that same factual description, separately from GitHub Pages and Formspree. Older Railway README/legal references are not treated as current evidence. Exact upstream/storage/backup locations, active processing agreements (including [Hetzner DPA information](https://docs.hetzner.com/general/company-and-policy/data-protection-at-hetzner/)), retention/cache/deletion and incident procedures remain operator review gates. Verify actual DeepL API plan/DPA and subprocessors before processing personal data; the old bot README defaults to the free API endpoint, which is not proof of the plan currently used. No production environment/secrets were accessed.
- GitHub Pages documents IP logging for security. Formspree explains form submission and US/international processing; confirm processor/recipient account, processing agreement, transfer safeguards and actual retention. No test message was sent; the exact existing form action and subject, fields and topic values are preserved. Confirm form delivery and direct business mailbox operation before launch. The acknowledgement is not consent. The policy links to providers and indicates the legal bases, purposes and rights, with external resources linked only on user action.
- Verify current Discord SKU, localized tax-inclusive price, billing period, terms, seller and actual rights/help workflow. No Discord OAuth or checkout, refund or cancellation was opened/executed. Ensure final Discord checkout complies with the applicable statutory duties, including any consumer interface duties, and the correct business contact information. The website provider contact is the existing business email + postal address + Formspree form. A private telephone number was removed. Use only a verified public service number if required for the actual transaction route; do not invent a telephone number. Verify current imprint business identification and VAT status.
- Verify legal wording for the actual terms, GDPR Art. 13/14 & Art. 6, TDDDG § 25, and consumer rules under §§ 356a/312k BGB as applicable; no compliance certification, no blanket Store exception.

Sources: [Art. 13 GDPR](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32016R0679), [§ 25 TDDDG](https://www.gesetze-im-internet.de/ttdsg/__25.html), [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), [Formspree privacy](https://formspree.io/legal/privacy-policy/), [§ 356a BGB](https://www.gesetze-im-internet.de/bgb/__356a.html), [§ 312k BGB](https://www.gesetze-im-internet.de/bgb/__312k.html).

Static legal regression tests (no browser or external action): `node --test tests/legal-static.mjs`. Actual browser visual review is separate; existing browser suite was updated to reflect removal of the private phone, not run as part of this read-only/static QA request.
