import { agentResponse, markdownPath } from "@efolusi/meridian/agent"
import { PAGE_PATHS } from "./language-pages"

/**
 * A page answer as an AI agent may ask for it (Meridian's agent readiness standard): Markdown when `Accept` ranks
 * text/markdown above text/html, the page otherwise. Both say `Vary: Accept`, and the page names its Markdown copy,
 * llms.txt and the skills index in a `Link` header. `answer` is the site itself (OpenNext in worker.ts). Any other
 * address, a not-found page included, has no Markdown copy to name and passes through untouched.
 */
export async function withAgentAnswer(request: Request, answer: (request: Request) => Promise<Response>): Promise<Response> {
  const url = new URL(request.url)
  if (!PAGE_PATHS.includes(url.pathname) || (request.method !== "GET" && request.method !== "HEAD")) return answer(request)
  return agentResponse(request, {
    html: () => answer(request),
    // A request of its own: the reader's If-None-Match belongs to the HTML and would turn the copy into a 304.
    markdown: () => answer(new Request(new URL(markdownPath(url.pathname), url), { method: request.method })),
    skills: true,
  })
}
