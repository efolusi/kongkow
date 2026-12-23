import { llmsFullTxt } from "@/lib/site/llms"

// Built once at deploy time and served as a static file.
export const dynamic = "force-static"

export const GET = () => new Response(llmsFullTxt(), { headers: { "content-type": "text/plain; charset=utf-8" } })
