// The time in the commands on the pages (`--at`). It is the day after the build, at 09:00 in UTC+7, so the page
// never shows a day that has passed (a fixed date ages). The file name stamp is the same moment in UTC, the form
// kongkow v1.0.0 gives the files it writes. KONGKOW_COMMAND_NOW sets the build moment for a test.
const now = new Date(process.env.KONGKOW_COMMAND_NOW ?? Date.now())
const wib = new Date(now.getTime() + 7 * 3600e3)
const day = new Date(Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth(), wib.getUTCDate() + 1))
const ymd = day.toISOString().slice(0, 10)
export const AT = `${ymd} 09:00`
export const STAMP = `${ymd.replace(/-/g, '')}T020000Z`
