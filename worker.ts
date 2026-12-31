/**
 * The Worker: OpenNext's, with two changes on the way out. A page is answered as Markdown to an agent that asks
 * for it and names its Markdown copy (lib/seo/agent-answer.ts), and every answer leaves with the cache rule of
 * lib/seo/page-cache.ts, so no cache keeps an old answer. wrangler.jsonc names this file as `main`; OpenNext
 * builds .open-next/worker.js before wrangler bundles this one.
 */
// @ts-ignore -- .open-next/worker.js is written by `opennextjs-cloudflare build` and has no types.
import handler from "./.open-next/worker.js"
import { withAgentAnswer } from "./lib/seo/agent-answer"
import { withPageCache } from "./lib/seo/page-cache"

/** The bindings of wrangler.jsonc: only the static assets. */
type Env = { ASSETS: { fetch(request: Request): Promise<Response> } }
/** The part of the Workers execution context OpenNext uses. */
type Context = { waitUntil(promise: Promise<unknown>): void; passThroughOnException(): void }

// OpenNext's worker.js also exports Durable Object classes for bindings this site does not declare; export them
// again here if wrangler.jsonc ever does.
export default {
  async fetch(request: Request, env: Env, ctx: Context): Promise<Response> {
    return withPageCache(await withAgentAnswer(request, (asked) => handler.fetch(asked, env, ctx)))
  },
}
