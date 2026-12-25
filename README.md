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
