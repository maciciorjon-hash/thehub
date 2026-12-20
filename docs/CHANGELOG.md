# dHUB changelog

Short and general: what a person would notice, not how it was done. Newest first.
**1.x** is every release until a change big enough to rework how dHUB is used; that is **2.0**.
To release: add a `## <version> · <date>` section at the top, put the number in `VERSION`, run
`python3 tools/sync_version.py` (the pre-commit check refuses a commit where they differ).
Each section groups its lines under **New**, **Improved** and **Fixed**.

## 1.00 · 2026-12-20

First numbered version.

**New**
- Guides and tours rewritten from the apps as they are now: a welcome tour of dHUB itself, a Labbook tour that covers every workspace, and the tool tours and Guide tabs brought up to date.
- Version number and this list in Settings › About.

**Improved**
- Labbook: Journal, Planner, Experiments, Meetings and Designer in one notebook; a writing page with styles, tables, captions, templates, find and replace and a spell check; PDF reports (study report, bench sheet).
- Data analysis: Echo Dose Response, Lumina, Beacon, Tempo, Hit Finder, BCA, Dora and Results share one look, one Export menu (workbook, PDF, analysis file) and one History.
- Archive: 36 protocols with live calculators, each with the official protocol it is based on.
- Two themes (Default and Tape), the Nature colour palette in every graph, and Dotty.

**Fixed**
- Minor bugs across the apps: alignment and spacing, cut-off labels, dialogs that did not fit a small window, and tabs that scrolled out of reach.
