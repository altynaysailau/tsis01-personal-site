# AGENTS.md — instructions for AI coding agents

## Scope
Static three-language (kk / ru / en) personal website of Altynay Sailau (KBTU, Information Systems, 3rd year).
In scope: content sections, language switching, responsive layout, accessibility, contact form validation, privacy page, 404.
Out of scope: authentication, databases, CMS, analytics, cookies, paid services, external CDNs.

## Repository map
- `htdocs/` — deployable site (upload contents to InfinityFree `htdocs/`)
- `htdocs/assets/js/i18n.js` — the ONLY place for visible text
- `htdocs/assets/js/app.js` — behaviour (LanguageSwitcher, NavMenu, ContactLinks, ContactForm, Reveal)
- `htdocs/assets/js/config.js` — public contact links only
- `htdocs/assets/css/style.css` — presentation only
- `docs/diagrams/*.mmd` — Mermaid diagrams
- `tools/check-i18n.js` — translation consistency check

## Commands
- Run locally: `cd htdocs && python3 -m http.server 8000`
- Check translations: `node tools/check-i18n.js` (must print `OK`)

## Conventions
- Semantic HTML5 (`header`, `nav`, `main`, `section[aria-labelledby]`, `footer`); one `h1` per page.
- Every visible string: `data-i18n="section.key"`; attributes: `data-i18n-attr="alt:key;aria-label:key"`.
- Add each new key to kk, ru AND en in the same commit. Never leave English text inside the kk/ru objects.
- Insert text with `textContent`, never `innerHTML`. No inline scripts or inline styles (CSP: `script-src 'self'; style-src 'self'`).
- No new dependencies without a written reason and a license entry in README.
- Mobile-first CSS; touch targets ≥ 44 px; respect `prefers-reduced-motion`.
- Commit messages: `type(scope): summary` (e.g. `feat(i18n): add plans section`).

## Hard rules (privacy & honesty)
- Never add: home address, phone number, IIN, date of birth, grades/GPA, documents, passwords, API keys, FTP credentials.
- Never invent achievements, certificates, awards, employers or skill levels. Use only facts provided by the owner.
- Do not use logos or images you do not own (KBTU, OWASP, company logos).

## Acceptance criteria (must stay green)
- AC-01 Hero shows name, photo, intro and language switcher above the fold.
- AC-02/03 Clicking KZ/RU/EN changes all text without reload; `<html lang>` and `<title>` update.
- AC-04/05 Language persists in localStorage; `?lang=` overrides it.
- AC-06/07 Education shows KBTU, major, school; courses list has 8 described courses.
- AC-08 External links open with `rel="noopener noreferrer"`; no broken links.
- AC-09/10 Empty/invalid form shows localized errors; valid form opens `mailto:`.
- AC-11 No horizontal scroll at 320–1920 px; burger menu ≤ 1023 px, closes on Esc.
- AC-12 Skip link first in tab order; visible focus; language buttons expose `aria-pressed`.
- AC-13 Privacy page available in all three languages from the footer.
- `node tools/check-i18n.js` prints OK.
