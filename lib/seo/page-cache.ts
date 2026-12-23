/**
 * How long a cache between the visitor and the Worker may keep a page. OpenNext answers a prerendered page with
 * `s-maxage=31536000, stale-while-revalidate=...`: a shared cache may then keep the old page for a year after a
 * deploy. A page of this site is small and the Worker answers it from its own assets, so keeping it gains nothing:
 * every cache asks again, and a deploy is seen at once. Files under /_next/static do not pass through the Worker;
 * their names change with their content. The same rule as the other Efolusi product sites (zoyya lib/cache.ts).
 */
export const PAGE_CACHE_CONTROL = "public, max-age=0, must-revalidate"

/** A page (HTML, or the RSC payload a link may prefetch) answered with PAGE_CACHE_CONTROL; anything else as it is. */
export function withPageCache(response: Response): Response {
  const type = response.headers.get("content-type") ?? ""
  if (!type.startsWith("text/html") && !type.startsWith("text/x-component")) return response
  const headers = new Headers(response.headers)
  headers.set("Cache-Control", PAGE_CACHE_CONTROL)
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}
