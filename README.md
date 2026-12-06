# Altynay Sailau — Personal Website (TSIS #01)

Three-language (Kazakh / Russian / English) personal website built through a documented vibe-coding workflow for the KBTU Software Engineering course.

- **Live:** https://altynay-sailau.freedev.app  <!-- replace with your real subdomain -->
- **Hosting:** InfinityFree (free plan, free subdomain, HTTPS)
- **Stack:** HTML5, CSS (no framework), vanilla JavaScript. No build step, no backend, no external CDN.

## Project structure

```
.
├── htdocs/                 # exactly what is uploaded to InfinityFree /htdocs
│   ├── index.html          # one-page site: home, education, courses, experience, projects, interests, plans, contact
│   ├── privacy.html        # privacy statement (kk/ru/en)
│   ├── 404.html            # custom error page
│   ├── .htaccess           # HTTPS redirect, 404, security headers, UTF-8
│   └── assets/
│       ├── css/style.css   # presentation only (mobile-first)
│       ├── js/i18n.js      # ALL visible text: kk / ru / en dictionary
│       ├── js/config.js    # public contact links (email/GitHub/LinkedIn)
│       ├── js/app.js       # language switcher, mobile menu, form validation
│       └── img/            # avatar.webp (own photo, EXIF removed), favicon.svg
├── docs/diagrams/          # Mermaid sources: use-case, sequence, component
├── tools/check-i18n.js     # automated translation-consistency check
├── AGENTS.md               # instructions for AI coding agents
└── LICENSE                 # MIT (code only; photo is not licensed)
```

## Run locally

```bash
cd htdocs
python3 -m http.server 8000
# open http://localhost:8000  (try ?lang=kk, ?lang=ru, ?lang=en)
```

## Checks

```bash
node tools/check-i18n.js     # same keys in kk/ru/en, no empty strings, every data-i18n key exists
```

Manual: Lighthouse (Chrome DevTools) for Accessibility/Performance, W3C validator (https://validator.w3.org), mobile view 320/375/768 px.

## How languages work

1. Language is chosen from `?lang=` → `localStorage.lang` → browser language → default `kk`.
2. `app.js` replaces `textContent` of every `[data-i18n]` element and attributes listed in `data-i18n-attr` (alt, aria-label).
3. `<html lang>`, `<title>` and `<meta name="description">` are updated.
4. HTML contains Kazakh text by default, so the page is readable without JavaScript.

To add text: add the same key to **all three** language objects in `i18n.js`, put `data-i18n="key"` on the element, run `node tools/check-i18n.js`.

## Configure contacts

Edit `htdocs/assets/js/config.js` (public professional links only). Empty values are hidden. The contact form validates input and opens the visitor's email app (`mailto:`); nothing is stored or sent to a server.

## Deploy (InfinityFree)

Upload the **contents** of `htdocs/` into the account's `htdocs/` folder via File Manager or FTP (FileZilla). Issue the free SSL certificate in the control panel before relying on the HTTPS redirect. See the report for the full post-deploy checklist.

## Privacy

No cookies, analytics or third-party requests. Only `lang` is stored in localStorage. No address, phone, grades or documents are published.

## License

Code: MIT. Portrait photo: © Altynay Sailau, all rights reserved.
