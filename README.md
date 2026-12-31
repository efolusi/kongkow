# Kongkow site

The website of Kongkow, live at https://kongkow.efolusi.com: the landing page, pricing, a comparison, the docs, the
download page, the terms of service, the privacy notice and data deletion, plus `llms.txt`, `llms-full.txt`, a sitemap
and the social cards. `/states` shows every control state and is not indexed. It is a Next.js site built with OpenNext and served by the Cloudflare Worker `kongkow` (`wrangler.jsonc`).

The pages present the open-source command line (https://github.com/sgnd/kongkow). They are English under `/en` and
Indonesian under `/id`. Their text is in `lib/site/design/copy.js` and `lib/site/design/home2.js`, and every claim there must match the command line's
README, CHANGELOG or `--help`. Each language has its own root layout, `app/(en)` and `app/(id)`, so `<html lang>` is
right on both and every page is prerendered at build time (no page reads the request).
`middleware.ts` applies the language rule of every Efolusi site in address scheme B, with Meridian's `chooseLanguage`,
and the pages remember the reader's choice with its `languageCookie` (`@efolusi/meridian/lang`):

| Address | Answer |
|---|---|
| `/` | The picker: `307` to `/en` or `/id`, by the stored `lang` cookie, then the browser language, then the country, then English; `Cache-Control: private, no-store` and `Vary: Cookie, Accept-Language` |
| `/en/...`, `/id/...` | The page itself, never a redirect by reader and never a `Set-Cookie`, with the page cache rule; the page's own script writes the `lang` cookie (`components/shared/root-document.tsx`), so the next visit to `/` lands on it |
| `/pricing`, `/docs`, ... (old, no prefix) | A permanent `308` to `/en/...` with the query kept, the same for every reader, so it may be cached |
| `/en.md`, `/en/pricing.md`, ... | The same page as Markdown: its title, description and text, built at deploy time (`lib/site/markdown.ts`) |

For AI agents the site follows Meridian's agent readiness standard (`@efolusi/meridian/agent`). `robots.txt` names the
AI crawlers and carries one `Content-Signal` line a group. The Worker answers a page as Markdown when `Accept` ranks
`text/markdown` above `text/html`, sends `Vary: Accept`, and names the Markdown copy, `llms.txt` and the skills index
in a `Link` header (`lib/seo/agent-answer.ts`). `next start` and `next dev` do not run the Worker, so they serve only
the `.md` addresses; `pnpm preview` shows the whole answer.

Each page's canonical is the page itself; hreflang `en` names `/en/...`, `id` names `/id/...` and `x-default` names `/`.
The language button is a plain link to the same page under the other prefix. The Worker keeps a `no-store` answer as
it is (`worker.ts`; seen on a `wrangler dev` preview on 2026-12-30).
The legal pages, in English under `/en` and in Indonesian under `/id`, are the base text that every Efolusi product shares with
the Kongkow part joined into it. The base is copied, unchanged, into `lib/legal/base/` from efolusi/efolusi at one
commit (named at the top of each copy; how to copy it again: `docs/legal-base.md` of that repository). The Kongkow
part is `lib/legal/part-en.ts` and `part-id.ts`, and `lib/legal/pages.ts` joins the two.

Three rules keep the pages honest and fast, each held by a test:

- Wording: no page calls a part of itself a sample, example or placeholder, or hedges with early, beta or planned;
  something not built yet is "Coming soon" / "Segera hadir". `test/site-words.test.ts` reads the source files, the
  rendered landing page and, after `pnpm build`, every built page (CI runs it again after the build).
- Fonts: Meridian's files, no `next/font`. The body font is preloaded (`lib/fonts.ts`); the display font has a
  size-matched stand-in in `app/globals.css`, so the heading keeps its lines when the font arrives.
- Links: plain `<a>`, never `next/link`, which would make every page prefetch the pages it links to.

The HTML has no edge cache in front of the Worker, on purpose. The Worker serves every page from its prerendered
copy (`x-opennext-cache: HIT`), and on a quick connection the first byte of the HTML came in 0.14 s, the same as a
static file served from Cloudflare's cache (measured 2026-12-23). An edge cache would need a Cloudflare Cache Rule,
which is an account setting, or moving the HTML out of the Worker into its static assets, which changes the deploy
path and waits for an Audit review. Neither is worth it for that gain.

The site's own origin is `https://kongkow.efolusi.com` (`NEXT_PUBLIC_SITE_URL`). `lib/addresses.ts` holds every address the site shows; no other file spells a host out.

The app (publishing, schedule, settings) will live on its own host under `efolusi.com`, which is not decided yet
(sign-in is at `my.efolusi.com`). Until then the site links nowhere into the app, and old links to app routes get a
307 to the site home (`middleware.ts`). `/data-deletion/status` and the
security challenge pages of the retired hosted service redirect to the data deletion page and to the security contact
in the terms (`next.config.mjs`).

- `app/`: the routes.
- `lib/site/`: the page renderer and the page text.
- `lib/legal/`: the legal text.

To report a security problem, see [SECURITY.md](SECURITY.md).

## Develop

Node 26.13.1 and pnpm 11.24.0 (`npm install -g pnpm@11.24.0`).

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test
pnpm preview    # builds with OpenNext and serves it with wrangler, the way Cloudflare runs it
```

The header is Meridian's `SiteHeader` (`components/features/site/site-header.tsx`). `tools/meridian/` holds Meridian's
phone menu check, copied unchanged from the tag of the pinned version (`scripts/check_phone_menu.mjs` and
`chrome_launch.mjs` of `efolusi/meridian`); copy both again when the version moves.

`pnpm test:browser` runs the browser tests in `e2e/` on the built site (`pnpm run build` first; it starts the site on port 4400 itself) in the installed Chrome, light and dark, English and Indonesian, at 1440, 1024, 768 and 390 px wide. They measure the layout rules: the channel tiles share their left edges, gaps and row heights, and LinkedIn shows its mark; the channel table's title, lead and table share one left edge and the Available rule spans its columns; table row dividers run through every column, tinted ones too; a badge stands at least 12 px above its heading and a control at least 16 px below the text before it; the questions list fills the content column. The header checks also read the theme button's name and tip before hydration and with JavaScript off, close the phone menu on a tap outside it, and no page (/en, /id, /en/pricing, /en/docs) scrolls sideways at 320, 390 or 430 px, menu closed or open. CI runs them after the build, and a miss turns it red.

## Deploy

`.github/workflows/deploy.yml` deploys from a `v*` tag on `main`, with the `CLOUDFLARE_API_TOKEN` secret and the
`CLOUDFLARE_ACCOUNT_ID` variable of the `production` environment. Every change reaches `main` through a pull request.

`GET /healthz` answers `{"ok":true,"release":"<commit>"}` with `Cache-Control: no-store`, and every page carries the
same commit in `<meta name="release">`. The commit is `GITHUB_SHA` of the build, or `dev` for a build outside CI.
After a deploy, `tools/check-deploy.mjs` (the workflow's last step) waits until `/healthz` names the tag's commit,
then until `/en`, `/id`, `/en/pricing` and `/en/docs` each carry it, with the page cache rule and no Cloudflare cache in front,
and is answered as Markdown to `Accept: text/markdown`. CI runs the same check on the built Worker (`wrangler dev`) before a merge.

## License

`LICENSE`. The files `lib/legal/base/legal-base-en.js`, `legal-base-id.js`, `legal-compose.js` and `legal-inline.js`
are copied from efolusi/efolusi and stay under the Efolusi Reference License of that repository. They may stay,
unchanged, in this repository and its forks, and may not be used for another product, site or service. The license
in `LICENSE` of this repository does not cover them.
