import type { ReactNode } from "react"
import { CircleCheck, FileText, Laptop, LockKeyhole, ShieldCheck } from "lucide-react"
import { DestinationIcon } from "@/components/features/landing/destination-icon"
import type { Copy, DestinationKind } from "@/lib/landing/copy"

/**
 * The flow figure: how one post goes out, drawn from the v1.0.0 command line.
 *
 * - The post lives in the local store, on your computer (README, "One place").
 * - `post publish --dry-run` checks every channel before anything is sent
 *   (internal/cli/post.go, checkTargets: text length, images, alt text, credential).
 * - Tokens come from the vault in ~/.kongkow, on the same computer (README).
 * - Telegram, Mastodon and Bluesky are on the network; the folder channel writes
 *   a file on this computer, so it is drawn inside the frame.
 * - Each send gives back its proof (README, "Run the scheduler"): the live link,
 *   the message number for a private Telegram chat, or the file path.
 *
 * Two drawings of the same flow: a wide one, and a tall one for phones, so the
 * words stay readable. CSS shows one of them. Both are hidden from screen
 * readers; the wrapper carries the name, in the page's language.
 *
 * Every word in it comes from the copy (lib/landing/copy.ts, `flow`), so the
 * flag and the folder it names are checked with the rest of the page
 * (test/cli-commands.test.ts).
 *
 * Motion: the sent lines draw once, then the proof comes back. Only under
 * `prefers-reduced-motion: no-preference` (landing.css); otherwise it is still.
 */

type Labels = Copy["flow"]
type Dest = { kind: DestinationKind; name: string }

/** An arrowhead at (x, y), pointing right, left, up or down. */
function head(x: number, y: number, to: "r" | "l" | "u" | "d"): string {
  if (to === "r") return `M${x - 7} ${y - 5}L${x} ${y}L${x - 7} ${y + 5}`
  if (to === "l") return `M${x + 7} ${y - 5}L${x} ${y}L${x + 7} ${y + 5}`
  if (to === "u") return `M${x - 5} ${y + 7}L${x} ${y}L${x + 5} ${y + 7}`
  return `M${x - 5} ${y - 7}L${x} ${y}L${x + 5} ${y - 7}`
}

/** A sent line: drawn first, its arrowhead after. */
function Sent({ d, tip, delay }: { d: string; tip: string; delay: number }) {
  return (
    <g style={{ ["--kl-flow-delay" as string]: `${delay}ms` }}>
      <path className="kl-flow__sent" d={d} pathLength={1} />
      <path className="kl-flow__tip" d={tip} />
    </g>
  )
}

/** A proof line coming back, dashed. */
function Proof({ d, tip, delay }: { d: string; tip: string; delay: number }) {
  return (
    <g className="kl-flow__back" style={{ ["--kl-flow-delay" as string]: `${delay}ms` }}>
      <path className="kl-flow__proof" d={d} />
      <path className="kl-flow__proof kl-flow__proof--tip" d={tip} />
    </g>
  )
}

function Box({ x, y, w, h, strong = false, children }: { x: number; y: number; w: number; h: number; strong?: boolean; children?: ReactNode }) {
  return (
    <g>
      <rect className={strong ? "kl-flow__box kl-flow__box--check" : "kl-flow__box"} x={x} y={y} width={w} height={h} rx={14} />
      {children}
    </g>
  )
}

function proofOf(kind: DestinationKind, t: Labels): string {
  if (kind === "folder") return t.path
  if (kind === "telegram") return t.linkTelegram
  return t.link
}

function Wide({ t, dests }: { t: Labels; dests: readonly Dest[] }) {
  const net = dests.filter((d) => d.kind !== "folder")
  const folder = dests.find((d) => d.kind === "folder")
  const rows = [76, 156, 236]
  return (
    <svg className="kl-flow__svg kl-flow__svg--wide" viewBox="0 0 1000 380" aria-hidden focusable="false">
      <rect className="kl-flow__frame" x={8} y={24} width={600} height={340} rx={24} />
      <Laptop x={32} y={42} width={20} height={20} className="kl-flow__icon kl-flow__icon--muted" aria-hidden />
      <text className="kl-flow__t kl-flow__t--frame" x={60} y={58}>{t.computer}</text>

      <Box x={36} y={96} w={152} h={96}>
        <FileText x={52} y={110} width={18} height={18} className="kl-flow__icon" aria-hidden />
        <text className="kl-flow__t kl-flow__t--label" x={78} y={124}>{t.post}</text>
        <text className="kl-flow__t kl-flow__t--title" x={52} y={154}>Hi</text>
        <text className="kl-flow__t kl-flow__t--note" x={52} y={176}>Hello from kongkow</text>
      </Box>
      <Sent d="M188 144H228" tip={head(234, 144, "r")} delay={0} />

      <Box x={236} y={96} w={184} h={96} strong>
        <ShieldCheck x={252} y={110} width={20} height={20} className="kl-flow__icon kl-flow__icon--brand" aria-hidden />
        <text className="kl-flow__t kl-flow__t--title" x={280} y={126}>{t.check}</text>
        <text className="kl-flow__t kl-flow__t--mono" x={252} y={156}>{t.checkFlag}</text>
        <text className="kl-flow__t kl-flow__t--note" x={252} y={178}>{t.checkNote}</text>
      </Box>

      <Box x={236} y={236} w={184} h={92}>
        <LockKeyhole x={252} y={250} width={20} height={20} className="kl-flow__icon" aria-hidden />
        <text className="kl-flow__t kl-flow__t--title" x={280} y={266}>{t.vault}</text>
        <text className="kl-flow__t kl-flow__t--mono" x={252} y={294}>{t.vaultPath}</text>
        <text className="kl-flow__t kl-flow__t--note" x={252} y={314}>{t.vaultNote}</text>
      </Box>
      <path className="kl-flow__key" d="M328 236V200" />
      <path className="kl-flow__key kl-flow__key--tip" d={head(328, 196, "u")} />

      {net.map((d, i) => {
        const c = rows[i] as number
        return (
          <g key={d.kind}>
            <Sent d={`M420 144H452V${c - 7}H640`} tip={head(646, c - 7, "r")} delay={300 + i * 120} />
            <Box x={652} y={c - 26} w={168} h={52}>
              <DestinationIcon kind={d.kind} x={668} y={c - 10} width={20} height={20} className="kl-flow__icon" />
              <text className="kl-flow__t kl-flow__t--name" x={698} y={c + 5}>{d.name}</text>
            </Box>
            <Proof d={`M652 ${c + 7}H476`} tip={head(470, c + 7, "l")} delay={1100 + i * 120} />
            <g className="kl-flow__back" style={{ ["--kl-flow-delay" as string]: `${1100 + i * 120}ms` }}>
              <CircleCheck x={836} y={c - 8} width={16} height={16} className="kl-flow__icon kl-flow__icon--ok" aria-hidden />
              <text className="kl-flow__t kl-flow__t--proof" x={858} y={c + 4}>{proofOf(d.kind, t)}</text>
            </g>
          </g>
        )
      })}

      {folder ? (
        <g>
          <Sent d="M420 144H452V282H478" tip={head(484, 282, "r")} delay={660} />
          <Box x={486} y={262} w={106} h={56}>
            <DestinationIcon kind="folder" x={498} y={280} width={20} height={20} className="kl-flow__icon" />
            <text className="kl-flow__t kl-flow__t--name" x={526} y={295}>{folder.name}</text>
          </Box>
          <Proof d="M486 300H466" tip={head(460, 300, "l")} delay={1460} />
          <g className="kl-flow__back" style={{ ["--kl-flow-delay" as string]: "1460ms" }}>
            <CircleCheck x={486} y={332} width={16} height={16} className="kl-flow__icon kl-flow__icon--ok" aria-hidden />
            <text className="kl-flow__t kl-flow__t--proof" x={508} y={344}>{proofOf("folder", t)}</text>
          </g>
        </g>
      ) : null}

      <path className="kl-flow__sent kl-flow__sent--still" d="M652 316H684" />
      <text className="kl-flow__t kl-flow__t--note" x={694} y={320}>{t.sent}</text>
      <path className="kl-flow__proof" d="M652 344H684" />
      <text className="kl-flow__t kl-flow__t--note" x={694} y={348}>{t.proof}</text>
    </svg>
  )
}

function Tall({ t, dests }: { t: Labels; dests: readonly Dest[] }) {
  const net = dests.filter((d) => d.kind !== "folder")
  const folder = dests.find((d) => d.kind === "folder")
  const rows = [496, 576, 656]
  const card = (d: Dest, c: number, delay: number) => (
    <g key={d.kind}>
      <Sent d={`M44 218H20V${c - 7}H36`} tip={head(42, c - 7, "r")} delay={delay} />
      <Box x={44} y={c - 32} w={296} h={64}>
        <DestinationIcon kind={d.kind} x={60} y={c - 22} width={20} height={20} className="kl-flow__icon" />
        <text className="kl-flow__t kl-flow__t--name" x={90} y={c - 7}>{d.name}</text>
        <g className="kl-flow__back" style={{ ["--kl-flow-delay" as string]: `${delay + 800}ms` }}>
          <CircleCheck x={90} y={c + 5} width={14} height={14} className="kl-flow__icon kl-flow__icon--ok" aria-hidden />
          <text className="kl-flow__t kl-flow__t--proof" x={110} y={c + 16}>{proofOf(d.kind, t)}</text>
        </g>
      </Box>
      <Proof d={`M44 ${c + 9}H32`} tip={head(26, c + 9, "l")} delay={delay + 800} />
    </g>
  )
  return (
    <svg className="kl-flow__svg kl-flow__svg--tall" viewBox="0 0 360 740" aria-hidden focusable="false">
      <rect className="kl-flow__frame" x={8} y={24} width={344} height={420} rx={24} />
      <Laptop x={32} y={42} width={20} height={20} className="kl-flow__icon kl-flow__icon--muted" aria-hidden />
      <text className="kl-flow__t kl-flow__t--frame" x={60} y={58}>{t.computer}</text>

      <Box x={44} y={76} w={296} h={76}>
        <FileText x={60} y={90} width={18} height={18} className="kl-flow__icon" aria-hidden />
        <text className="kl-flow__t kl-flow__t--label" x={86} y={104}>{t.post}</text>
        <text className="kl-flow__t kl-flow__t--title" x={60} y={130}>Hi</text>
        <text className="kl-flow__t kl-flow__t--note" x={88} y={130}>Hello from kongkow</text>
      </Box>
      <Sent d="M192 152V172" tip={head(192, 178, "d")} delay={0} />

      <Box x={44} y={180} w={296} h={76} strong>
        <ShieldCheck x={60} y={192} width={20} height={20} className="kl-flow__icon kl-flow__icon--brand" aria-hidden />
        <text className="kl-flow__t kl-flow__t--title" x={88} y={208}>{t.check}</text>
        <text className="kl-flow__t kl-flow__t--mono" x={324} y={208} textAnchor="end">{t.checkFlag}</text>
        <text className="kl-flow__t kl-flow__t--note" x={60} y={238}>{t.checkNote}</text>
      </Box>

      <Box x={44} y={280} w={296} h={64}>
        <LockKeyhole x={60} y={292} width={20} height={20} className="kl-flow__icon" aria-hidden />
        <text className="kl-flow__t kl-flow__t--title" x={88} y={308}>{t.vault}</text>
        <text className="kl-flow__t kl-flow__t--mono" x={324} y={308} textAnchor="end">{t.vaultPath}</text>
        <text className="kl-flow__t kl-flow__t--note" x={60} y={332}>{t.vaultNote}</text>
      </Box>
      <path className="kl-flow__key" d="M300 280V264" />
      <path className="kl-flow__key kl-flow__key--tip" d={head(300, 260, "u")} />

      {folder ? card(folder, 392, 300) : null}
      {net.map((d, i) => card(d, rows[i] as number, 420 + i * 120))}

      <path className="kl-flow__sent kl-flow__sent--still" d="M44 716H76" />
      <text className="kl-flow__t kl-flow__t--note" x={86} y={720}>{t.sent}</text>
      <path className="kl-flow__proof" d="M188 716H220" />
      <text className="kl-flow__t kl-flow__t--note" x={230} y={720}>{t.proof}</text>
    </svg>
  )
}

export function PublishFlow({ labels, destinations }: { labels: Labels; destinations: readonly Dest[] }) {
  return (
    <figure className="kl-flow">
      <div className="kl-flow__art" role="img" aria-label={labels.label}>
        <Wide t={labels} dests={destinations} />
        <Tall t={labels} dests={destinations} />
      </div>
      <figcaption className="kl-flow__cap">{labels.caption}</figcaption>
    </figure>
  )
}
