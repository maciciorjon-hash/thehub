# The visual system

The standard every app is edited against. It is **not** a stylesheet anyone imports — there is no
build step and no module system here, so each app carries its own copy. What this document does is
stop the twentieth app from inventing its own eighteenth grey.

Read this before touching an app's CSS. If something you need is missing, add it *here first*, then
in the app.

---

## Tokens

**On screen the Default theme replaces the colours below with Petróleo**, one teal family set once in `tools/themekit/theme.css`:
accent `#0b6e75` (dark `#4fb4ba`), signal `--dc50` `#0e9384` (dark `#6fe3c4`), greys leaning teal, logo tile `#0c3b41` with a
`#6fe3c4` dot (`shell/hub-shell.html`). The apps' own values stay as the fallback.

Every app declares the same names. Two scales, no loose values.

```css
:root{
  /* type — nine steps, and nothing between them */
  --fs-1:10px; --fs-2:11px; --fs-3:12px; --fs-4:13px; --fs-5:15px;
  --fs-6:17px; --fs-7:20px; --fs-8:26px; --fs-9:38px;
  /* radius — one scale, five steps */
  --r-1:4px; --r-2:6px; --r-3:9px; --r-4:13px; --r-full:999px;

  /* light is the default; dark is the override */
  --bg:#f4f5f8; --surface:#ffffff; --surface2:#f0f1f5; --surface3:#e4e6ee;
  --border:rgba(0,0,0,0.07); --border2:rgba(0,0,0,0.13);
  --text:#1a1d2e; --text2:#4f5470; --text3:#5f647e;     /* text3 is 4.5:1 or better on surface, bg, surface2 (2026-10 audit; it was 3.85) */

  --accent:#4b76b5;                      /* ONE blue, every app, everything interactive; white on it is 4.6:1 (it was #5e87c5, 3.65:1, until 2026-10-25) */
  --on-accent:#ffffff;                   /* ink on any solid fill (accent, good, warn, danger): white here, near-black in dark */
  --accent-dim:rgba(75,118,181,0.12); --accent-soft:rgba(75,118,181,0.22);
  --brand:<the app's own colour>;        /* its logo box and its card tint — nothing else */

  --good:#238150; --warn:#a8650f; --danger:#c04040;
  --accent-ink:#36609f; --good-ink:#176c42; --warn-ink:#8a4f08;   /* accent, good, warn AS TEXT (4.5:1 on white and on their 16% tints); fills keep the plain tokens */
  --paper:#fbfaf6;                       /* Labbook only: a Notebook page. Warm, not --surface */

  --sans:'IBM Plex Sans',system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
  --mono:'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;

  --shadow-xs:0 1px 4px rgba(0,0,0,.04);  --shadow-sm:0 2px 8px rgba(0,0,0,.06);
  --shadow-md:0 6px 24px rgba(0,0,0,.09); --shadow-lg:0 16px 48px rgba(0,0,0,.14);
  --ease:cubic-bezier(.2,.8,.3,1);       /* everything the pointer touches */
  --ease-out:cubic-bezier(.16,1,.3,1);   /* something arriving: a panel, a screen */
  --dur-1:120ms;                         /* a control answering the pointer */
  --dur-2:200ms;                         /* a panel, a popover, a dialog */
  --dur-3:300ms;                         /* a screen */
}
[data-theme="dark"]{
  --bg:#0d0f14; --surface:#13161e; --surface2:#1c2030; --surface3:#252a3a;
  --border:rgba(255,255,255,0.07); --border2:rgba(255,255,255,0.13);
  --text:#e8eaf2; --text2:#a8adc4; --text3:#9096ad;     /* text2 stays brighter than text3 */
  --accent-ink:#8aaee0; --good-ink:#6ddca8; --warn-ink:#f0b060;
  --accent:#8aaee0; --accent-dim:rgba(138,174,224,0.16); --accent-soft:rgba(138,174,224,0.26);
  --on-accent:#0d0f14;                   /* the dark theme's fills are light pastels: white on #8aaee0 was 2.3:1, this is 8.4:1 */
  --good:#6ddca8; --warn:#f0b060; --danger:#f08a84;
  --paper:#1a1917;
  --shadow-xs:0 1px 4px rgba(0,0,0,.30);  --shadow-sm:0 2px 8px rgba(0,0,0,.40);
  --shadow-md:0 6px 24px rgba(0,0,0,.50); --shadow-lg:0 16px 48px rgba(0,0,0,.55);
}
```

**Section colours are data, not tokens.** Labbook's Notebook paints each section in one of eight
muted colours (`NB_COLORS`, keyed `blue … slate`, the key is what the record stores). They reach
CSS as a single custom property, `--nb-c`, set inline on the row, the pages header and the page,
so one property paints the tab, the active tint (`color-mix` with `transparent`) and the rule
under the title. They are the one place a colour other than `--accent` is interactive, and they
are what tell two sections apart at a glance — the reason OneNote has them.

**Light is the default and dark is the override.** An app written dark-first (`:root` dark,
`[data-theme="light"]` light) still works, but it means the light palette — the one the Hub actually
opens in — is the special case, and every new rule gets written for the wrong theme first. Flip it.

**Rules, not suggestions**
The radii were cut by about a third in 2026-08-26 (6/10/14/20 → 4/6/9/13). Rounder corners read
as informal; this is a lab record, and the chrome should look like one. `--r-full` is unchanged —
a pill or a dot is a shape, not a softened rectangle.

There used to be **two** radius scales: this one and a legacy `--r1/--r2/--r3/--r4` at
10/12/16/24px, left alive in 16 files by the token migration. Two scales that can disagree is a
trap — a card and the card beside it could be rounded from different tables and nothing would
say so — so the legacy names were merged into this one by role (`--r2` → `--r-2`, `--r3` →
`--r-3`), 49 uses and 35 declarations, and deleted. **There is one radius scale. Do not add a
second.**

- No loose `px` for `font-size` or `border-radius` anywhere in a stylesheet. Two exceptions, both
  narrow: values inside JS strings, where rewriting them blind would be risky; and **text drawn
  inside an SVG** (a label on a plasmid ring, a tick on an axis), which is sized against the
  drawing's viewBox and is part of the picture, not of the interface.
- `--accent` owns everything interactive: focus rings, active tabs, links, primary buttons,
  selection. `--brand` appears in exactly two places: the 32px logo box and the app's card.
- **Ink on a solid fill is `var(--on-accent)`, never `#fff`.** A primary button, an active tab or pill, a danger button,
  a "done" mark: in the dark theme the accent is `#8aaee0` and the state colours are light pastels, so white on them was
  2.3:1 (1.7 on the green, 1.9 on the amber). One dark ink serves all four fills. `tools/check_css.py` fails on a literal
  white written beside one of those backgrounds (rules and inline styles built in JS), and `tools/audit_runtime.js` measures
  every text run laid on a fill as the app resolves it: 4.5:1, or 3:1 for large text. **Fixed 2026-10-25:** white on the light fills is now 4.6:1 on `--accent #4b76b5`, 4.8:1 on `--good #238150` and 4.6:1 on `--warn #a8650f` (they were 3.65 / 3.8 / 3.5, held at 3:1); the sweep holds light at 4.5:1 like dark.
- Semantic colour is `--good` / `--warn` / `--danger`, never a raw hex. The exception is a
  **print stylesheet** (`#print-root`, `@media print`): paper has one theme, so fixed values there
  are correct and theme tokens would be wrong.
- Every colour has a dark value. If you cannot say what a rule does in dark mode, it is not done.

**Motion** — three durations and two curves, the same in every app. The scale was declared in the
shell in 2026 and shared with nobody until 2026-08-31, which is how twenty apps ended up each
having its own idea of how fast a hover is, or none at all.

- **Everything the pointer can act on transitions.** A control that changes colour, border or
  shadow on hover, focus or press and does it instantly reads as unfinished — that, not slowness,
  is what "sloppy" turned out to mean. Use `--dur-1` and `--ease`.
- **The shared list is `background-color, color, border-color, box-shadow, opacity`.** Never
  `all`, and never `transform` in a blanket rule: transform is what drags, pans and canvas zooms
  are made of, and a transition on it makes them trail the pointer. Name it per element where the
  element really moves.
- **Nothing repeated in bulk gets one.** A plate well, a freezer slot and a table cell are
  restyled hundreds at a time; a 120 ms colour fade on each is slower *and* harder to read.
- **Something that appears arrives.** A dialog, popover or overlay that switches on one class can
  be animated in CSS alone — `@starting-style` for the from-state, `transition-behavior:
  allow-discrete` so `display` waits for the exit. A browser without either lands on exactly the
  un-animated behaviour, so it is safe to add. Always pair it with `pointer-events:none` on the
  closed state: a backgrounded tab does not advance a transition, and an overlay stuck mid-exit is
  full-screen, invisible and still clickable.
- **Every app carries the `prefers-reduced-motion` block** that clamps every duration to 1 ms.
  That is what makes motion something you may add without asking.
- **An icon moves while you point at it, once — never in a loop.** A motif is a 400–900 ms
  animation on the icon's own parts, under `@media (hover:hover)`, keyed on a root class
  (`svg.mo-<app>`) so it travels with the SVG wherever it is copied. A 24px glyph cycling
  forever beside the thing you are reading is decoration you cannot turn off.
- **Animate `transform` and `opacity`, nothing else, for anything that moves across the
  screen.** The browser can run those two off the main thread. `clip-path`, `stroke-dashoffset`,
  `background-color` and sizes are painted on the main thread, and they stutter exactly when
  something is loading, which is when they are most likely to run. A motif starts and ends at
  rest and plays to its end once started (`.ic-play`); it is never cut off by `:hover` ending.
- **Motion that crosses screens must start from where you clicked.** An app grows out of the card
  that opened it (a `clip-path` from the card's rect); anything opened from elsewhere fades. A
  grow with no origin is the generic kind, and that is what the Hub stopped being.

**Scrolling** is part of the same standard.

- Every inner scroll pane gets `overscroll-behavior`, and the **axis is named**: `-y` on a
  vertical pane, `-x` on a horizontal strip. A blanket `contain` on a horizontal-only scroller
  swallows the vertical wheel that was meant for the page underneath it.
- **No `{passive:false}` wheel or touch listener on `document`.** It tells the browser that every
  scroll gesture anywhere in the app might be cancelled by JS, so the whole app scrolls off the
  main thread to serve one grid. Bind it to the element that needs it, or add it on drag start and
  remove it on drag end.

**Bars, and the two ways they go wrong.** Both have now been fixed in six apps, which is what
makes them rules rather than incidents.

- **One height per bar.** A toolbar's controls take one height, set as `height` *and*
  `min-height` from a `--tb-h` token on the bar — 32px, 40px under `(hover:none)`. `min-height`
  alone is not enough: a label that wraps grows past it, so the control also needs
  `white-space:nowrap`. A dialog footer is a bar too.
- **`margin-left:auto` and a `flex:1` spacer are one-line idioms.** They read as "push right"
  only while the bar is one line; the moment it wraps, the pushed element keeps its margin (or
  the spacer grows on the new row) and lands on the right of the *second* line, leaving a hole
  under a left-aligned first row. Drop the auto margin, or hide the spacer, at the width where
  the bar wraps — and when the wrap depends on content rather than viewport width, make the row
  `nowrap` and let one element ellipsis instead.
- **A note about a field belongs with its label, not after its control.** A labelled field is
  `justify-content:space-between` — label at the top of the cell, control at the bottom — so a row
  lines up however long its labels are. Put a caption *after* the input ("from the steps above",
  "from the plate format") and it takes part in that: the control lifts off the line its
  neighbours sit on, by as much as 19px. Put it inside the label.
- **A checkbox whose label is a sentence needs its own row in a narrow panel.** `.ci-f.chk` asks
  for the width of two fields for exactly that reason; where the panel is narrower than the one it
  was sized for the sentence still wraps, the cell grows, and the box — correctly staying on the
  line the sentence starts on — ends up above everything beside it. Give it `grid-column:1/-1`
  there rather than letting it share a row it cannot fit in.
- **When the bar's width comes from a pane rather than the window, use a container query.**
  `@container` is the only thing that can see it. Labbook's step header is nine controls in a
  block whose width is whatever the editor pane leaves it — 617px on a 1440px screen with the
  panes open — so the collapse-to-`⋯` is keyed on `.blk`'s own inline size, not the viewport's.
  A browser without container queries keeps the viewport rule, so it is additive.

**Chrome yields before content does.** In a multi-pane layout the panes are chrome and the
editor is the product. Labbook's tree + page list + right dock are 740px of a 1024px window; the
content had 272px, less than any one of them. The dock becomes an overlay below
`LB_DOCK_FLOAT_MAX`, and the two left panes are *clamped at render time* — the stored widths are
never rewritten, so widening the window brings the panes back to exactly the size they were
dragged to.

---

## The audits

Five scripts, and each answers a question the others cannot.

| | what it can see |
|---|---|
| `tools/audit_app.py --xref` | dead CSS classes, unreachable functions, orphaned data tables |
| `tools/audit_align.js` | whether the controls on one row actually line up, and wrapped rows |
| `tools/audit_runtime.js` | what only a loaded page knows — see below |
| `tools/mobile_sweep.mjs` | Labbook on an emulated iPhone: 62 screens, both engines, with the three above — see *The phone* |
| `tools/snap_compare.mjs` | whether a CSS change changed any pixel, at any width, on any screen |

**`tools/audit_runtime.js`** loads an app in an iframe and reports: an inline handler naming a
function that no longer exists (nothing throws until somebody clicks, so neither a grep nor a
smoke test finds it); a duplicate element id (`el('x')` returns the first, so the second is
silently inert); text whose colour matches what is behind it, in either theme; and content
pushed outside a clipping box with no scroller between it and the edge.

Four of its rules exist because each was a false positive first, and they are why its findings
can be trusted:

- **Kill transitions before reading a computed style.** A `getComputedStyle` during a transition
  returns the tween, and in a tab that is not compositing the tween never finishes — so with
  `background-color` transitions on every surface, flipping the theme made *every* themed card
  look like it had no dark value. The first run reported 60 invisible-text findings; two were
  real.
- **A gradient has no single colour to compare against.** Walking past it to the page background
  reported white text on a blue card as invisible — every line of Cuppa's welcome card.
- **Judge an element on its own text, not its subtree's.** A wrapper whose first child is the
  newline before a `<div>` was being judged on all of its children's text against its own colour.
- **Clipping is a descendant's right edge past the content edge, not `scrollWidth`.** A padded
  flex column reports 24px of overflow it does not have; `text-overflow:ellipsis` *is* deliberate
  truncation; and content inside an intermediate scroller is reachable, so the container it
  overflows is not at fault.

---

## Paper, not dashboard (Labbook, 2026-09-22)

The notebook is a sheet of paper, not a wall of cards. In Labbook the editor pane is the
sheet (`--surface`), the columns beside it are the desk (`--bg`), and nothing inside the sheet
is boxed: a section is a sentence-case heading (`--fs-4`, 600, `--text2`) over one hairline,
content flush left; a step is a row with a hairline above it; a calculator is a 2px left rule.
No `backdrop-filter` anywhere (the `--glass-*` tokens survive as names and resolve to the
flat surface), no shadow except on floating layers (popovers, dialogs, tooltips), no
uppercase micro-label — 76 of them were the thing that read as "dashboard". Uppercase stays
only where the text is a code (a project prefix, `DD_NB20260920`, a well id, a unit).

**Controls appear when you reach for them.** Under `@media (hover:hover)` the tools on a row
or an object (a step's grip · camera · ⋯, a plate card's Edit · ⋯, a calculator's Inputs ·
×, a file's actions) sit at `opacity:0` and come up on `:hover` or
`:focus-within` — `opacity`, never `display:none`, so they stay laid out for the keyboard and
the audits. Under `(hover:none)` nothing is hidden: hover would hide them on exactly the
devices that cannot hover. The experiment banner's actions are always visible on purpose.

## Small print that is allowed (2026-10-25)

The type scale has a 10px floor and `--fs-*` steps only, with **one** documented exception: the text inside a plate well of Labbook's plate editor (`.pp-conc`, `.pp-gl-dose span`, `.pp-nbf`: 6 to 9px) and, since the plate card says its doses (2026-12-01), the card's own picture text at 9px (`.pp-cl`, `.pp-rl`, `.pp-wt`, a block name turned or wrapped, a word over columns that would otherwise break). A well is 21 to 34px wide and Jon wants plates small and side by side; a label that does not fit is worse than a small one. The exception is an allow-list in the type-scale invariant, so it cannot spread to anything that is not a well.

## Protocol type: ten roles, one table (Archive, 2026-11-10, AR20)

Jon: *"en protocolos hay muchos tipos de letra, tamaños diferentes, hay que homogeneizar todo."* A survey of all 35 protocols × Protocol/Calculate/Output found **22** face/size/weight combinations: headings and field labels in mono, `--fs-1/2/3` used for the same role in different places, and `10.5 / 11.5 / 12.5px` written inline in the calculator builders. The tokens were right; the *roles* had no table. Rule: **words are Plex Sans, numbers and codes are Plex Mono.**

| role | classes | face / size / weight / colour |
|---|---|---|
| title | `.detail-header h2` | sans `--fs-7` 700 |
| heading | `.proto-part` `.proto-section` `.proto-day-label` `.calc-box-title` | sans `--fs-4` 600 `--text` |
| subhead | `.calc-sub` (a group inside a calculator, a result block's title) `.delivery-bar-label` `.export-notes-heading` | sans `--fs-3` 600 `--text` |
| body | steps, `.proto-note` (and Tip / Warning), Output cards | sans `--fs-4` 400 (notes `--text2`); phone `--fs-5` |
| caption | `.calc-source`, `.no-calc-note`, `.result-label` | sans `--fs-3` 400 `--text2` |
| label | `.field label`, `th` | sans `--fs-2` 600 `--text2`, no letter-spacing |
| data | `td`, `.result-val`, `code`, `.exp-n`, `.chk-prog`, `.chk-timer` | mono `--fs-3`, 400; totals (`tr.tot`) and results 600 |
| control | inputs, selects, `.btn`, tabs | sans `--fs-3` (500 button/tab, 600 active tab) |
| badge | `.tag`, `.tip-badge`, `.proto-day-badge`, `.badge` | mono `--fs-1` 600 |

Bold is **600** (`.dpane strong`), never a third weight; `sub/sup` are `.8em`. **Never write `font-size` or `font-family` in a `style=""`, in HTML or in a JS string**: give the element a role class. A total row is `<tr class="tot">`. `tools/archive_audit_invariants.mjs` **AR20** measures the computed face/size/weight of every text run on every protocol, tab and method tab, light and dark, against this table, and scans the source for inline type (two bugs put back, both caught).

## Labbook, one hand (2026-10-13)

Jon: *"check los experimentos visualmente, tamaños de letra, ticks, dibujos, líneas, cuadros… todo el Labbook tiene que verse homogéneo."* The
tokens were right (no loose px, no second radius scale); what differed was **which step of the scale each role used**, so each role now has
one answer, and `tools/labbook_style_invariants.mjs` (T1–T14) measures it on every screen:

| role | the one answer |
|---|---|
| **tick** (a step, a week card, a task; never a line inside a step, an Archive protocol's lines included, T22) | a circle, 1.5px `--text3` outline, accent fill, one drawn check (a CSS mask, never a ✓ glyph). 20 on a step's header and in a list of due steps (it was 28 on the header until 2026-10-14: too loud beside 13px text), 16 inside a line of text. Done is `var(--accent)` with `var(--on-accent)` ink, in both themes |
| **checkbox** | the same box and the same check as the tick, square (`--r-1`), 16px, `appearance:none`. A choice is a square, a completion is a circle |
| **section heading** (Setup · Steps · Observations · Results · Files · Report) | `.exp-sec-h` + `.exp-sec-t` (`--fs-6`/600/`--text`) over one hairline; Setup is no longer the small grey label |
| **step title and step text** | `--fs-4` (13px, the side menus' size) wherever a step is drawn (experiment, Today, Journal, carried over): title 600/`--text`, the recipe and the calculator's amounts the same 13px. It was 15px (2026-10-13 had made it 15 so it stood above 15px text; Jon: too big, it should read like the menus). On Today / the Journal's day the recipe's lead line and the experiment line above (project, code, title) are 13px too, not 12 (T19, 2026-10-21); captions under an amount, column heads and buttons stay 11px, the one smaller tier. Section headings are `--fs-5`, the experiment's title `--fs-7` |
| **experiment text** (steps, Observations and their headings and tables, results tables, step footnotes, calculator headings) | `--fs-4`; column heads `--fs-2`. A list inside a numbered step is lettered (T26) |
| **inputs panel** (the western set-up) | not a step: no tick, no wait, not counted, due or carried over; hidden it is one line with its `Inputs` button on screen (T25) |
| **small bordered button** (Details, Edit, + Add plate, Fold, Open, Snooze, Today, + Note) | 24px, `--r-1`, `--fs-2`/600, `--border2`, no glyph in front (a ▸ read as a disclosure on buttons that disclose nothing). `.lean-tog` is the class |
| **icon / row button** (the experiment's actions, camera, ⋯, the wait chip, report exports) | 28px, `--r-1`, icon 15px at `stroke-width:2` |
| **toolbar control** (Experiments, Week) | `--tb-h` 32px, and a segmented group is that height, not 32 plus its own padding |
| **chevron** | the svg (`tbIco(P_CHEV_L/R,15)`), never `‹ ›` typed at 18px |
| **form label** | `--fs-2`/600/`--text2` (the Setup summary's read-only label is `--fs-2`/500/`--text3`: quieter than a field) |
| **dashed border** | 1px; a drop target's outline is 2px |
| **state colour** | `--good` / `--warn` / `--danger` and `--accent`, never `#e0803a`, `#c8752f`, `#c07a2e` (four oranges), `#b23c38`, `#5e87c5`. A literal is right in one theme and a different colour in the other: `tools/check_css.py` fails on a literal accent in Labbook |
| **brand colours** | belong to the logo box and the app's card. Echo's red `#ff5760` coloured a chip and a box in the New-experiment dialog |

Layout rules that came with it:

- **A section heading is the only thing that draws the rule above its section.** The experiment header carries none of its own (`.exh.exh-exp`), and Setup's cells carry none either: a rule under each cell stopped short under the last, incomplete row.
- **A label-over-value grid is `justify-content:space-between` per cell**, so the values of one row share a line however many lines the labels take.
- **An action row's first icon stands under the title.** The ghost buttons have 8px of padding before the icon, so the row is pulled left by 8px (`.exh.exh-exp .exh-top`) — scoped, because the same row class heads the Planner's Today, where the same pull put the title outside its box.
- **Two halves and `space-between`, not an auto margin** — the folder arrows ‹ 3/4 › sit at the right of the meta line, the day's count at the right of its header, and each left half wraps inside itself.
- **A drag handle hangs in the margin on a pointer device** (`position:absolute; left:-19px`, only under `(hover:hover)`), so a step's tick starts where the text and the rules do. That needed `.bench-group` to stop clipping (`display:flow-root`, which keeps the block formatting context `overflow:hidden` was there for).
- **The plates of a run share a row** (`.exp-plates`, flex-wrap): each card takes ~260px (a 96 is ~21–34px a well, `PLATE_CARD_WPX_MAX`), grows to its cap, and the row is filled before a new one starts — two to a row at least above 560px, one per row under it (a half-width plate's column headers print over each other on a phone). One card per line left the right of the page empty.
- **The actions of a card of a grid sit at its foot** (`margin-top:auto`), so a row of cards has its buttons on one line.
- **A banner above a grid sits on the grid's margins**, not the pane's edge.

## Components

**Header** (each app keeps its own — it is what makes the file usable on its own, and the shell
hides it when embedding). 48px min-height, `--surface`, one bottom border:

```html
<header>
  <div class="logo">…20px svg…</div>            <!-- 32×32, --r-1, background:var(--brand) -->
  <div><div class="app-name">Echo</div><div class="app-sub">…</div></div>
  <div class="grow"></div>                       <!-- actions live on the right -->
</header>
```
`.app-name` = `--fs-5`/600. `.app-sub` = `--fs-2`/`--text2`.

**Button** — three kinds and no more. `--r-1` corners (a lab record, not a toy: decided 2026-10-21 after a
cross-app measurement found `--r-1` and 32px on most apps and pills on four), 32px high, `--fs-3`. A
filter chip or a status badge is the only pill (`--r-full`). Hover changes `background`/`color` (a
`filter` or `opacity` hover is not in the transition list and snaps); `:focus-visible` shows the ring below:
| kind | look |
|---|---|
| primary | `background:var(--accent)`, white text, 600 |
| default | `1px solid var(--border2)`, `--text2`, transparent; hover → `--surface2` and `--text` |
| danger | same as default until hover, then `--danger` |

**Input / select / textarea** — 32px high (textarea: the same padding), `--surface2` fill, `1px solid var(--border2)`,
`--r-1`, `--fs-3`. Focus: `border-color:var(--accent)` **and** the ring below. Never a browser-default
outline left visible, never an input with no accessible name (a `<label>`, `aria-label`, or `aria-labelledby`).

**Focus ring** — one rule in every app: `:focus-visible{outline:2px solid var(--accent);outline-offset:2px}`.
A control that sets `outline:none` must draw an equivalent ring (a 2px accent box-shadow or border) on
`:focus-visible`. Anything with a click handler is a `<button>` or has `tabindex="0"`, a `role`, and Enter/Space.

**Tabs** — a row of `<button role="tab" aria-selected>` (roving `tabindex`, ←/→ move) over a 1px
`--border` rail; the active one is `--text`/600 with a 2px `--accent` bottom border. Not pills, not boxes,
never a `div` with an `onclick`. In Lumina, Beacon and Tempo the row is `MenuKit.tabs` (tools/menukit): the open tab is the one tab stop,
← → Home End wrap and open the tab they land on, every tab has `aria-controls` → a `role=tabpanel` pane.

**Settings, theme, pop-up menus** — in Lumina, Beacon and Tempo these are one kit (`tools/menukit`, `tools/sync_menukit.py`): the gear is a 30 px
round `.opts-btn` (`aria-label="Settings"`, `aria-expanded`) over a `.opts-panel` holding the dark-mode switch; `data-theme` is the truth and the
app redraws once per change (`MenuKit.init({ redraw })`); an Export or Units menu is `.rs-menu > button[aria-haspopup] + .rs-pop[role=menu]` (a CSS chevron,
items `<button role=menuitem><b>title</b><span>what it makes</span></button>`; `MenuKit.items(id, rows)` when the items depend on the data). Same words
for the same things: **Excel workbook · Copy for Prism · Results (.csv) · Copy table · Raw data (.csv) · Plot as image (.png)**, then the app's own.
Checked by `tools/menu_invariants.mjs`; every control on every tab by `tools/views_invariants.mjs`.

**Card** — `--surface`, `1px solid var(--border)`, `--r3`, `--shadow-xs`; hover lifts 3px and goes
to `--shadow-md`. A card header is `--fs-2`/700 in `--text3`, sentence case (no `text-transform:uppercase`: µ becomes Mu and a unit changes meaning).

**Panel** — the same surface without the hover: a titled box inside a screen.

**Table** — header row `--fs-2`/700/`--text3` (uppercase only where no header holds a unit: `text-transform:uppercase` turns µ into Greek capital Mu, so "Per sample (µL)" read "(ML)" — millilitres — in Archive), cells `--fs-3`, rows separated by
`1px solid var(--border)` and nothing else. Numbers in `--mono` with `font-variant-numeric:
tabular-nums`. Wide tables scroll inside their own `overflow-x:auto`, never the page.

**Modal** — backdrop `rgba(0,0,0,.45)` (dark: `.65`), panel `--surface`, `--r3`, `--shadow-lg`,
title `--fs-6`/700, a 28px close button with `aria-label="Close"`, actions bottom-right with the primary last.
Behaviour (Echo's Setup is the reference): `role="dialog" aria-modal="true" aria-labelledby`, focus moves in on
open, Tab is trapped, Esc closes, focus returns to the control that opened it. A toast is `role="status"`
(`aria-live="polite"`; errors `role="alert"`).

**Words** — the same action has the same word in every app: **Export** (a file out), **Import** (a file in),
**Copy** (to the clipboard), **Clear** (empties what you typed), **Remove** (an item from a list),
**Delete** (destroys a record, always confirmed in-app). **Cancel** plus a primary verb; **Close** only on a
read-only panel. Sentence case for buttons, tabs and headings (no CSS `text-transform` on a heading).
µ is U+00B5; dates on screen `19 Oct 2026`, in records ISO; decimal point.

**Badge** — `--mono`, `--fs-1`, 700, uppercase, `--r-4`, tinted background at ~16% of its semantic
colour.

**Empty state** — an icon at 44px and 50% opacity, a `--fs-5` line saying what is missing, and one
sentence saying what to do about it. Never a bare "No data".

**Icons** — 24-unit viewBox, `stroke-width:1.5`, `stroke-linecap/linejoin:round`, rendered at their
native size with `shape-rendering:geometricPrecision`. Outline only. No emoji as iconography.

An icon set *inside a line of text* — a chevron in a button label, a marker on a chip — is the
same 24 viewBox rendered at 12–15px with **`stroke-width:2`**, because 1.5 scaled to 13px lands
under one device pixel and turns to mud. Labbook's `tbIco(path, size)` is that variant;
`tbSvg(path)` stays the native-size one.

**Two things the earlier sweeps missed, so check both:**
- **Entity-encoded glyphs.** `&#9200;` is ⏰. Grepping for literal emoji found nothing and the
  snooze button kept its alarm clock for another two releases. Sweep decimal entities too.
- **`content:'▸'` in CSS.** A stylesheet cannot hold an SVG inline, so these hide from a markup
  sweep. Draw the shape in CSS (a rotated border corner makes a chevron; a `border-radius` box
  makes a dot) or use a `background-image:url("data:image/svg+xml,…")`.

**Never use a semantic `<header>` inside an app.** The shell injects
`header{display:none!important}` into every embedded app to strip its own title bar, so any
`<header>` you add anywhere in the tree silently vanishes once it is inside dHUB — and only
inside dHUB, so the standalone file looks fine while the real product does not.

**What is *not* iconography, and must be left alone:** the scatter-plot marker palettes in
Echo/BCA/Beacon (`■ □ ▲ ● ○ ◆ ★ ♂ ♀ ⌠ ⌡` and the rest — those are chart marks a user picks
from), the `✓` inside a checkbox, `→` in prose, and sub/superscripts. Cuppa and Fabricata keep
their warm glyphs on purpose.

---

## Themes (2026-12-08)

Settings › Appearance › Theme: **Default** (each app's own stylesheet, everything in this document) or **Tape** (lab labelling tape). A third is open.

- A theme is a set of rules under `<html data-skin="…">`, in `tools/themekit/`, carried everywhere by `tools/sync_themekit.py`. Never write theme rules inside an app.
- A theme changes the look (colour, labels, tiles, tabs, cards). Controls stay where they are: one layout to build and test.
- Screen only: printing is the same in every theme. A chart saved as drawn on screen ("Plot as image") takes the theme's colours, as it does in dark mode.
- A new heading or tab class that should be written on tape is added to `tools/themekit/theme.css`. The family colour of an app is in `APPS` in the sync script.
- Default's app tiles carry the app's hue at 22 % (28 % dark); no two apps share a hue.
- `tools/theme_invariants.mjs` TH1–TH7.

---

## Control strips (2026-12-03)

A toolbar, an options panel or a row of fields reads as one thing. `tools/controls_invariants.mjs` measures it on every tab of every app (CT1–CT8).

- Controls side by side share one height (32 px) and one type size. Style them by the strip's class, never with `style="…font-size…;padding…"` on each element: Echo's Curves > Style panel had its own 23 px / 11 px copy.
- A field with a label above: sentence-case label (`--fs-2`, `--text3`), then a 32 px control row, so a select, a slider and a tick sit on one line (Echo `.cv-opts` / `.cv-opt` / `.cv-opt-c`).
- Every app starts its stylesheet with `:root{accent-color:var(--accent);}` and `@media screen{:root[data-theme="dark"]{color-scheme:dark;}}`.
- A button with an icon and a word takes `gap` (a leading space inside a flex box is dropped).
- A short class name is a shared name: Hit Finder's `.nn` chip also styled every criterion's number box.

## Layout

- Content column max 1180px, 20–26px page padding, 14–16px grid gap.
- Breakpoints: **1100** (three columns → two), **900** (two → one, cards go full width), **760**
  (the shell's rail becomes a bottom bar; touch targets ≥44px), **640** (phone padding).
- Nothing scrolls the page horizontally. Ever. Wide things scroll inside their own container.

---

## The phone

Everything that decides how an app lays itself out under 760px lives in **one `@media
(max-width:760px)` block at the end of the last stylesheet**, with a `@media (hover:none)` block
beside it for what a device with no hover needs at any width. Last on purpose: a `@media` rule
earlier in the sheet loses to a plain rule further down at the same specificity, and that is how a
phone rule was silently overruled twice in Labbook. Narrower thresholds (720 / 640 / 560) are
**nested** inside the phone block, never widened to 760 — widening them re-lays-out tablet windows
between 561 and 760px that nobody asked about. A move like this is proven with
`tools/snap_compare.mjs` (identical pixels at 375 / 600 / 700 / 760 / 1024 / 1440) before a single
new rule is written.

**The type scale moves one step up on a phone** (`--fs-1` 11 · `--fs-2` 12 · `--fs-3` 13 · `--fs-4`
14 · `--fs-5` 16; the two largest stay). 10px labels and 13px prose are a desktop read; a phone is
held at arm's length under a hood. This is separate from the 16px rule for form controls, which is
about iOS zoom, not legibility.

**Navigation is a bottom bar the app owns when nothing else does.** Inside dHUB the shell's
`#ws-tabs` is the bar; a standalone build on a phone draws its own (`_phoneTabs() = !lbHost() &&
_rbNarrow()` in Labbook), and every fixed element at the foot of the screen — FAB, timers, toast,
drawers — adds the bar's height from one token (`--lb-tabbar-h`) plus `env(safe-area-inset-bottom)`
so nothing is drawn under it. The bar is exactly the token tall; its buttons fill it. Content wraps
end above the bar (padding on the wrap, not on the scroll container).

**Every menu is a bottom sheet; every dialog is a bottom sheet.** A 250px popover of 12px rows
anchored to a fingertip clips its tenth item behind a scrollbar; a sheet is the same list at 16px
in ≥44px rows, pinned to the foot of the screen above the bar, scrolling inside itself when it must.
A dialog is full width from the bottom with its title and its footer sticky (negative margins over
the padding, a solid background), **every variant named** in the rule — `.modal.wide` is (0,2,0)
and a bare `.modal{max-width:none}` loses to it whatever the order. Four things a sheet meets that a
popover never did:

- **The long press's release closes it.** A popover opens under the finger, so the release's
  synthesised `mousedown` lands inside it (hence the arming delay); a sheet is never under the
  finger. The document closer must skip inside the same 700 ms window the click-swallow uses.
- **The backdrop is a sibling, never a `::before`.** The sheet carries `backdrop-filter`, which
  makes it the containing block for a fixed child — the `#pl-band` trap. And the backdrop's own
  `click` still arrives after the closer has acted on `mousedown`, so the handler ignores a click
  within 400 ms of a menu closing, or it shuts the drawer the menu was opened from.
- **Inline `left/top` from a previous popover placement beat the stylesheet's `left:0;right:0`.**
  Clear them when switching an element to sheet mode.
- **`@starting-style` flips.** The popover's from-state is `translateY(-4px)`; the sheet's is
  `translateY(100%)`, and the rule has to outrank `.pop.open{transform:none}`.

**A row you tap is 44px, and it is whole.** `.pop-item`, `.dlg-item`, `.dlg-ans`, tabs. A row
scrolled out of view inside its own sheet is reachable; a row the sheet shows but the screen cuts
off is the finding. Selects on WebKit draw 25px tall at 16px and ignore `min-height`: give a row's
controls `height` outright.

**Never `body:has(...)`.** It is the obvious way to say "a dialog is open" and it made every
`innerHTML` replacement in Labbook **6× slower** — a `:has()` on body makes the engine re-check the
whole subtree on every mutation. Watch the eight elements for a class change with a
`MutationObserver` and toggle a body class.

**A touch drag needs a direction lock.** A `touchstart` that arms a drag on any chip cancels every
scroll that begins on one, and on a phone a planner *is* chips. On the first move, `|dy|>|dx|` is
the scroll it always was; only a sideways move becomes a drag. Not long-press-armed where the chips
already carry `oncontextmenu` — the press is their menu.

**Glass costs a compositor layer per element.** A blurred `.blk` per step is forty layers under a
finger. Under `(hover:none)` the repeated surfaces go solid and keep their tint; one blur each on
the ribbon, the sheet and the dialog is fine. The fixed gradients behind everything are off too.

**Nothing hidden is rebuilt.** A list inside a closed drawer, panels inside a closed dock: skip the
build and mark it stale; the thing that opens the drawer builds it. And a render that flushes layout
itself costs the same frame as one that leaves it dirty — a perf harness that times only JS has to
force the read inside the timed region, or it praises the wrong build.

**Dense grids get staggered headers.** Column labels wider than the column ("12.3 nM" over a 21px
well) overlap however small the font; under a 30px pitch each header spans two columns and the
headers alternate between two rows, evens up aligned left, odds down aligned right, with the space
before the unit dropped. Same rule in every renderer of the same grid, or they disagree.

**The sweep.** `node tools/mobile_sweep.mjs` (with `python3 -m http.server 8899` running) emulates
an iPhone — touch, DPR 3, mobile UA — plants a deterministic notebook, drives every screen at two
sizes in both themes and asserts: no sideways scroll, no two fixed elements overlapping, every
tappable row ≥44px and inside the viewport, no visible text under 11px outside the plate grids,
`__runtimeAudit`/`__alignAudit`/`__fitAudit` empty, no console error, a long press that opens a menu
still open 800 ms later, a tap on an item firing exactly once; then a perf table under 4× CPU
throttling against a saved baseline (`--baseline`). `--engine=webkit` is Safari's engine;
`--embedded` is Labbook inside an iframe as dHUB hosts it; `--url` takes the built standalone;
`--only=` a subset; `--perf-only --reps=7` the numbers alone. The in-app Browser pane still cannot
register a service worker and cannot advance a transition while hidden; the sweep does not have
either problem.

### The whole Hub on a phone (2026-09-29)

Jon's rule, in his words: *everything on screen can be seen, nothing overlaps, and a screen that
cannot fit says so instead of drawing something nobody can read.* `tools/mobile_hub_sweep.mjs`
enforces it over the shell and all 17 apps in their real frames (below). What it changed:

- **One phone type scale in every file**, not only Labbook: `--fs-1…5` step up under 760px **and on a
  phone held sideways** (`(hover:none) and (pointer:coarse) and (max-height:520px)`; 844px wide is
  "desktop" to a width query). Markup built in JS strings carries its size inline where no token
  reaches it, so the same block has an attribute net (`[style*="font-size:10px"]:not(svg *)`) — HTML
  only; SVG text scales with its viewBox. **10px is the floor for a plate's axis labels and nothing
  else.**
- **A phone held sideways is 844×390 — wide and short.** The shell keys on height: `--top` 44px (not
  58), the rail of icons at 52px instead of the bottom bar, no labels. A 58px header plus a 56px tab
  bar left an app 276px of a 390px screen. Anything with a fixed header or tab row must budget for
  height the same way.
- **A banner takes space; it never covers it.** The sync notice sits in the layout
  (`--hub-notice-h`, measured, updated on resize/rotation) and `#hub-home`, `.app-view` and the
  announcement bar start below it. It used to be two fixed strips stacked on the first 41–65px of
  every app. It has a visible ✕.
- **Rows of tabs and filter pills wrap; they do not scroll.** A strip that scrolls slices a label in
  half at the edge and says nothing about what is behind it. (Data tables still scroll inside their
  own container — that is what a table is.) Setup tabs in a 300px dialog share the width.
- **A screen that cannot be drawn honestly in portrait carries a note.** `.rotate-note` (icon +
  "Turn your phone sideways" + why) is shown by `@media (max-width:640px) and (orientation:portrait)`
  while the thing it stands in for is hidden, keyed on a body/modal class the app sets from the one
  place the state changes (Lumina `lm-needs-landscape`, Blueprint `pd-needs-landscape` in
  `buildPlateArea`, Labbook `#plate-modal.pl-384`). **The controls that undo the cause stay** (the
  96/384 switch) — the note must never be a dead end. Today the case is a 384-well plate: 24 columns
  cannot be read or tapped at 390px. `GATES` in `tools/mobile_hub_scenarios.mjs` checks the whole
  contract in both orientations: the note is on screen and the plate is not, and the reverse.
- **File order decides between equal specificities, and the phone rule was first.** Cell Archive's
  two-line list row was written before the seven-column rule it was meant to override, so on a phone
  the list was 234px wider than its card — the vial badge, the medium and "Add cell line" outside
  it, nothing to scroll. The phone rule goes **after** the rule it overrides. A list whose layout
  depends on the width *it* has (the rail comes and goes) is a container query, not a media query.
- **An `overflow:hidden` flex child shrinks instead of letting its parent scroll.** Cell Archive's
  list and Echo's plot panel were squeezed to the room left and clipped their own rows and buttons.
  `flex:none` on the child, `overflow-y:auto` on the panel.
- **A flex `<input>` needs `min-width:0`.** It keeps its intrinsic width otherwise: Ribbon's "Go"
  sat 16px under the viewer.
- **A full-screen sheet is opaque.** Settings drew at 86% over the page, and the text behind showed
  through as a ghost. Glass is for things that do not cover text.
- **A menu anchored to a button is measured after it opens** and shifted inside the screen on both
  axes (Blot's ⋯ was 21px off the left edge and its last items 56px below the fold).
- **Plate concentration headers stand up** (`writing-mode:vertical-rl`) when the column is narrower
  than the text ("12.3 nM" over a 22px well), and a control well prints "100", not "100%", below 30px.
- **Wrapped rows start at the same edge**: `justify-content:space-between`, not `margin-left:auto`
  (Lumina's header, Dora's controls between 641 and 1000px — the ≤640 fix did not reach a phone
  held sideways).

**The hub sweep.** `python3 embed.py && python3 -m http.server 8899` then
`node tools/mobile_hub_sweep.mjs [--sizes=390x844,375x667,320x568,844x390,667x375] [--themes=light,dark]
[--engine=webkit] [--only=echo,pd,rotate] [--shots=DIR] [--offline] [--verbose] [--strict]`. It signs
in a stubbed Firebase (or blocks it with `--offline`), opens each screen the way a person would
(rail, cards, Cmd+K, Settings), seeds every app with its demo data, and **crawls** — every tab-like
control and every button that opens a dialog is pressed once, the screen measured, the dialog put
away. At each screen it reports: `overlap` (two painted lines of text intersect), `covered` (text
with something else painted over it), `clipped` (cut by an `overflow:hidden` ancestor or the screen
edge with nothing to scroll), `offscreen` (a control cut by an edge), `strip` (a tab or chip sliced by
a scrolling row), `spill` (text sticking out of its own bordered box), `sideways` (the page scrolls
horizontally), `fixed` (two fixed layers overlapping), `tiny` (under 11px), `unfit` (the rotate-note
contract), `truncated` (an ellipsis — advisory, `--strict` fails on it), plus the runtime and
alignment audits. Each screen is measured at the top and again with every scroller at its end, so
what can never be scrolled clear (the last row under the tab bar) is a finding. It ignores what is
by design: whatever a dialog, sheet or toast covers; a sticky header over the rows that scroll under
it; a closed `<details>`; `pointer-events:none` overlays; and clipping that does not apply to a fixed
or absolute element (the clip chain is the containing-block chain, which is why Echo's fixed setup
dialog inside a 137px `<main>` is not "cut").

---

## The audit

Before calling an app done, run the two checks the repo has always used:

```bash
# a CSS class defined and never used anywhere after </style>
# a function defined and never referenced beyond its own definition
python3 - <<'PY'
import re,sys
s=open(sys.argv[1] if len(sys.argv)>1 else 'apps/echo/echo.html',encoding='utf-8').read()
head,_,tail=s.partition('</style>')
print('CSS:', [c for c in sorted(set(re.findall(r'\.([a-zA-Z][\w-]+)',head)))
               if not re.search(r'\b'+re.escape(c)+r'\b',tail)])
print('JS :', sorted({n for n in re.findall(r'function\s+([A-Za-z_$][\w$]*)\s*\(',s)
      if len(re.findall(r'\b'+re.escape(n)+r'\b',s)) <= len(re.findall(r'function\s+'+re.escape(n)+r'\s*\(',s))}))
PY
```

Then open the app **on its own** (not only inside the Hub) in light and dark, at 1440 and 375, and
check the console is clean. An app that only works embedded has stopped being portable, and that is
what keeps the Archive PWA, `labbook-standalone` and the ChemLib hand-off alive.

## Tertiary text still has to be read (2026-10-07)

`--text3` was 2.6:1 on white and 2.4:1 on the dark surface — a colour for things nobody needs to read, used for the table headers, the counts, the hints and the placeholders, which people do. It is **3.8:1 light (`#7c8199`) and 4.1:1 dark (`#7b8099`)** now: still the quietest ink, no longer a disabled one. A placeholder is `color-mix(in srgb, var(--text2) 80%, var(--surface))` (≥ 3:1 in both themes). On touch, a box is **40px** (`min-height:40px !important`, like the 16px rule: a device rule, not a taste) and its neighbours in the row are raised to match, or the row misaligns. `tools/inputs_audit.mjs` measures all of it at 1440 · 1024 · 768 · 390 · 320, both themes: clipped values, text under 16px on touch, boxes under 26/40px, text under 4.5:1 and placeholders under 3:1.

## Everything stays in its box (2026-10-07)

`tools/audit_escape.js` asks whether anything leaves the box drawn around it or lands on its neighbour, and `node tools/mobile_hub_sweep.mjs --escape` (also `--desktop`) runs it on every screen of every app; CI stops the deploy on a finding. The rules it holds:

- **A selector meant for one child says `>`.** `.empty-state svg` styles the illustration *and* the icon inside every button in it. Use `.empty-state > svg`.
- **`1fr` is `minmax(auto,1fr)`.** A grid track grows to its widest unbreakable content (an input's own width, a table's minimum) and drags the page past its card. Write `minmax(0,1fr)`, and give a two-column key/value row a single column under 640px.
- **A bar wraps; it does not scroll.** A strip of tabs, tool groups or controls that scrolls sideways hides what is in it. The exception is a bar carrying a sliding indicator, which tightens its padding instead.
- **A fixed `height` on a box whose text can wrap is `min-height`.** `overflow:hidden` makes the clip silent.
- **Chart text is fitted to the picture.** Axis labels are thinned when they would touch (the gridline stays), an axis title is cut at a bracket or with an ellipsis when it is longer than the plot, point names go right, left, above or below and are left out rather than drawn over another name or dot, and a legend that has no room beside the plot goes above it.
- **A well, chip or cell too small for its text drops the text**, never overflows: the colour, the outline and the tooltip carry it.
- **A rejected clipboard write is not a copy.** Handle the rejection (fall back to a textarea) and say so when it also fails.

Scrollers that are a data table or a figure larger than their box on purpose are listed in `ESC_OPTS` in the sweep; a box whose only content is a `<table>` is allowed by the audit itself.

## A tool strip is sections that fold (Blueprint, 2026-10-07)

A ribbon of grouped tools is wide on a desktop and, once it wraps, a screenful on a phone. Make each group a `<details class="…-sec">` in a column beside the thing being edited:
- **A folded section shows what is set in it** (one muted line, hidden while open), so folding hides the controls and never the state.
- **What is open is remembered per device** and the first visit opens what the job needs first (nothing on a phone). Set `open` programmatically *before* attaching the `toggle` listener that saves: the events are asynchronous and a default must not be stored as a choice.
- **Anything used every minute is not a section**: Copy and Export sit in the header of the thing they act on.
- **Provide Fold all / Unfold all** and update its label in the same call, not from the `toggle` events.
- On a phone put the thing being edited first and the folded tools under it.
- A button that toggles a panel keeps its icon and says so in `aria-expanded`; the chevron is CSS that rotates. Never rewrite its `innerHTML`.

## Screening charts (Hit Finder, 2026-10-07)

A chart that ranks things is read for what is **in** it and what is **missing from** it, so these rules are not decoration.

- **One builder for the screen and for the file.** The export is the same function with the light palette on white. A canvas does not understand `var(--x)` and paints it black; an SVG for a slide must not carry one.
- **Marks never collide in meaning.** Tier is the fill (solid · half · hollow · dashed); a bound is an arrow towards the limit; a flag is a ring; a hook is a diamond; excluded is struck through. A selection is a ring in the accent, never a fill.
- **A chart has a table.** Every plot can be seen as the rows behind it, because a figure nobody can check is an opinion.
- **A threshold is a handle.** The edge of a histogram can be dragged with a pointer or with the arrow keys, and what moves is the number the user would have typed.
- **A crowd is a texture.** Past ~2,500 points the grey rest is one bitmap and only the compounds that matter are elements.
- **Missing is blank.** In a file a missing number is an empty cell — not 0, not "—" (a spreadsheet would sum it).
- **`[hidden]` always wins** (`[hidden]{display:none !important}`): an author rule such as `.tab{display:flex}` otherwise beats the attribute.

## Kinetic charts (Tempo, 2026-10-07)

A trace chart answers *how fast, how deep, and did it come back*, so what is drawn must show what the fit was **given** as well as what it returned.

- **One hue, light to dark, for the concentrations.** Vehicle is grey and dashed at 1; the fit is a dashed line in the trace's own colour; the window, the onset and the plateau are markers, not extra series. A hooked concentration is hollow.
- **A bound is drawn as a bound.** A plateau that was not reached is an arrow on the end of the trace; a rate faster than the read interval carries `>`; an excluded read is a cross at its position, never absent.
- **Ranking bars hang from zero.** A metric can be negative (a log efficiency of −1.64): the baseline is at zero and the bar goes down from it, so a smaller value is never drawn as a bigger bar.
- **Fractional signal, not raw counts, on the y axis** — and the normalisation that produced it is named under the chart, because two analyses of one plate are only comparable if their reference is the same.
- **Validation is a pill, not a colour.** Acceptable · excellent · check, with the rule that failed in the tooltip. A green dot nobody can explain is a decoration.

## A viewer frames its subject by measurement, and a canvas has its own right-click (Ribbon, 2026-10-07)

- **Fit is measured.** A 3D viewer's own "zoom to" fits a sphere to one dimension; on a portrait phone or an elongated subject
  it cuts the subject off. Project the subject's points, move and scale until the box fits with a margin, and keep following
  the viewer's size **until the user moves the view** — then never again until they press Fit.
- **A saved camera is a composition.** Restore it exactly when the viewer has the same shape; only when it does not, bring the
  subject into view.
- **One colour function for the whole figure.** Every mode, the palette tuning, a highlight, a chain colour and the dimming of
  what is not selected go through one function, so a control that "tunes every colour" cannot silently skip a mode.
- **A canvas that uses the right button for panning opens its menu on *release*, and only if the pointer did not move.** macOS
  raises `contextmenu` on the press, so check whether the button is still down. A click handler fired for every button
  must ignore the right one.
- **A viewer that cannot load leaves the page alive:** the rest of the controls work, the viewer says why and offers *Try again*.

## What a figure tool hands to another program (Ribbon, 2026-10-08)

- **A script that rebuilds a figure is written from the one colour function, not from the settings.** Palette tuning, a chain
  colour, a highlight, the interface and a values mode have already been resolved by the time a residue has a colour; emit that,
  per residue, and every mode is in the script without the generator knowing about any of them.
- **Check it in the real program, then check what you can in CI.** CI has neither PyMOL nor ChimeraX, so the invariant reads the
  script back (apply the colour lines in order, take the camera numbers apart) and compares with what the viewer draws; the real
  programs were run once and the numbers are in the changelog.
- **A command language has its own characters.** `;` separates commands even inside a comment or a quoted label; a leading
  `-` can mean "up to"; a range that includes `1-5` includes `1A`. Escape, order or avoid them, and say which in the comment.
- **A figure of several panels is built from saved states, not from the screen.** Apply each state, render it by the same
  function as a single export, compose, and **put the user's own view back** — including the export dialog's own choices.
- **Say whose it is.** When one tool opens another to show "the pocket", say in the receiving tool whose pocket it is (here the
  crystal's own ligand, not the compound that was screened).
- **A library the page needs offline is embedded for the build that has to work offline, from a pinned file whose hash the page
  already states** — the build refuses a file that is not that one.

## A `<header>` inside an app carries a class (2026-10-09)

Inside dHUB the shell hides each app's own header with `header:not([class])`. Any other `<header>` an app draws
— a History entry, a help panel — must carry a class, or it disappears in the Hub while the standalone app looks
fine. It used to be `header{display:none}`, and every entry of Echo's History rendered as an empty bar inside the
Hub. `tools/check_css.py` fails on a second bare `<header>` in an app.

## A 3D view is drawn once per change (Ribbon, 2026-10-09)

3Dmol draws the scene on every `translate`, `zoom`, `setProjection` and style call, and without a GPU one draw
with soft or full light is ~0.4 s. Anything that moves the camera or the look in several steps runs inside
`_noDraw(fn)` and draws once at the end (`fitView` and `applyLook` do). RB29 counts the draws.


## A ribbon, for an app that draws (Blot, 2026-10-25)

Tabs and named groups, the way PowerPoint does it, carrying what Illustrator offers for a shape. The pattern, so the next drawing app does not invent another:
- **Tabs for the job, one contextual tab for the selection.** Home / Insert / Layout always; **Format** appears while something is selected and goes when it is let go, returning to the tab you were on. Selecting opens it; deselecting never leaves an empty tab.
- **A group has its name underneath** (`--fs-1`, `--text3`). A control inside a group says what it is (`Weight`, `Opacity`) or has a `title` and `aria-label`; an unlabelled box fails BL18.
- **A colour is a button with a popover**, not a row of swatches: eight swatches, "No fill" where it applies, "More colours". Align is a button with a popover too. The popover is clamped by its measured rect and closes on Esc or a click outside.
- **The active tab folds the ribbon.** A phone starts folded; picking a tool folds it again; an open tab is capped at 42dvh. A bar wraps, it does not scroll.
- **The tool you picked is a solid accent button** (`.btn.on`, ink `var(--on-accent)`), and the tool returns to Select after one shape, as in PowerPoint.
- **Selection handles**: 8px square handles and a round rotate handle above, 16px and 10px under `(pointer:coarse)`. A locked shape shows its frame and no handles.

---

## Data apps (Echo, Lumina, Beacon, Tempo, Hit Finder, Dora, BCA)

One frame for the seven apps that read numbers and fit them (`docs/DATA_APPS_STUDY_2026-10-30.md`). `tools/data_apps_frame_invariants.mjs` measures it in a browser (F1–F4).

- **Page gutter.** `--page-x:clamp(16px,2vw,28px)` (28 px on a laptop), declared first in each app's stylesheet. Content sits on it; the tab bar is padded `calc(var(--page-x) - 14px)` so **the first tab's label sits on the content edge**. Echo is the exception: its workspace runs edge to edge (20 px) because its tables are the widest in the Hub.
- **Tab bar.** 40 px tall (`height:40px`, no vertical padding), tabs `padding:0 14px`, 13 px, weight 500, 600 when active, a 15 px icon from the shared set, the count as a pill, **Setup at the right end**, Export a menu.
- **Card.** `--surface`, 1 px `--border`, `--r-3`, `--shadow-xs`; never `--r-2` with a bigger shadow (Lumina and Beacon had both). A card header is `--fs-2`/700 `--text3`, sentence case — a table header too: **no `text-transform:uppercase`** (µ turns into "MU").
- **Type.** Text on a page is one of the nine steps (10 11 12 13 15 17 20 26 38 px); a fraction (10.5, 11.44, 12.5) is a fault. Drawn SVG text and `<sup>` / `<sub>` are exempt. The guide's `kbd` is `--fs-2`.
- **Accent.** `#4b76b5` (`--accent`). The retired `#5e87c5` is gone from every data app but Echo, which keeps it as the colour of the *Displacement* assay (a category, not the accent).
- **A results table is a ResultsKit table** (`tools/resultskit/results.css` → `tools/sync_resultskit.py`, in Echo, Lumina, Beacon, Tempo and Dora): `class="rk"` and `data-density`. Header 11 px / 600, sentence case; cell size by density — **compact** 11 px, row ≈ 27 px (Echo, 60+ rows), **standard** 12 px, ≈ 32 px (Lumina, Beacon, Dora), **roomy** 13 px (Tempo, rows that wrap); **numbers in the sans face with tabular figures, right-aligned** (Mono is for IDs, wells and code, never for a figure in a table); the app keeps its columns, its row markup and its sticky and selected-row rules. Order where an interval is reported: **potency · 95% CI · effect · Hill · R²**. A bound is `> n`, an interval is `lo–hi` with the unit once, a missing value `–`, a curve with no midpoint `n.d.` in grey italics. Checked by F5.
- **Tabs, in the one order** (F6): Data first (Plate · Screens · Data · Workflow), then Results before Curves, Graph, History, Guide last; an icon on each; **Setup and Export at the right end** of the bar. Echo groups what was executed under **Run ▾** (Console · Protocol · Source Plate: the three real tabs stay as hidden buttons so the tour, the setup and the code that clicks them are unchanged) and is the one app whose label sits on a 20 px gutter. Tempo has a Guide (its tour is `tools/tourkit/apps/tempo.js`); Hit Finder has an Export menu in the corner as well as its Export tab (which composes the report and saves the project); Dora's tabs are Data · Results · Compare · Properties · Guide.
- **Lumina · Beacon · Tempo behave as one app** (2026-11-02, `tools/menu_invariants.mjs` M10–M15; chrome in `tools/menukit/`). The **tab row stays at the top** while the page scrolls (under the header standalone, at 0 in the Hub; `--mk-top`/`--mk-stick` are measured by MenuKit, and anything else that sticks uses `calc(var(--mk-stick,0px) + 12px)`). **`[` `]`** open the previous/next tab in all three. A **segmented choice** is one 32 px box (`.seg`, Tempo `.segw`), never a row of pills; plate tabs are `--r-2` boxes, 32 px. A **card title** is 15 px / 600 / `--text` (`.rs-title`, `.hk-title`, `.card-hdr`, `.sec-hd h2`, `.card h3`). **Figures in the sans face** with tabular figures everywhere — tables, result tiles, the curve read-out, chart ticks (Tempo drew its ticks and tiles in Mono); Mono stays for wells, file names, ranges, kbd and badges. The keys a view answers are one **`.rs-keys`** row (20 px keycaps, dots between). A concentration axis is written in **units** (1 nM · 10 nM), never log₁₀ M unless the person chose log units. **`[hidden]` is hidden** (a class with `display` must not bring it back). A workbook number is **six significant figures** (SheetKit), never the float's tail. **A file is named `<name>_<App>_<What>_<YYYY-MM-DD>.<ext>`** (`MenuKit.fileName`; name = Lumina's Assay ID or its one plate, Beacon's analysis name or reader file, Tempo's plate; What is one word per kind: `Results` for the workbook and the results table, `RawData`, `Prism`, `Screen`, `Curves` (+ `_<plate>` when several), `Curve_<compound>`, `Plot_…`, `Figure`, `Method`, Beacon's `mBRET`); Tempo's ProNect files keep ProNect's endings (`_raw_kinetic.csv`, `_norm_kinetic.csv`, `_normalized_data.json`).
- **Graph is one engine** (ChartKit, `tools/chartkit/`): the publication figure of every data app, the same editor — compounds/series, chart, axes, text & legend, table, page; PNG at 300/600/1200 dpi, vector PDF, SVG. An app writes only the adapter (`doc`): Echo, Lumina, Beacon dose–response curves; Tempo dose–response and kinetics; Hit Finder potency against effect; Dora DC50 against Dmax; BCA the standard curve. A figure that is not a concentration series says so in its doc (`xScale:'lin'`, `kind:'xy'`, `pointLabels`, `join`, `noun`). The hand-drawn plots in the apps (Plots, Plot, Compare) are for looking, with zones and selection; Graph is for publishing.


## Right-click: short, the same everywhere, every item works (2026-12-15)

One kit (`tools/ctxkit/`, synced into every app and the shell; Labbook has its own `popOpen` with the same shape). The shape of a menu, top to bottom:

1. **Header** (`hd`): what was clicked ("1 well · B3", "Gibson Assembly").
2. **The thing's own actions**, at most five, plain verbs (`Open`, `Edit…`, `Rename…`, `Delete…`). Rarer ones go in one **`More ▸`**. `Delete` is last, `danger`.
3. **Common groups**, a submenu each: **`Copy ▸`**, **`Export ▸`**, then the app's own (`Mark as ▸`, `Select ▸`, `Plate ▸`, `Add ▸`). A group of one item shows as that item ("Export plate (.png)").
4. **`dHUB ▸`** at the end of an empty-page menu: Search everything…, Dark/Light mode, Back to the Hub.

Page-level actions show on the empty page only; on a thing, only its own menu (plus entries marked `always`, such as Blot's Export). Submenus open on hover (flip to the other side when there is no room; →/← and Esc on the keyboard); on a phone Labbook's sheet drills down with a "‹ parent" row. A menu has no more than eight top-level rows and a submenu no more than eight.

**Every item must do something visible.** An action that needs data (an export, a clear) is left out (`when`) while there is none. `tools/ctx_audit.mjs` right-clicks each app on a grid, opens every submenu, runs each item from a fresh page and reports **CX1** an item that did nothing, **CX2** a menu that is too long, **CX4** an empty submenu, **CX0** a menu that did not come back. The Incubator's Delete/Split/Freeze did nothing for months because they only set a flag and repainted a drawer that was shut; the audit would have caught it.
