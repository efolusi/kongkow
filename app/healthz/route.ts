/**
 * GET /healthz: the health route of the site, read after a deploy. The site has no database, so "healthy" means
 * the Worker answers and says which release it is: `release` is the commit the build ran on (GITHUB_SHA, inlined at
 * build time by next.config.mjs), or "dev" for a build outside CI. Never cached: a stale answer would hide a deploy
 * that did not land. The same route as the other Efolusi product sites.
 */
export const dynamic = "force-dynamic"

export function GET() {
  return Response.json(
    { ok: true, release: process.env.RELEASE_SHA || "dev" },
    { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
  )
}
