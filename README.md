# Trust Me, It’s Math

**Open the site: https://elenaku.github.io/trust-me-its-math/**

A parody of numerology and personality tests: five real algorithms applied to a date of birth. Static site, ten languages, no backend.

## Commands

    npm install
    npm run dev          # local development
    npm test             # math and content tests
    npm run build        # production site in dist/
    npm run test:e2e     # browser tests against dist/ (run build first; needs `npx playwright install chromium`)
    npm run build:embed  # one self-contained HTML file in dist-embed/

After choosing a domain, build with it to add canonical links, hreflang links and sitemap.xml:

    SITE_URL=https://example.com npm run build

## GitHub Pages

The live site is the `gh-pages` branch, which holds only the built files. To update it after a change:

    SITE_URL=https://elenaku.github.io/trust-me-its-math npm run build
    npx gh-pages -d dist --dotfiles

## Other hosting

Upload the contents of `dist/` to any static host. `_headers` holds the security policy for Cloudflare Pages and Netlify; `connect-src 'none'` stops the page from sending data by fetch or similar requests.

## Languages

`src/i18n/*.json`: en, zh, hi, es, ar, fr, bn, pt, ru, id. All files share the same keys, and the tests check this. In hi, bn, ar and id, jokes about karma, the soul and reincarnation are replaced with neutral ones. Each language has its own address (`/es/`, `/ar/about/`); `/` follows the browser language.

## Jokes

Each result has a main joke (60, chosen by date and algorithm), a line about the computed state, and one of 24 pieces of advice. To add more, extend `jokes` or `advice` in every language file and update `JOKES` or `ADVICE` in `src/content/interpretations.ts`.

## Two people

`src/algorithms/duo.ts` compares two dates with Pearson’s r and picks one of 40 jokes (`pairs`). It never reports a compatibility score. The friend’s date is handled like the visitor’s: memory only.

## Tone

The site keeps a straight face. The only disclaimer in the main flow is the line in the footer; the About page and the math sections explain the rest.

## Decisions beyond the spec

- Cards and copied text carry one joke only, because all five together would point to a single date.

- The 8 x 8 color grid encodes the full hash, so it is left off the public card unless the visitor turns on the detailed chart.
- Monte Carlo verdicts follow the event that most exceeds its theoretical share. The most frequent event would nearly always be the same one.
- A run that grows is reported as diverging even if its loss is still below 1e-6.
- Browser language is detected on every visit; nothing is stored.

## Measured speed

Headless Chrome, 390 px wide, CPU slowed 4x: result on screen in about 130 ms, share card drawn in about 170 ms. Not measured on a physical phone.
