/**
 * The release marker of /healthz and of `<meta name="release">`: the full commit GitHub Actions builds, or "dev" for
 * any other build. Inlined at build time (`env` below) because a Worker has no process environment of its own.
 * @param {string | undefined} githubSha
 */
export function releaseOf(githubSha) {
  return githubSha !== undefined && /^[0-9a-f]{40}$/.test(githubSha) ? githubSha : "dev";
}

/**
 * The pages that have a Markdown copy beside them (/en.md, /en/pricing.md). test/agent-answer.test.ts keeps the list
 * equal to the site's pages; this file is plain JavaScript that Next loads by itself, so it cannot import theirs.
 */
const MARKDOWN_PAGES = ["home", "pricing", "compare", "docs", "download", "terms", "privacy", "data-deletion", "states"];

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: { RELEASE_SHA: releaseOf(process.env.GITHUB_SHA) },
  typescript: {
    ignoreBuildErrors: false,
  },
  // Remove X-Powered-By to avoid server fingerprinting (ZAP 10037)
  poweredByHeader: false,
  // The two languages are two root layouts (app/(en), app/(id)) and there is no
  // layout above them, so a path that matches no route has none to be rendered
  // in. app/global-not-found.tsx is a whole document for that case, prerendered
  // at build time. Next 16 still marks the feature experimental. Without it the
  // 404 is Next's bare page (no <html lang>, no branding) or, from a catch-all
  // route, a client-painted shell; neither is acceptable. Remove the flag once
  // Next ships it as stable.
  experimental: {
    globalNotFound: true,
  },
  // Before the routes, so the catch-all of /id does not take /id/pricing.md. One literal rule a page.
  async rewrites() {
    const beforeFiles = ["en", "id"].flatMap((lang) =>
      MARKDOWN_PAGES.map((page) => ({
        source: page === "home" ? `/${lang}.md` : `/${lang}/${page}.md`,
        destination: `/markdown/${lang}/${page}`,
      })),
    );
    return { beforeFiles, afterFiles: [], fallback: [] };
  },
  // Pages that are gone. The status page of a Meta data-deletion callback and
  // the security challenge pages belonged to the retired hosted service; their
  // readers now find the data deletion page and the security contact.
  async redirects() {
    return [
      { source: "/data-deletion/status", destination: "/en/data-deletion", permanent: true },
      { source: "/security-challenge", destination: "/en/terms#reports", permanent: true },
      { source: "/security-challenge/:path*", destination: "/en/terms#reports", permanent: true },
    ];
  },
  // Security headers (ZAP 10021, 10038, 10063, 90004). See docs/README.md.
  // On Vercel, vercel.json adds same headers for /robots.txt and /_next/static/*. With nginx, set headers only in nginx to avoid duplicates (10020, 10035).
  async headers() {
    const securityHeaders = [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-XSS-Protection", value: "1; mode=block" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(self), payment=(), usb=()",
      },
      // Enforcing CSP (ZAP 10038): what the pages need and nothing more.
      {
        key: "Content-Security-Policy",
        value: [
          "default-src 'self'",
          // Cloudflare Web Analytics runs on every product site; the privacy
          // notice names it (lib/legal/part-en.ts, section "site"). Its beacon
          // loads from static.cloudflareinsights.com and reports to
          // cloudflareinsights.com; any other script host stays off the page.
          "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
          "style-src 'self' 'unsafe-inline'",
          // The pages draw their pictures inline and load images from this host only;
          // the CSS uses data: SVG icons. Nothing else is fetched from another host.
          "img-src 'self' data:",
          "connect-src 'self' https://cloudflareinsights.com",
          "font-src 'self'",
          "object-src 'none'",
          "frame-ancestors 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join("; "),
      },
      // Site isolation (ZAP 90004). COEP omitted to avoid breaking third-party embeds.
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    ];
    // No Strict-Transport-Security here: it is set in one place, the Cloudflare zone, whose value replaces what a
    // Worker sends (test/security-headers.test.ts).
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
if (process.env.NODE_ENV === "development") initOpenNextCloudflareForDev();
