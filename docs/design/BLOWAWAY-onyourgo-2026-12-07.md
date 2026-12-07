# Blowaway: the On Your Go first screen, 2026-12-07

Scope: `site/index.html` only. `/google`, `/press`, `404`, functions, the
two key logic, the amber reservation and the hackathon record are untouched.

## The job

A first time visitor (a judge, a recruiter, a curious operator, often on a
phone) lands with no login. The one job of the first screen: in five seconds,
know what this is and press RUN. The portfolio triage read the old screen as
"empty dark panels and tiny text".

## The best three at this job

- **Stripe's interactive docs and checkout demo:** the demo explains itself in
  one line above one button, and the button is the biggest thing. Steal: the
  empty state IS the explanation. Do not steal: their light, document style.
- **Linear's product tour:** a numbered sequence on one hairline track reads
  as a flow without arrows. Steal: the step track. Do not steal: motion on
  every element.
- **Vercel's deploy screen:** the log is the hero once something runs, and the
  status chips are quiet. Steal: hand the stage back to the log the moment the
  run starts. Do not steal: the log as the first thing a visitor sees.

## Friction audit (before, measured at 390 x 844)

1. The console, the largest panel, opened empty except four italic lines.
2. The only action was a small header button (100 x 27 at 768).
3. Text under 12px everywhere on a phone: chips 8.6px, panel labels 9.4px,
   role labels 9.6px, telemetry 8.2px, key labels 8.4px at 1440.
4. Tap targets under 44px: mark link 111 x 25, keys 35 x 35, SEND BACK 202 x 28.
5. On a phone the crew roster and target came before the console, so the
   explanation and the button sat below the fold.
6. On a phone the gate could finish far below a long log.

All six are fixed (numbers below).

## Feature contract (every item walked on the after build)

| Feature | Where | After |
|---|---|---|
| RUN MISSION header button `#runBtn` | header | kept; quiet outline until the first run, primary after |
| Console log, typed entries, mode tags | `#console` | kept; tags now 12px floor |
| Initial standby copy | console | merged into the briefing (headline, five steps) |
| Crew roster with live telemetry | crew panel | kept; phone packs name and role on one row |
| Mission target | target panel | kept |
| Approval gate, KEY 1 arms, KEY 2 releases, SEND BACK | `#gate` | kept, same code; keys 48px, SEND BACK 44px |
| Amber only at the hold, the slam, the field freeze | CSS and canvas | kept, untouched; the briefing uses no amber |
| Mode and search chips, footer mode note | header, footer | kept |
| Why this matters | why panel | kept; a disclosure, open at 601px and up, closed on a phone |
| `?pace=video` and `?pace=fast` | script | kept |
| Eslabon signature footer | footer | kept, untouched |
| /press, /google, 404 | other files | untouched, re-checked 200, 200, 404 |

## Identity contract

Kept: the dark ground, indigo and teal, amber reserved for the hold, Space
Grotesk display with Montserrat body, the ON YOUR GO mark, frosted panels, the
field, the slam, the two key ignition.

## Upgrade contract (what is new)

- **The briefing.** The console opens on one fitted two row headline, FOUR AI
  AGENTS DRAFT THE FIX. / NOTHING SHIPS UNTIL YOU SAY GO., a five step track
  (SCOUT, AUDIT, MEDIC, SHIP, YOU), and one RUN THE MISSION button 56px tall.
  It leaves when a run starts and focus moves to the log.
- **Measured headline fit.** Both rows share one size, computed from the real
  row widths after fonts load, refit on resize (37px at 1440, 40px at 768,
  18px at 390).
- **Phone order.** The console comes first and the gate second. When SHIP holds
  on a stacked layout the gate scrolls into view.

## Measured gates (playwright-core, headless shell, local `wrangler pages dev`, replay mode)

| | 390 x 844 | 768 x 1024 | 1440 x 900 |
|---|---|---|---|
| Screens at rest, before | 1.486 | 1.051 | 1.000 |
| Screens at rest, after | 1.546 | 1.357 | 1.000 |
| Sideways overflow | 0 | 0 | 0 |
| Text under 12px, before at rest | 10+ elements | 10+ | 10 |
| Text under 12px, after at rest and gated | 0 | 0 | 0 |
| Tap targets under 44px, after | 0 | 0 | 0 |
| Dash characters in visible text | 0 | 0 | 0 |
| JS errors | 0 | 0 | 0 |

The flow at every width: KEY 2 disabled until KEY 1 turns, release logs
"Human approval given", a second run then SEND BACK reads "sent back". At 390
the gate lands at 268 to 564 of an 844 viewport after the hold.

Tab order at rest: mark, RUN MISSION, RUN THE MISSION, Why this matters, the
signature. The repo's tests: 8 of 8 pass.

The page has no light theme. It now declares `color-scheme: dark`. Renders under
a light preference are identical.

winston scan: 0 sideways, 0 wrap, 0 dash, 0 widow. Two kinds of finding are
older than this pass: the `min-height:100svh` body below 900, and the padding
ratio on the footer.

## Fresh eyes, round 1

Verdict: the headline and button explain it and say what to press. Fixed: the
key row was crammed against SEND BACK on a phone. Out of scope and left as they
were: the raw diff styling in the run log, the dimmed Why panel during the
hold, and chip styling.

## Not verified

A real phone, enlarged system text, browser zoom, a live (non replay) run, a
second fresh eyes round. The demo film shows the old opening frame.

## Round 2, the leftovers (same day)

What round 1 left, and what happened to each:

- **Raw diff in the run log: fixed.** Once MEDIC's text has typed in, the
  diff is set as real rows in a code block: file headers quiet, the hunk mark
  indigo, added lines teal, removed lines struck through in stone (this palette
  has no red, and amber belongs to the gate). Prose around it stays prose, a
  block opens only on a `---`, `+++` or `@@` line so a bulleted list is never
  read as a removed line, and the text is unchanged, so copying gives the
  exact diff. Long lines scroll inside the block.
- **Dimmed Why panel during the hold: fixed.** It stepped back at .55 opacity,
  which put its text at 2.64:1. It now steps back by its frame and heading
  only: 5.76:1.
- **Chip styling: fixed.** One 28px pill, the display face, a status dot
  (teal live, stone replay or sample, indigo soft standing by; never amber).
- **winston's older findings: fixed.** The `min-height:100svh` floor below
  900 is gone (every stacked width is taller than its screen). The footer is a
  status bar with a third of its line in air, and the folded Why row on a phone
  is the 44px summary itself. winston scan: clean at every width.
- **Found and fixed on the way:** a long diff line widened every grid track on
  a phone (334px sideways). `.col, .panel, #console` carry `min-width:0` now.

Measured after the run, at the gate (replay, `?pace=fast`), against the live
build measured the same way:

| | live before | after |
|---|---|---|
| Sideways at 390, 768, 1440, 200% zoom, 400% zoom | 0 | 0 |
| Sideways at 390 with 22px text | 74px | 0 |
| Screens at 390 | 4.05 | 3.40 |
| Why panel text contrast while held | 2.64:1 | 5.76:1 |
| Text under 12px, JS errors | 0, 0 | 0, 0 |

Repo tests 8 of 8.

**Fresh eyes, round 2.** The reviewer could tell what this is and what to do
next, and said the code block reads as a real change. Fixed: on a phone the
long code lines ran off the edge with no cue, so below 900 they now wrap and
hang past the +/- column. Kept on purpose: the gate's place under the log on a
phone (it scrolls into view when SHIP holds, which a full page capture cannot
show), the folded Why panel on a phone, and the Eslabon signature footer.

**Live run: verified after deploy (dc6107f1).** Production answers in live
mode (the console tags read MEDIC live), so the key is already armed and the
replay only serves local runs. A real model diff (`--- a/order.html`, `+++`,
`@@`, one removed and one added line) was set as code rows at 390 and 1440,
0 sideways and 0 errors at every size above.

**Still not done, and why:** the demo film is the
judged hackathon entry on YouTube, so it keeps the opening frame it was judged
with. A real phone was not used; 200% and 400% zoom were emulated as 720 and
360 CSS pixel viewports, and enlarged text as a 22px body.
