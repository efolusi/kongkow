/**
 * The command line release this page describes, and where in its source each
 * "works today" sentence of the page is true.
 *
 * test/cli-claims.test.ts reads every proof below from the command line's own
 * repository at CLI_COMMIT (set KONGKOW_CLI_DIR to a checkout of
 * https://github.com/sgnd/kongkow). A sentence about where the product is going
 * has no proof on purpose: it is a goal, and the page labels it as one.
 */

export const CLI_RELEASE = "v0.2.0"
/** The commit tag v0.2.0 points at. */
export const CLI_COMMIT = "96221908e8a21f6c8d79ffd74a53b356a67b086e"

export type Proof = { file: string; text: string }

export const PROOFS = {
  destinations: { file: "internal/store/store.go", text: "var DestKinds = []string{DestTelegram, DestMastodon, DestBluesky, DestFile}" },
  manyAtOnce: { file: "internal/cli/post.go", text: "// Every destination is checked before anything is sent" },
  dryRun: { file: "internal/cli/post.go", text: '"action": "would_publish"' },
  images: { file: "internal/dest/media.go", text: "maxImages         = 4" },
  altText: { file: "internal/cli/post.go", text: 'c.Flags().StringArrayVar(&alt, "alt", nil, "alt text for the images, once per image in --media order")' },
  scheduleAt: { file: "internal/cli/post.go", text: 'c.Flags().StringVar(&at, "at", "", "when to publish (RFC3339 or 2006-01-02 15:04)")' },
  slots: { file: "internal/cli/dest.go", text: 'c.Flags().StringVar(&slots, "slots", "", slotsHelp)' },
  runner: { file: "internal/cli/post.go", text: 'c.Flags().DurationVar(&every, "every", 0, "with --run: keep running, checking this often (like 1m); stop with Ctrl-C")' },
  selfHost: { file: "docs/self-host.md", text: "systemd" },
  liveLink: { file: "internal/dest/telegram.go", text: 'r.URL = fmt.Sprintf("https://t.me/%s/%d", sent.Chat.Username, sent.MessageID)' },
  filePath: { file: "internal/dest/dest.go", text: 'Detail: "wrote file"' },
  tokenCheck: { file: "internal/cli/doctor.go", text: "// tokenChecks tests the token of every destination that has a pending job" },
  failNotice: { file: "internal/cli/doctor.go", text: '"NOTICE: job %s (%s to %s) failed: %s.' },
  auditLog: { file: "internal/cli/audit.go", text: 'Use:   "audit",' },
  agents: { file: "internal/cli/guide_install.go", text: 'Short: "Teach Claude Code, Codex, Cursor and Gemini CLI to use kongkow",' },
  reveal: { file: "internal/cli/secret.go", text: '"showing a secret needs --reveal"' },
  protectedDest: { file: "internal/cli/dest.go", text: 'c.Flags().BoolVar(&protected, "protected", false, "changes and publishes need --yes")' },
  json: { file: "internal/cli/root.go", text: "json|text" },
  license: { file: "LICENSE", text: "GNU AFFERO GENERAL PUBLIC LICENSE" },
  commercial: { file: "COMMERCIAL-LICENSE.md", text: "commercial" },
  noTelemetry: { file: "README.md", text: "No telemetry." },
} satisfies Record<string, Proof>

export type ProofId = keyof typeof PROOFS
