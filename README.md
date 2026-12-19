# Kongkow site

The website of Kongkow: the landing page, privacy, terms, data deletion and the security challenge.
It is a Next.js site built with OpenNext and served by the Cloudflare Worker `kongkow` (`wrangler.jsonc`).

The landing page tells where Kongkow is going (the whole plan of the open-source command line, then what the paid
plan adds) and shows what runs today with real output of the command line (https://github.com/sgnd/kongkow). It is
English at `/` and Indonesian at `/id`. All its text is in `lib/landing/copy.ts` and the captured output in
`lib/landing/output.ts`. Every sentence about today names its proof in `lib/landing/cli.ts`: a line of the command
line's source at the release commit. `test/cli-claims.test.ts` reads those lines from a checkout named by
`KONGKOW_CLI_DIR` (CI clones the public repository; without the variable those tests are skipped). A sentence about
where the product is going carries no proof and the page shows it under the goal label. Each language has its own
root layout, `app/(en)` and `app/(id)`, so `<html lang>` is right on both and every page is prerendered at build time.

`/healthz` answers `{"ok":true,"release":"<commit>"}`: the commit the deploy build ran on (`GITHUB_SHA`), or `dev`.
The Content-Security-Policy (`next.config.mjs`) allows scripts, styles, images and fonts from the site itself only
(plus the Cloudflare Web Analytics host), so no page source may write a style attribute or a `<style>` element.
Terms, privacy and data deletion were written for the retired hosted service and say so in a note at the top.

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
KONGKOW_CLI_DIR=../path/to/kongkow pnpm test   # also checks the page against the command line's source
pnpm preview    # builds with OpenNext and serves it with wrangler, the way Cloudflare runs it
```

## Deploy

`.github/workflows/deploy.yml` deploys from a `v*` tag on `main`, with the `CLOUDFLARE_API_TOKEN` secret and the
`CLOUDFLARE_ACCOUNT_ID` variable of the `production` environment. Every change reaches `main` through a pull request.
