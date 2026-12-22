# Kongkow site

The website of Kongkow: the landing page, privacy, terms, data deletion and the security challenge.
It is a Next.js site built with OpenNext and served by the Cloudflare Worker `kongkow` (`wrangler.jsonc`).

The landing page presents the open-source command line (https://github.com/sgnd/kongkow). It is English at `/` and
Indonesian at `/id`. All its text is in `lib/landing/copy.ts`, and every claim there must match the command line's
README, CHANGELOG or `--help`. Each language has its own root layout, `app/(en)` and `app/(id)`, so `<html lang>` is
right on both and every page is prerendered at build time (no page reads the request).
Terms, privacy and data deletion were written for the retired hosted service and say so in a note at the top.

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
307 to the site home (`middleware.ts`). The Meta data-deletion status page, `/data-deletion/status?id=<code>`,
stays on the site: Kongkow holds no Facebook, Instagram or Threads data yet.

- `app/`: the pages.
- `content/security-bug-bounty.md`: the security challenge rules.

## Develop

Node 26.13.1 and pnpm 11.24.0 (`npm install -g pnpm@11.24.0`).

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test
pnpm preview    # builds with OpenNext and serves it with wrangler, the way Cloudflare runs it
```

## Deploy

`.github/workflows/deploy.yml` deploys from a `v*` tag on `main`, with the `CLOUDFLARE_API_TOKEN` secret and the
`CLOUDFLARE_ACCOUNT_ID` variable of the `production` environment. Every change reaches `main` through a pull request.
