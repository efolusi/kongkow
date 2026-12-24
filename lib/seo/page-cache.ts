/**
 * How long a cache between the visitor and the Worker may keep an answer. OpenNext answers a prerendered page or
 * route (llms.txt, the og cards) with `s-maxage=31536000, stale-while-revalidate=...`: a shared cache may then keep
 * the old answer for a year after a deploy. Every answer of this site is small and the Worker serves it from its
 * own assets, so keeping it gains nothing: every cache asks again, and a deploy is seen at once. The same rule as
 * the other Efolusi product sites (zoyya lib/cache.ts).
 *
 * Files under /_next/static do not pass through the Worker: Cloudflare serves them from the assets, and
 * public/_headers gives them HASHED_CACHE_CONTROL, because their names carry a hash of their content. The other
 * files of public/ keep the assets default, which is this same rule.
 */
export const PAGE_CACHE_CONTROL = "public, max-age=0, must-revalidate"
export const HASHED_CACHE_CONTROL = "public, max-age=31536000, immutable"

/** Every answer of the Worker leaves with PAGE_CACHE_CONTROL, except one that must not be kept at all (no-store). */
export function withPageCache(response: Response): Response {
  if (/no-store/i.test(response.headers.get("cache-control") ?? "")) return response
  const headers = new Headers(response.headers)
  headers.set("Cache-Control", PAGE_CACHE_CONTROL)
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}
