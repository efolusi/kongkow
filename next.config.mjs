/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  // Remove X-Powered-By to avoid server fingerprinting (ZAP 10037)
  poweredByHeader: false,
  // The release marker /healthz reports. GitHub Actions sets GITHUB_SHA in every step, so the
  // deploy build knows its commit without a change to the workflow; any other build says "dev".
  // Inlined at build time: a Worker has no process environment to read.
  env: {
    RELEASE_SHA: /^[0-9a-f]{40}$/.test(process.env.GITHUB_SHA ?? "") ? process.env.GITHUB_SHA : "dev",
  },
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
  // Security headers (ZAP 10021, 10035, 10038, 10063, 90004). See docs/README.md.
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
      // The site is static and calls nothing, so it loads only from itself.
      // static.cloudflareinsights.com and cloudflareinsights.com: Cloudflare adds
      // its Web Analytics beacon to proxied HTML when analytics is on for the
      // zone; the site allowed it before, so it stays allowed (nothing here
      // switches analytics on).
      {
        key: "Content-Security-Policy",
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
          // No inline event handler attribute (onclick="...") runs: React attaches its handlers itself.
          "script-src-attr 'none'",
          // Styles come from the site's own files only: no <style> element and no style attribute.
          "style-src 'self'",
          "img-src 'self'",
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
    // HSTS (ZAP 10035) — production only; nginx may also set it to avoid duplicate.
    if (process.env.NODE_ENV === "production") {
      securityHeaders.push({
        key: "Strict-Transport-Security",
        value: "max-age=31536000; includeSubDomains; preload",
      });
    }
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
if (process.env.NODE_ENV === "development") initOpenNextCloudflareForDev();
