import { createHash } from "node:crypto"
import { expect, test } from "@playwright/test"

// The agent readiness checks the built site passes, as HTTP requests (the curl lines of the shared standard).
// The build runs without NEXT_PUBLIC_SITE_URL, so robots.txt and the sitemap answer as on the production host.
// Requests only, no page, so one colour scheme is enough.
const ORIGIN = "https://kongkow.efolusi.com"
test.skip(({ colorScheme }) => colorScheme === "dark", "HTTP only")

test("robots.txt is plain text that allows all and names the sitemap", async ({ request }) => {
  const res = await request.get("/robots.txt")
  expect(res.status()).toBe(200)
  expect(res.headers()["content-type"]).toMatch(/^text\/plain/)
  const body = await res.text()
  expect(body).toMatch(/^User-Agent: \*$/im)
  expect(body).toMatch(/^Allow: \/$/m)
  expect(body).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`)
})

test("every sitemap URL is on the site and answers 200", async ({ request }) => {
  const res = await request.get("/sitemap.xml")
  expect(res.status()).toBe(200)
  const body = await res.text()
  expect(body).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')
  const locs = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  expect(locs.length).toBeGreaterThan(0)
  for (const loc of locs) {
    const url = new URL(loc)
    expect(url.origin).toBe(ORIGIN)
    expect((await request.get(url.pathname, { maxRedirects: 0 })).status(), loc).toBe(200)
  }
})

// llms.txt's first line is the product name alone; llms-full.txt may say more after it
for (const [path, first] of [["/llms.txt", /^# Kongkow$/], ["/llms-full.txt", /^# Kongkow\b/]] as const) {
  test(`${path} is plain text that starts with # Kongkow`, async ({ request }) => {
    const res = await request.get(path)
    expect(res.status()).toBe(200)
    expect(res.headers()["content-type"]).toMatch(/^text\/plain/)
    expect((await res.text()).split("\n")[0]).toMatch(first)
  })
}

test("the home page carries a SoftwareApplication with its fields", async ({ request }) => {
  const html = await (await request.get("/en")).text()
  const graphs = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(
    (m) => (JSON.parse(m[1])["@graph"] ?? []) as Array<Record<string, unknown>>,
  )
  const app = graphs.find((n) => n["@type"] === "SoftwareApplication")
  expect(app).toBeTruthy()
  for (const key of ["name", "applicationCategory", "operatingSystem", "offers", "url", "softwareVersion"]) {
    expect(app?.[key], key).toBeTruthy()
  }
  expect(app?.softwareVersion).toMatch(/^\d+\.\d+\.\d+$/)
})

test("the agent skills index is JSON whose digest matches the served skill", async ({ request }) => {
  const res = await request.get("/.well-known/agent-skills/index.json")
  expect(res.status()).toBe(200)
  expect(res.headers()["content-type"]).toMatch(/^application\/json/)
  const { skills } = (await res.json()) as { skills: Array<{ url: string; digest: string }> }
  expect(skills).toHaveLength(1)
  const skill = await request.get(skills[0].url)
  expect(skill.status()).toBe(200)
  expect(skill.headers()["content-type"]).toMatch(/^text\/(markdown|plain)/)
  expect(skills[0].digest).toBe(`sha256:${createHash("sha256").update(await skill.body()).digest("hex")}`)
})
