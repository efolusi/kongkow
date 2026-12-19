/**
 * Real output of the command line, shown under each command on the page.
 *
 * Captured on 2026-12-19 from kongkow v0.2.0 (built from the tag, see ./cli.ts)
 * in a throwaway Linux container, as a user named `you`, with `-o text`. The
 * posts are made up and both destinations are folders, so no account or token
 * was used and nothing was sent anywhere. Each output is copied as printed;
 * only the run's own times and job ids are in it. To capture again, run the
 * same commands the same way and replace the text.
 *
 * test/cli-claims.test.ts checks that each command exists in the release and
 * that the fixed text in each output is the release's own.
 */

export type Run = { command: string; output: string }

export const RUNS = {
  publish: {
    command: "kongkow post publish launch --to blog,newsletter",
    output: `results:
  - action: published
    dest: blog
    detail: wrote file
    kind: file
    name: launch
    path: /home/you/site/posts/20261219T114828Z_launch.md
    target: /home/you/site/posts
  - action: published
    dest: newsletter
    detail: wrote file
    kind: file
    name: launch
    path: /home/you/newsletter/20261219T114828Z_launch.md
    target: /home/you/newsletter`,
  },
  destAdd: {
    command: "kongkow dest add newsletter --kind file --target ~/newsletter --slots 09:00,18:30",
    output: `action: created
kind: file
name: newsletter`,
  },
  status: {
    command: "kongkow post status",
    output: `job_8ac3789ead77  launch → newsletter  2026-12-19 18:30  pending
job_dc4a1b90fa95  promo → newsletter  2099-01-15 09:00  pending`,
  },
  doctor: {
    command: "kongkow doctor",
    output: `✓ state: /home/you/.kongkow
✓ store: /home/you/.kongkow/store.db
✓ vault: mode keyfile
✓ posts: 2 posts
✓ dests: 2 destinations
✓ collections: none yet
✓ bookmarks: none yet
✓ jobs: none stuck
✓ platform: linux/arm64
✓ failed jobs: none in the last 7 days
✓ token newsletter: directory writable

All good: kongkow is ready.`,
  },
  guide: {
    command: "kongkow guide install --dry-run",
    output: `Dry run: nothing was changed
created  /home/you/.claude/skills/kongkow/SKILL.md
created  /home/you/.agents/skills/kongkow/SKILL.md`,
  },
  version: {
    command: "kongkow version",
    output: "kongkow v0.2.0 (go1.27.5 linux/arm64)",
  },
} satisfies Record<string, Run>

export type RunId = keyof typeof RUNS

/**
 * Fixed text in each output that the release itself writes (not a name, path or
 * time from the run). The test finds each one in the release's source.
 */
export const OUTPUT_SOURCES: Record<RunId, Array<{ file: string; text: string }>> = {
  publish: [
    { file: "internal/dest/dest.go", text: 'Detail: "wrote file"' },
    { file: "internal/cli/post.go", text: '"action": "published"' },
  ],
  destAdd: [{ file: "internal/cli/dest.go", text: '"kind": kind, "action": "created"' }],
  status: [{ file: "internal/cli/post.go", text: "func jobLine(" }],
  doctor: [
    { file: "internal/cli/doctor.go", text: "All good: kongkow is ready." },
    { file: "internal/dest/dest.go", text: '"directory writable"' },
  ],
  guide: [{ file: "internal/out/out.go", text: '"Dry run: nothing was changed"' }],
  version: [{ file: "internal/cli/version.go", text: 'return "kongkow " + v.Version + " ("' }],
}
