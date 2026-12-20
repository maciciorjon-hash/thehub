# dHUB

Short index, loaded every session. **Long-form memory: [`docs/CLAUDE_REFERENCE.md`](docs/CLAUDE_REFERENCE.md)** (~700 KB, not auto-loaded): every design decision, bug class and verification. Find a section with `grep -n "^## " docs/CLAUDE_REFERENCE.md` (or `grep -n "<keyword>"`), read it with offset/limit. **Write new session notes there, never here** — this file stays under ~8 KB.

## What it is

**dHUB** (`dHUB.html`) is Jon Macicior's (postdoc, Ciulli Lab, Dundee) experiment tracker for targeted protein degradation and chemical biology. Vanilla HTML/CSS/JS, no build step, no server; every app is base64-embedded in one self-contained file. Product = **Log · Annotate · Analyse · Export**; the moat is encoded domain knowledge (36 Archive protocols with live calculators, parameterised experiment templates, a loop that understands a dose-response plate). **Spine** Labbook · **Flagship** Echo Dose Response · **Moat** Archive. No new app surface area; invest in the Echo ↔ Labbook loop and the export side.

Blocked on Jon, not on code: University of Dundee IP ownership (gates any sale); pasting `echo/**` rules from `storage.rules` into the Firebase console.

## Layout

```
shell/hub-shell.html     the shell (source of truth)      embed.py  build script (stays at root, CI calls it)
apps/<name>/<name>.html  every app, folder == file name   tools/    scripts, sync kits, Playwright invariants
docs/                    UI.md (visual standard) · CLAUDE_REFERENCE · SESSION_HISTORY · BETA_TEST_REPORT · CLAUDE_HANDOFF
vendor/  old_stuff/ (retired apps, see its README)  Backup/ (Jon's real data backups)
mobile/  Labbook iPhone app (Capacitor; www/ from `embed.py --profile=labbook-app`; mobile/README.md)
```
Apps (id → folder): echo · deg→dora · pd→blueprint · dna→helix · pt→protein-tools · spectra→bca · cryo→iceberg · cuppa · beacon · lumina · hitfinder · tempo · ribbon · protocols→archive · cellarchive→cell-archive · incubator · labbook · blot→western-blot. Admin-only: labbook, incubator, tempo, hitfinder (Tempo and Hit Finder open for a visitor only with their own word, `APP_UNLOCK_WORDS`).

## Build and CI

```bash
python3 embed.py                                    # dHUB.html, all apps (personal build)
python3 embed.py dist/index.html                    # CI/Pages
python3 embed.py --profile=product|labbook|archive|labbook-pwa
```
RDKit (structures in Echo, Dora, Hit Finder) is vendored and hash-checked: `dHUB.html` carries it, `dist/` writes `rdkit/` beside `index.html`, an app opened alone fetches the CDN (`tools/inline_rdkit.py`, `tools/rdkit_embed_invariants.mjs`).
Push to `main` → two workflows: **Deploy** (`deploy.yml`) builds all profiles and publishes Pages (`https://maciciorjon-hash.github.io/thehub/`); **Tests** (`tests.yml`) runs the invariant suites and sweeps beside it, ~30 min, without holding the deploy. `.githooks/pre-commit` (`tools/static_checks.sh`) runs the drift checks and refuses the commit, naming the sync script to run.

## Rules that always apply

- **Commit and push every change on main without being asked** (the push is the deploy). **Never `--no-verify`.** Other sessions edit the same working tree: commit only your own hunks, `git status` first.
- **A red Tests run is fixed before anything else is pushed.** Before pushing: `gh run list -w tests.yml -L 15`, take the latest run that finished (not cancelled); if it failed, read `gh run view <id> --log-failed` and fix that first. If the fix needs Jon or another session's unfinished work, tell Jon.
- **Never move or rename `Backup/`** (the browser's directory handle finds it by name). **Never change** the Archive PWA slug (`embed.py` `ARCHIVE_SLUG`) or the Labbook PWA slug `labbook-6b1d0c4f9a72`.
- **Generated blocks have one source — edit the source, run the sync, never edit inside the markers:** fit engine → Echo only, `tools/sync_fit_engine.py` · plate engine → Lumina only, `sync_plate_engine.py` · icons `sync_icons.py` · motion `sync_motion.py` · themes Default/Tape (every app + shell) `tools/themekit/` + `sync_themekit.py` · right-click `tools/ctxkit/` + `sync_ctxkit.py` · help assistant `tools/assist/` + `sync_assist.py` · guide/tour `tools/tourkit/` + `sync_tour.py` (apps and dHUB's own, `apps/hub.js`; G8 every tab has a Guide section, G9/G10) · version `VERSION` + `docs/CHANGELOG.md` + `sync_version.py` · screen engine `sync_screen_engine.py` · Ribbon studio `tools/ribbon_dev/` + `inject_studio.py` · protocol Methods sentences `tools/protocol_pub.py` · multi-plate reader workbook `tools/readerkit/` + `sync_reader_plates.py` (Echo, Lumina, Beacon) · plate patterns (Echo, Plate › Patterns) `tools/patternkit/` + `sync_patternkit.py` · edge effect from the vehicle wells (Lumina) `tools/edgekit/` + `sync_edgekit.py` · spelling (Labbook) `tools/spellkit/` + `sync_spellkit.py`, dictionary `build_dict.py` · print preview (Labbook, Archive, Hit Finder, Tempo, Freezer) `tools/printkit/` + `sync_printkit.py` · "Layout from Labbook" dialog (Beacon, Tempo) `tools/lbmapkit/` + `sync_lbmapkit.py` · Dotty mascot (shell only) `tools/dottykit/` + `sync_dottykit.py`.
- **Rebuild before sweeping**: `tools/mobile_hub_sweep.mjs` tests `dHUB.html`, not source — `python3 embed.py` first or a clean run is stale. Desktop sweeps/audits read source over `python3 -m http.server 8791`.
- **A bug fix is finished only when an invariant would have caught its class** (`tools/*_invariants.mjs`), proven by putting the bug back. Verify rendering with a screenshot, not just markup.
- **Versions**: dHUB is **1.x** until a change big enough to rework how it is used (that is 2.0). A release = a short, general `## 1.01 · date` section at the top of `docs/CHANGELOG.md` (New / Improved / Fixed, no detail) + `VERSION` + `python3 tools/sync_version.py`; Settings › About shows it. A feature that adds a tab, a button the apps share or a Labbook workspace gets its tour/Guide text in the same commit.
- **Presets**: bump `_presetV*` in Labbook when you edit `PRESET_SEED`/`EXTRA_PRESET_SEED`. `PROTOCOL_VERSION` stays outside the `PROTOCOL_DATA` markers.
- **A recorded number is never rewritten** (offer, show the diff, let the person decide). **An automatic backup never downloads.** Firebase writes only after the first cloud read has landed.
- **CSS/JS**: no native `alert/confirm/prompt` (use the in-app toast/note/dialog); no loose `px` for `font-size`/`border-radius` (`--fs-*`/`--r-*`); ink on a solid fill is `var(--on-accent)`; `> svg` for one-child illustrations; `margin-left:auto` in a wrapping row is a bug (two halves + `space-between`); clamp popovers by their measured rect, never a guessed size; no `backdrop-filter`; animate only `transform`/`opacity`, never loop at rest.
- **Labbook looks like one hand**: tick, checkbox, section heading, small button, step title are each ONE thing (`docs/UI.md › Labbook, one hand`; `tools/labbook_style_invariants.mjs` T1–T14; a literal `#5e87c5` fails `check_css.py`). Never write a ✓ or `‹ ›` as text.
- **Labbook code**: never compare `JSON.stringify` of a stored record with one built now (`_canonJSON`/`_sigSame`); size a dialog body with `_dlgRoom`, not `70dvh`; scope print rules to `#print-root`. Laptop sweep: `tools/labbook_desktop_sweep.mjs` (every screen and dialog × 3 sizes × 2 themes, in CI). Study: `docs/LABBOOK_STUDY_2026-10-12.md`.
- Standard checks: `tools/check_css.py`, `check_js`, `audit_app.py --xref`, `check_shared.py`, `audit_runtime.js`/`audit_align.js`/`audit_escape.js`.
- **On-screen explanations are brief, concise, correct**: say what a thing does or measures; never what it does not do, no defence of the design (`tools/check_copy.py`).
- Never put Jon's real compound names in shipped code or fixtures. UI language is English.
- The legacy RTDB secret in `thehub-f80ae` is accepted residual risk (Jon decided) — do not re-flag. `/journal` rules and Firebase Storage are deployed — do not re-raise.

## Where to read more (grep the heading in docs/CLAUDE_REFERENCE.md)

| topic | section keywords |
|---|---|
| architecture, Firebase, sync | *Architecture & workflow*, *Firebase integration*, *Sync: what was actually broken*, *The first push* |
| Labbook model | *Labbook — experiment-centric*, *a protocol stage is a dated block*, *As safe as OneNote*, *Attachments*, *Two workspaces*, *Planner and Journal*, *Labbook, set like OneNote* |
| Designer, presets, Methods, Report, exports | *The Experiment Designer*, *The Designer, broken on purpose*, *Curated experiments*, *The paragraph is live*, *Report —*, *Export by scope*, *The report is a protocol* |
| Archive, PWAs, standalone Labbook | *Archive protocols are data*, *Archive Library*, *Archive as a phone app*, *Standalone Labbook*, *Labbook as the bench app*, *Labbook as an iPhone app* |
| Echo | *The Echo ↔ Labbook loop*, *beta-tested*, *Smart DMSO*, *Gradient Planner*, *normalised* |
| other apps | the app's name in a heading (Lumina, Beacon, Hit Finder, Tempo, Ribbon, Blot, Blueprint, Iceberg, Incubator, Cuppa) |
| visual system, phone, audits | *One visual system*, *One icon set*, *Motion graphics*, *dHUB on a phone*, *Every app through the escape audit*, *The rail, compact by default* |
| ChemLib; open items | *ChemLib integration*; *Current state* (last section) |

Older history: `docs/SESSION_HISTORY.md`. Beta-test findings: `docs/BETA_TEST_REPORT.md`. Compact handoff: `docs/CLAUDE_HANDOFF.md`.
