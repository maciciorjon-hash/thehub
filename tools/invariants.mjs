// Labbook invariants — the classes of bug that kept coming back, as checks that run every time.
//
// A bug hunt samples; this enumerates. Every check below is a CLASS that has already been found
// at least once by hand, and each one is run over every preset and every library module rather
// than over the one case that happened to be looked at:
//
//   I1 preview = record      What the Designer's review shows is what dsCreate makes — block
//                            for block, date for date, plate for plate. (the Echo plate, skip
//                            weekends with protocol stages)
//   I2 quick = designer      The quick window and the Designer, given the same preset and the
//                            same date, create the same experiment. (plasmids:'', blank:false)
//   I3 handover              Quick window → "design it" carries everything already answered.
//                            (protos:[], the picklist, skipWe)
//   I4 typed = stored        Every calculator field and every wait typed in the Designer is the
//                            value the created experiment carries. (cells/well 20,000 → 110,000,
//                            the chained volume, the wait)
//   I5 shown = stored        A step's prose, rendered for editing and written back, is the
//                            prose it started as — tokens intact. ({{c.*}} / {{setup}} spans)
//   I6 nothing dropped       Every key on the Designer's draft is read on the way to the record,
//                            and every key handed to buildExperimentFrom is read by it.
//   I7 save = reuse          Save a preset as a design, create from the copy: same experiment.
//                            (layout, setupAdd, setupHide lost)
//   I8 owned = setup         A calculator field the parameters own carries the parameter's
//                            value in the record.
//   I9 quick preview dates   The dates the quick window promises are the dates it creates.
//   I10 your words stay      Prose changed in the Designer on a preset-based run survives the
//                            load-time wording pass and is never offered as a "preset update".
//   I11 questions outlive    Delete the design a run was made from: the run still asks the same
//       the design           setup questions. (a deleted design fell back to Custom — 1 of 11)
//   I12 typing keeps focus   Every text and number box in the Designer, typed into, is still the
//                            focused box afterwards. ("Days after": 12 was stored as 1)
//   I13 defaults stay        A default preset (the ten types and the curated ones) offers no
//                            Delete, survives dgDel, and a copy of it is the lab's own.
//   I14 own parameters       A parameter added in the Designer is asked, quoted, stored and
//                            still asked after the run exists and after save-as-a-design.
//   I15 replicates           N biological replicates from the Designer are N linked runs with
//                            distinct codes, each dated from its own start.
//   I16 answers = stored     Every parameter typed on the Designer's parameters screen, through
//                            its own event, is the value the record's setup carries. (the
//                            Compounds list went into the quick window's state)
//   I17 every setup form     The same, for the quick window, Edit setup and the Designer's design editing:
//                            typing keeps the focus, and what was typed is what the form holds.
//                            (the preset editor redrew on every keystroke; its lists went to
//                            the quick window)
//   I19 record → preset      Save an experiment as a preset, create from that preset: the same
//       → record             steps, setup, questions and plate. (its own parameters and "blank"
//                            were dropped on the way)
//   I20 open + save = same  Opening a design and saving it untouched changes nothing, in the
//                            Designer. (the Designer froze every
//                            default answer into the design)
//   I21 a read ends a well   Every readout of a run starts from the same volume — each reads its
//                            own copy of the plate. (the 72 h CTG read "started from 140 µL")
//   I22 text follows numbers In the Designer, every number a step's text quotes from its
//                            calculator is the calculator's current value the moment a box is
//                            typed in. (changing "already in the well" repainted the recipe and
//                            left the sentence under it saying 11.11 µL into 100)
//   I23 the chain carries     What each step leaves in the well is what the next one starts
//       every step           from — in the Review and in the created record alike, for a step
//                            with no volume calculator that says what it adds too. (a step that
//                            added liquid was invisible; the read started from 111, not 123)
//   I31 paste the read       Every read step (NanoBRET read, CTG / HiBiT readout; not a pre-read or a kinetic run) of an experiment with a plate
//                            carries a Paste the read button; the grid lands on the plate (96 values, A1 first), the card colours by it and its
//                            Layout / Values toggle works, a second paste asks before replacing a recorded read, and a grid bigger than the plate
//                            says how many numbers it left out. (the read had to be pasted from three clicks inside the plate editor: 0 reads in 24 runs)
//   I32 the read in print     An experiment with reader values prints them: the Report/PDF and the lab sheet carry a Reader values grid (the number in
//                             every well that has one); Methods do not; no read, no grid; a plate wider than 12 columns prints the tint and says so
//   I30 the live Methods     A live paragraph is built when it is read and never stored: a new experiment, Refresh, a toggled option and a
//       is not stored        load-time pass leave no pubReady / pubSrcSig on it; only wording a person wrote (pubEdited) is kept. (a stored copy was
//                            a third of every experiment, went to the cloud, and said '0 of 3 steps done' on a finished run)
//   I29 the volume table     Every row of the Review's "What is in the well", read off the DOM, adds up to the total above it — a step that
//       adds up              replaces the medium says so and gives its total, one that starts from a volume of its own says so, a read on its own
//                            copy says so — for every design and every ordered pair of volume-changing library modules. (the Endurazine step that
//                            replaces the medium was missing: 75 → "+25" → 100 → "+10" → 100)
//   I24 the Review's plate   Edit on the Review's plate map opens it, and what is changed there
//       is editable          is the plate the experiment is created with. ("no plate map here")
//   I25 a moved day moves    Moving a day from its header moves every step dated that day, and
//       all of it            the later days follow only when asked; moving one step moves that
//                            step alone. (the day's first step moved and its siblings stayed)
//   I26 the proposed code    The code the New-experiment window proposes has one shape per type:
//                            PREFIX_TYPEDATE[_POI] (TYPE is the preset's own codeTag when it names one), and for D2B PREFIX_[POI_]D2B_DATE — with or
//                            without a POI. (a D2B with no POI came out D2B20260929, the only
//                            code of its type with no underscore)
//   I27 a signature is one   A design's "edited" stamp and a Methods paragraph's "stale" stamp are compared as text, so the
//       string whatever the   same record with its keys in another order — what a cloud round trip returns — must still match,
//       key order            an old stamp (insertion order) must still match, and a real change must still differ. (all 20 of
//                            Jon's default designs read "edited", so no seed correction reached them; a hand-written paragraph
//                            read "stale" with nothing changed)
//   I28 layouts stay on the   A plate layout that takes the setup's numbers draws only wells the plate has, however large the numbers typed
//       plate                (16 replicates on the D2B 384 plate wrote a row past H and made creating the experiment throw)
//   I18 no box loses focus   Every text box, number box and editor on every screen reachable
//                            — experiments with the Report open, the plate editor, every
//                            dialog, the Journal, the Designer — keeps the caret
//                            when typed into. (the Designer's own search box)
//
//   Navigation, 2026-10-12:
//   B33 Today opens, Home is gone   selectNode('home') is Today; the Planner lists Today and Week, Experiments has its own column
//                            (projects, "All experiments") and remembers its folder; a saved Home or an experiment saved under the Planner
//                            still opens somewhere sensible; the sign-in notice that was Home's is on Today.
//   B34 the Week groups       An experiment's steps and linked tasks on one day sit under one header (its code, once); each card ticks on
//                            its own, a task linked to nothing stays outside the groups, and the header does not drag.
//   B35 a copy starts undone   Duplicating or repeating an experiment whose steps were ticked gives steps with no ticked sub-step: no
//                            `li.done` left in a block's html, no autoTicked, no stepDone. Reopening Day 4 of a copy showed crossed-out lines.
//
//   Report and exports — one experiment per preset, dressed with marked content:
//   R1 Report = record, live  Every section carries what the record holds, a change reaches it
//                            with nothing pressed, each toggle removes what it names, and hand-
//                            written wording is kept and goes stale when the record moves.
//   R2 nothing leaks         No {{token}}, undefined, NaN or double-escaped entity in the Report,
//                            Methods sheet, record PDF, bench sheet, JSON or What you need.
//   R3 every export runs     Through its own function, with no error, naming the experiment;
//                            every button on the Report calls a function that exists. (the
//                            record PDF that threw for every experiment)
//   R4 PDF = record          Every step and every marker is in the record PDF, and each box in
//                            the export dialog removes what it names.
//   R5 JSON round-trip       Export → import is the same experiment and prints the same; a
//                            folder bundle carries every experiment in the folder.
//   R6 CSV = record          Results and steps CSVs parse back to the record's rows, quotes and
//                            commas included.
//   R10 bench = the step     Every action of every step is a box on the bench sheet, with the values the experiment works
//                            out (the sheet once printed "—" for a volume an earlier step set).
//   R15 a read waiting      A read ticked done while no result names its hours says so in the study report ("144 h readout: done, results not yet analysed"); not when it is analysed, not when the results name no hours, not when it is not ticked.
//   R14 a layout's note       The note of a layout says where its series starts ("1000 nM in column 1"); when the wells carry another top, the note is put right from the wells and never the other way; any other note is left alone.
//   R13 what it is called    A cell-viability run (CTG) analysed as a degradation (Lumina's first assay) is read as EC50 / Span / viability
//                            in its stored sets, rows and curve axis, with every number untouched; a set arriving from another device
//                            is put right the same way; the default names are EC50 (viability), DC50 (degradation), EC50 otherwise.
//   R11 units keep their case No printed label with a unit in it is set in capitals (CSS capitals turn µL into something read as
//                            mL, and nM into NM).
//   R12 a day a page         The run sheet is days only (no trailing line on a page of its own); a day that still spills over has
//                            handed its plate maps to the maps page; every plate is on the sheet and its headings fit their cells.
//   R8 curves                Only an experiment that holds a fitted dose response has curves (a Western blot or an MS run with a
//                            results table gets none — no heading, switch or export box); one that does gets them in the Report and
//                            the PDF once per non-excluded measurement, in grey ink, as pictures for Word, never in the Methods sheet.
//   R9 words print whole    On paper (A4 width) no word of a plate map's merged control cells is broken across two lines, and no label in the
//                            bench sheet's "What you need today" box is cut. ("– substrate" printed as "substrat / e" in the record PDF
//                            and the bench sheet; "COMPOUNDS" printed as "COMPOU…")
//   R7 scopes                A folder/project/all PDF carries every experiment in it; a Journal
//                            day, month and the whole Journal carry each step done that day.
//
//   Beta test 2026-09-28 — the classes found by breaking Labbook on purpose (docs/BETA_TEST_REPORT.md):
//   B1 undo takes the trash   ⌘Z after a delete also removes it from Deleted items. (LB-4)
//   B2 one step per action    Move, archive, status, exclude, start date, code, duplicate and
//                            replicate are each one undo step that restores the record. (LB-6, LB-27)
//   B3 snooze keeps ticks     Snoozing never re-dates a step already ticked. (LB-5)
//   B4 reader grids           Tab, spaces, row letters, semicolons with comma decimals, CSV and a
//                            header row all fill every well of a 96 and a 384. (LB-1)
//   B5 no live formulas       No CSV cell starts with = + - @ unless it is a number. (LB-2)
//   B6 no script from text    Names, codes, notes, targets and an imported file never run. (LB-3, LB-19)
//   B7 payloads               Malformed results/tables/plates from another app, and a non-finite
//                            potency, break no screen. (LB-17, LB-20)
//   B8 tree shapes            A tree in the wrong shape still draws every screen. (LB-8)
//   B9 restore                Restore never offers an export as a notebook backup. (LB-21)
//   B10 mixes close           Every transfection/spike table's parts add up to its total, however
//                            small the stocks make the DNA. (LB-23, LB-24) With a competitor series: the
//                            tubes make what the wells take plus what the next tube takes, every well
//                            gets the same DNA, and switched off the block is the one without it.
//   B11 imported replicate    An imported copy does not join the set it came from. (LB-9)
//   B12 concentrations        _fmtConc → _parseConcNM round-trips; a series reads as one either
//                            way. (LB-10, LB-28)
//   B13 picklists             Padded wells, a BOM and European Excel all read. (LB-22)
//   B14 inline sum            Only whole expressions are answered. (LB-12)
//   B15 message origin        Only the Hub's own origin can post into Labbook. (LB-18)
//   B16 typed code            Trimmed, never empty, never another experiment's. (LB-6)
//   B17 format change         Values, headers and labels of dropped wells go with them. (LB-11)
//   B18 one timer             Pressing a step's timer twice starts one. (LB-16)
//   B19 keyboard reach        Every clickable navigation element is reachable with Tab. (LB-15)
//   B20 pictures from Echo    Plate maps sent by another app land in the experiment's Files with their caption;
//                            a payload that is not an image data URL is dropped.
//   B21 the picklist stays    A picklist dropped on an Echo experiment is stored whole — every destination plate in
//                            natural order, failed transfers kept apart from the wells that were dosed — with the
//                            CSV on the Files tab; Check plates draws each plate with one label per compound block,
//                            a selector 1…X, an All view, and the failed wells crossed.
//   B22 a compound list      A source-plate list (plate · well · compound · stock, no destination wells) dropped on an
//                            experiment is laid onto the compound blocks of the user's plate map in reading order,
//                            overflowing onto further plates with the same layout; controls, concentrations and the
//                            vehicle are untouched; headers may be named anything, or absent.
//   B25 Echo only where Echo is  The Echo picklist square is shown for an experiment with an Echo step, a stored picklist or one
//                            added on purpose — not for every plate that has named conditions (a NanoBRET screen has no
//                            picklist) — and it can be put away (x) and brought back (+ Echo picklist). The plate
//                            editor offers "Import Echo picklist" only to such an experiment.
//   B26 the plate editor fills  The plate is drawn to its column (not a fixed 34 px with half the editor empty) and stays
//                            inside it; the panel has persistent tabs (Contents · Dilution · Compounds · Label · Plate);
//                            a blank map opens on the Plate tab, a drawn one on Contents; selecting wells leaves Plate.
//   B27 the editor knows what it is for  A plasmid experiment (NanoBRET, reverse transfection) says so on its plate: it shows the
//                            constructs and their roles, warns when the palette lacks conditions the setup gives, and
//                            says what is missing when no plasmid is named; one that is not (a Western) shows none of it.
//   B37 the tabs get the    The plate editor's plate is the smaller column (five parts of twelve) and the steps the larger; both columns are
//       room, the plate none the same height on every step, with or without a selection, so the dialog does not move; the steps are Plate ·
//                            Plasmids · Contents · Compounds (Dilution, Label and Data are not tabs of their own: 'dil' and 'cpd' are Compounds,
//                            'label' is Contents); the compound names are all visible, not in a short scrolling list.
//   B38 plates on a page    The plate cards of one experiment are one size: a plate with doses and one without are drawn at the same well
//                            pitch, and each fills its card up to the cap (it was 41 px and 21 px, left-aligned in a card three times as wide).
//   B39 the layout feeds    The wells an addition goes into are the plate's to say: a spike over every well and one over the dosed wells (and a
//       the steps            transfection mix over the transfected ones) follow the map as it is painted, over every plate; the plan moves with
//                            them (following the map is not a deviation), a number typed over stays, a ticked step is not rewritten, "use the map"
//                            gives it back; and the editor says so under the plate (What it feeds). (digitonin 192 wells on a plate of 84)
//   B40 a series colours it  Giving a gradient its concentrations is all it takes for the map to show it: each well is its condition's colour,
//                            paler by point down its series (top = the condition's own colour), in the editor, the card and the printout, and a
//                            column whose dosed wells share one concentration is headed by it. No shading or "also as column headers" to
//                            ask for; compound/concentration live with the series (Compounds), text in the wells with the map (Contents);
//                            a typed header wins, a well with no concentration keeps its own shade, a plate of one concentration has no headers.
//   B41 duplicate the       The Plate step copies the layout (wells, conditions, concentrations, blocks, headers) onto the next plate, or onto a new one
//       layout               when there is none; the source is untouched, the copy is a copy (not shared), compound names and reader values are not
//                            carried, a next plate with wells asks first and a refusal changes nothing, the mix table counts both plates, and ⌘Z
//                            puts it back.
//   B42 the setup says no   A step the setup switches off (NanoBRET "MG132 pre-treatment: no") is not in the plan: not at creation, not after Setup › Edit,
//       and a plasmid plate   not in "what it feeds", and the next step starts from the volume it really has (100 µL, not 111). Answering yes puts the
//       has no Contents tab   preset's step back in its place; a ticked step, one with its numbers typed over, and a finished run are never touched. A plate
//                            made of plasmids has Plate · Plasmids (· Compounds): naming wells and blocks is a fold under the selection, not a step.
//   B43 plates side by side  The plate cards of a run are ~34 px a well at most and sit in ONE row of equal cards (.xp-track), never wrapped: a fifth plate
//                            used to take the whole free row and come out twice the size of the others; the step text (13 px) and the tick (20 px) are in T15.
//   B75 added from 10x   A compound addition never says how the 10x is made ("Prepare each concentration ... one tube per concentration", tube recipes, "the 10x tubes start at"): the compounds are added from the 10x in the assay medium, the series being the lab's own in DMSO (Jon, 2026-12-12). Old steps still to be done take the new words on load; a ticked step, a finished run and the person's own text keep theirs.
//   B76 FuGENE one wording   Adding FuGENE HD says "straight into the liquid" in every transfection step and never "not down/onto the tube wall" (Jon, 2026-12-14). Presets and the Archive protocols lose the clause; a run still to be done is reworded on load, a ticked step, a finished run and the person's own text keep theirs.
//   B77 mix in the cells  A calculator value that is a whole sentence (the series, the untransfected note) is drawn as text, never as an input chip (NB20261214 showed "Give the 8 untransfected wells…" in a box); and the biosensor with the mix spiked into the cells (NB_BIO_CELLS96) writes every number from its calculators: cells for the transfected wells + the mix = one tube, 500 µL of cells without mix for the untransfected, the no-ligand wells seeded before the ligand (Jon, 2026-12-14).
//   B79 send finds its home  Numbers sent from an analysis app are offered to the experiment that holds their compounds first (after the one open), and
//                           that row says how many match; the dialog and the toasts name the app, not its id ("from Echo Dose Response", never "from echo")
//   B78 MG132 library step  MG132 pre-treatment is in the step picker (Compounds) as the NanoBRET presets' own step - same spike calculator, 10 mM stock, 10x, an hour - and added before the compounds it leaves them 10 uL more to go onto, the read follows, and a setup answer of no does not take a hand-added one out (Jon, 2026-12-15).
//   B74 no why-notes     A calculator's recipe is its table and its warnings: no paragraph explaining the arithmetic (.cc-note, .cc-rule) and no "Why these numbers" fold, on any calculator, in any mode (Jon, 2026-12-12: not needed).
//   B73 table words      No shipped step says "the table below" (the calculator table is drawn above the step text), and no calculator names its reagent with a strength ("Digitonin 500 µg/mL" read as the final concentration).
//   B72 spike tubes       A transfection mix spiked into the cells names the tubes of cells to make (one per condition, two where the condition also has no-ligand wells): the plate's wells, the cells each takes, the ligand state of those cells and the mix of its row at the volume the mix table makes it to; the step quotes the count; a mix asked for more than its table makes is flagged
//   B71 the D2B plan        The D2B 384 map shows the plan from the setup's inputs (top concentration, dilution factor, points, replicates): the title follows them, a series that does not fit down the rows is a block per compound across the columns (compounds down the left half first, DMSO closing each half), the Echo step says the series, and an Echo transfer file never writes over the plan, by any road (drop, editor Import, a run built from a picklist), and a stored map the Echo had written over gets the plan back when it is opened (what was dispensed stays with the run).
//   B70 manual addition   No shipped design (PRESET_SEED, EXTRA_PRESET_SEED) adds a compound with the serial-dilution calculator: every compound addition is the manual addition block (spike).
//   B60 spark ns oa        Six presets (HB_SPARK_SC1..6): DELE1-HiBiT by hand, 96-well, two plates of three compounds in duplicate with rows A and H empty and the DMSO in column 12; the
//       scenarios            steps and days of each scenario (OA none / 3 h before / at seeding / removed), the PROTAC 10x going onto the volume the steps above left (11.11 onto 100, 10 onto 90),
//                            seeding, OA and AFC counted over both plates, and the layouts that do not ask for empty outer rows left as they were
//   B61 spark isrib        SC3 with ISRIB (HB_SPARK_SC3_ISRIB): the series DOWN the rows (layout drcols, a compound per pair of columns, 7 points A-G, DMSO in row H), one plate per condition with the same six compounds, ISRIB for plate 2 only, the medium swapped on both.
//   B62 spark nb pairs     NanoBRET SPARK screen with several pairs (NB_SPARK_PAIRS96, layout nbscreenpairs96): NL-DELE1(CTD)/DELE1(CTD)-NL against HT-CRBN at 1:50 with G4 and G7 at 20, 10, 1 µM in duplicate, MG132 an hour first - row A the −ligand of each pair over its own three columns, row B each construct alone + mock + the first pair without substrate, DMSO then one band per compound from row C; what does not fit is named; the screen it came from is untouched
//   B63 cell lines        A plate says which cell line it is for; "+ Add cell line" copies every plate (layout and compound names) for the new line, the header lists the lines, the compounds list and the plate count belong to the first line's plates and the copies follow (an added plate or a renamed compound reaches every line), a copy's names are read-only, the first time asks which line the plates you have are for, an experiment that never names a line is unchanged
//   B66 plan then run     A compound list is a plan and the Echo transfer file is what happened: a transfer file dropped on a plan replaces it — the compounds the run did not place come off the map, a moved one is where the run put it, the square says confirmed and counts what differs from the plan, the source plate and well of every compound are kept, and the picklist CSV rebuilt from them reads back as the same list
//   B65 seeding per line   With two or more cell lines the cell seeding is one step per line (first keeps its place, titled and worded for its line, each counts the plates of its line), the incubation wait sits on the last one only, the read prep follows the number of lines until a number is typed over it, a re-applied setup keeps all of it, a seeding already ticked is left as it was, one undo takes the lines and the split back
//   B64 echo step         The Echo compound step has inputs and says only what they say: every preset and the library carry the echo calculator (plates, compounds, concentrations, replicates, DMSO — fed by the setup), the words quote its boxes, and no step names a time or a rule nobody recorded ("allow about 3 h", "working window", "first thing", "keep DMSO at or below", a backfill to load). A box left empty reads "—", never a hidden default. A run not started takes the new step; a ticked, noted, typed-wait or finished one is left as written.
//   B67 hours from setup  The hours of a treatment are the setup's Treatment (h), not words in the step: no step says "note the time" (the chip and the timer do), the Echo step writes no number of hours, and the read is as many days after the compound as the hours say (6 h → the same day, 20 h → the next), for a new run, an edited setup and a run made before — never over a read someone moved by hand or one with a tick.
//   B69 nb 384            NanoBRET SPARK screen on 384 wells drawn as Jon draws it (NB_SPARK_SCREEN384 live, NB_SPARK_SCREEN384_PERM): only the 136 wells in use are seeded, controls in row B in fours with a gap (-ligand, donor, acceptor, mock), 12 compounds in triplicate across columns 2-19 with the series down the rows in two bands (D-F, G-I), a 12-well DMSO block touching them in columns 20-21, nothing else filled; the mix spiked into the cells (4 µL inside the 36), live compounds the same day after a 2 h wait, permeabilised digitonin 4 µL then the compound 4.44 µL onto 40 µL; no edge flag
//   B68 turboid           PR_TURBOID (Jon's TurboID proteomics): 8 six-well plates (4 replicates x a 6-condition bait plate and a 4-condition control plate), each step's wells equal the plate map's (24/16 seeded, 4+12+8+8+8 medium swaps = 40, 16 MLN4924, 20+16 biotin, 40 lysed), the design's media/dox/biotin/MLN4924 per condition, days 0,0,1x5,2x6, waits 900/180/60 = 19 h from T0 to lysis, the control biotin starting from 2,002 µL, dox dilutions equal the setup's ng/mL
//   B54 plate labels      Words round the plate: select wells and a dashed + sits beside the plate on all four sides over exactly the selected columns/rows; a label
//                            is typed, edited, removed and undone; a wider one stacks outside a narrower one; nothing written round the plate sits on a well, a header or
//                            another label; the card, the PNG, the print table and a copied layout all carry it. (the plate map could not say what a column was)
//   B53 time course       Time Course is Kinetic degradation with the compound left open: type KD (Tempo still takes it), code tag TC, the same steps, waits and measures,
//                            no compound of the lab's own named in the prose, and an experiment from it keeps the 900 min / 5 min run and its plate The kinetic assay medium is named in full (CO2-independent medium + 10% FBS) in every step of KD, Time Course and the SPARK NS preset.
//   B59 typed series,      A dose series is drawn in colour even on a plate whose palette has no "Dose series" (the AlphaLISA halves: two kits; the type is added, and a stored well with a
//       arrow order, names  concentration whose type the plate lacks still takes the dose colour); Type the values reads a column or row pasted from Excel ("3.3 uM", "1,1", bare numbers in the Unit),
//       turn to fit         keeps what was typed, and paints it in the order of the arrow chosen (→ ← ↑ ↓, a list repeated on each line or one value per well); a compound's name too long for its
//                            block is written up its side (editor, card, PNG) and one that fits stays across. (the series came out grey; concentrations could only be a top and a factor)
//   B58 mass series,      A dose series can run in pg/ng/µg/mg per mL (doxycycline, a ligand, an antibody) as well as nM/µM/mM: written in its own family, shaded high to low, headed by its columns, described as an n-fold series, never read as nM (the setup's top concentration is not rewritten from it); molar is as before. Clear plate (in the footer, every step) asks, then empties wells, blocks, column headers and the words round the plate, keeps format/title/palette, and Undo brings it all back
//       clear plate
//   B57 old words, new     The suspension-and-seed step of a run made before the split ("… + seed": prose with 90 µL typed in, "the labelling is covalent…", a list of what
//       words, same numbers  was done) says what its OWN calculator says — in a run that is done as in one not started (that is split into the two steps), in a copy of a
//                            finished run, and in the next run made from the preset: a stored preset the app itself rewrote (tick lists flattened) is not "edited". The old read's
//                            "Controls to include" list goes too. A step with the lab's own words, a tick or a note, a calculator input and a done tick: untouched.
//   B56 named reagents   No step says "in medium", "assay medium", "transfection medium" or a bare "µL buffer": the medium / buffer is named (the cell line's own culture medium, ViaScript buffer, Nano-Glo HiBiT Lytic Buffer, CO2-independent medium + 10% FBS). The LgBiT transfection
//                            step reads as the lab does it for the plates there are (2 plates: 19.97 µL mRNA + 19.97 µL ViaScript in 160 µL buffer, + 1,797 µL, into 17.97 mL), and a run made with the old labels keeps its numbers and takes the words.
//   B55 spark ns tc      The SPARK NS Time Course: one 96-well plate, six pairs of columns (no OA, OA high, OA low, then the same three with a PROTAC series, 7 pts + DMSO), OA on every well at t = 0
//                            and the PROTAC at 3 h, read to 18 h (1080 min); drawn from the setup with its words round the plate; every calculator on the wells the map says.
//   B52 one list of         The Compounds step has ONE box for every compound to test, a line each (a column from Excel). The names flow onto the compound
//       compounds           blocks of the plates there are as you type, in reading order, plate by plate; a paste or leaving the box also adds the plates the
//                            list needs with the same layout (a layout that carries the compound on its wells, with no blocks, gets blocks on the copy), names
//                            are never carried by the layout copy, "the same on every plate" gives replicate plates, a name typed on a block goes back into
//                            the list, a plate with no compound blocks says so, and ⌘Z puts it all back.
//   B50 no tick lists in     A step is done or it is not; its actions are a numbered list. No shipped step carries a tick list or a struck item, and an
//       a step                older preset or run that still does (a CTG readout with "Plate read + data saved" struck through under a step nobody had done)
//                            is made a numbered list once, with its leftover ticks dropped and a CTG readout's text and Methods hours following its title.
//   B51 the plate row        More plates than the width holds (4 · 3 · 2 · 1 by the run's own width) stay one equal row behind an arrow, a swipe and the dots;
//                            an arrow pages to a card's left edge, a redraw keeps the place, and "View all plates" opens every plate with Done in view.
//   B44 no footnotes in    A shipped step is its instructions and its numbers, not a paragraph that explains why (.lb-fn). Jon (NB20261013): "mas comentarios de estos
//       the steps             que encima estan mal ... no aportan nada". No built-in or curated preset, no library step and no step of a notebook preset
//                            carries a .lb-fn; the only ones left are the two Western blot lines that list typical dilutions and variations (data).
//   B45 every number        In every NanoBRET preset (the generic one, the two SPARK and the biosensor) each step's numbers come from where they
//       follows its input    live: the wells of every step that goes into wells are the plate's (a plate repainted, a second plate added: the substrate, the
//                            suspensions, the mix and the spikes follow), the volume each step starts from is what the steps above left, a seeding step says
//                            what the well holds after it, and no step quotes a number its calculator cannot answer. Jon (NB20261013): the substrate was made
//                            for 2,520 µL on a plate of 164 wells and said "148 µL" when the well held 136.
//   B46 no typed amounts    The steps the NanoBRET presets, the library and the Designer share carry no amount in their prose — µL, mL, ng, µM, nM, cells, wells
//       in the prose         — outside a token: the number is the calculator's, so it moves when the plate or the setup does.
//   B47 an unstarted run    A run whose steps have not been started takes the preset's steps as they are now: the biosensor's suspension-and-seed step becomes
//       takes the preset      the two steps the SPARK runs have, a substrate made for a typed total becomes one made per well, a compound series made before
//                            the calculator knew dose series becomes one — and a step with a tick, a note or a typed number, and a finished run, are never touched.
//   B48 the header's        The plasmid named in an experiment's header is the plasmid the reverse-transfection master mix is made of; one typed over in the
//       plasmid is the mix's  calculator stays the run's, and a finished run is not renamed.
//   B49 an Archive          An Archive calculator added to a step opens on the plate format, plates, cells per well and cell line the experiment says (not
//       calculator is fed    Archive's own 3,000 cells / 384-well / one plate), follows the setup until a number is typed over, and a finished step is left.
//   B36 plates, plasmids,   An experiment can have more than one plate (+ Add plate: same conditions, its own title, counted with the
//       steps                first by the mix table, shown, exported); the plate editor's tabs are numbered steps (Plate · Plasmids ·
//                            Contents · Dilution · Compounds · Label · Data) that only Back / Next or a click move — not a selection,
//                            not an applied series, not a layout — and a redraw keeps the panel's scroll; a plasmid is added, renamed
//                            and removed on the Plasmids step and reaches the setup, the mix table and every plate's palette.
//   B28 a typed date is a   Repeat as a biological replicate asks for a start date with the date picker and refuses anything that
//       date                 is not a real day: no step dated "NaN-aN-aN", no code like SP_NBbanana or SP_NB12/10/2026. (it took
//                            free text; "12/10/2026" — the format the UI shows everywhere — dated every step NaN)
//   B29 a dialog keeps its   On a short window (1366x680, 1280x650) the plate editor, Export PDF, New experiment, Setup, What you
//       buttons              need, Recover and Settings keep every footer button inside both the window and the dialog. (Done and
//                            Print / save PDF hung 6–16 px below the dialog's edge: each body capped itself at a share of the window
//                            and ignored its own title and footer)
//   B32 words stay whole     On a small laptop window (1024 wide inside dHUB: 948 for Labbook, both rails open) no word of a Week chip is broken across lines when it
//                            would have fitted, and the week scrolls rather than being crushed below 118 px a day. (a step's name
//                            read "Tran / sfect / ion…" in 27 px columns)
//   B30 a dialog is a dialog Every dialog says role=dialog, aria-modal and a name; takes the keyboard when it opens; Tab wraps inside
//                            it (last → first, first ← shift, and from outside → in); Escape closes it (plate editor, Designer and
//                            search have their own); the keyboard goes back to what opened it; a confirmation about deleting starts
//                            on Cancel. (Escape did nothing on 7 of 9 dialogs and Tab walked out into the page behind)
//   B31 two windows, one     Two windows on one notebook never lose each other's work: a window with nothing unsaved takes the other's
//       notebook             save at once (no reload); one that is typing or has a save pending merges it in, record by record, newest
//                            wins; a record the other window deleted stays deleted. (B's save wrote its stale copy over A's edit — A
//                            edits one experiment, B another, and A's is gone after a reload)
//   B23 the noon backup      The folder backup is due once per noon that has passed (closed at noon: the next open catches up),
//                            is gzip JSON that restores to the same notebook, is never marked done by a snapshot or a
//                            cloud adoption, and waits on a pill — writing nothing — when the browser wants a click.
//   B24 the tour holds       Every step of Labbook's tour settles within 2 s with the spotlight on its target, and when the
//                            page under a step scrolls the spotlight moves with it within two frames.
//   S1 IndexedDB              A notebook bigger than localStorage's ~5 MB saves and survives a
//                            reload; an older build's localStorage tree is carried over; of two
//                            copies the newer wins. (the ~5.2 MB ceiling)
//
// Usage (repo root):  node tools/invariants.mjs [--url=URL,URL] [--only=I1,I4] [--verbose]
// Defaults to the source app AND labbook-standalone.html when it exists (the build that embeds
// Archive, so the protocol cases run). Serves the repo itself on a free port. Exit 1 on any
// finding.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';

const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] === undefined ? true : m[2]] : [a, true];
}));
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ONLY = args.only ? String(args.only).split(',') : null;
const VERBOSE = !!args.verbose;

function freePort() {
  return new Promise(res => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
}
async function waitHttp(url, ms = 8000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { try { const r = await fetch(url); if (r.ok) return; } catch (e) {} await new Promise(r => setTimeout(r, 120)); }
  throw new Error('server did not come up: ' + url);
}

// ── Everything below runs inside the page ─────────────────────────────────────────────────────
async function suite(opts) {
  const ONLY = opts.only;
  const out = [];           // {inv, case, msg}
  const counts = {};        // inv → cases checked
  // Where the run is. page.evaluate has no timeout of its own, so the driver is told which case is running and can name a hang.
  const mark = s => console.debug('@@inv ' + s);
  function run(inv) { const yes = !ONLY || ONLY.includes(inv); if (yes) mark(inv); return yes; }
  function bad(inv, cs, msg) { out.push({ inv, case: cs, msg }); }
  function tick(inv) { counts[inv] = (counts[inv] || 0) + 1; }
  // One case that throws is a finding for that case, not the end of the run.
  async function guard(inv, cs, fn) { mark(inv + ' ' + cs); try { await fn(); } catch (x) { bad(inv, cs, 'threw: ' + String(x && x.message || x)); } }
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // Quiet the app: nothing here should block on a dialog or a toast.
  const REAL = { lbConfirm: window.lbConfirm };       // B30 needs the real question
  window.lbAlert = function () { return Promise.resolve(); };
  window.lbConfirm = function () { return Promise.resolve(true); };

  const START = '2026-10-01';          // a Thursday: day 2 and 3 are a weekend
  const P = (LB.data.projects || []).find(p => (p.sections || []).length);
  if (!P) return { out: [{ inv: 'setup', case: '-', msg: 'no project with a folder to create into' }], counts };
  const PID = P.id, SID = P.sections[0].id;
  const archive = await new Promise(r => { try { ensureArchive(ok => r(!!ok && archiveIndex().length > 0)); } catch (e) { r(false); } setTimeout(() => r(false), 9000); });

  // ── helpers ──
  function canon(v) {
    if (Array.isArray(v)) return v.map(canon);
    if (v && typeof v === 'object') { const o = {}; Object.keys(v).sort().forEach(k => { if (v[k] !== undefined) o[k] = canon(v[k]); }); return o; }
    return v;
  }
  const J = v => JSON.stringify(canon(v));
  function normHtml(h) { const d = document.createElement('div'); d.innerHTML = String(h || ''); return d.innerHTML; }
  function blkSig(b) {
    const s = { title: b.title || '', day: +b.dayOffset || 0, date: b.date || '', wait: +b.waitMin || 0 };
    if (b.proto || b.dsProto) { s.stage = (b.proto && b.proto.stageId) || (b.dsProto && b.dsProto.stage && b.dsProto.stage.id) || '(flat)'; return s; }
    s.html = normHtml(b.html); s.pub = b.pub || ''; s.noPub = !!b.noPub;
    if (b.calc) { s.kind = b.calc.kind; s.inputs = canon(b.calc.inputs || {}); }
    return s;
  }
  function blocksSig(list) {
    return (list || []).map(blkSig).sort((a, b) => a.date.localeCompare(b.date) || a.day - b.day || a.title.localeCompare(b.title));
  }
  function plateSig(p) {
    if (!p) return null;
    const w = {}; Object.keys(p.wells || {}).sort().forEach(k => { w[k] = canon(p.wells[k]); });
    return J({ format: String(p.format), title: p.title || '', wells: w,
      types: (p.types || []).map(t => ({ id: t.id, label: t.label, no: t.no })), groups: p.groups || null });
  }
  function plateDiff(p, q) {
    if (!p || !q) return `review ${p ? p.format + '-well' : 'none'} vs record ${q ? q.format + '-well' : 'none'}`;
    const out = [];
    if (String(p.format) !== String(q.format)) out.push(`format ${p.format} vs ${q.format}`);
    if ((p.title || '') !== (q.title || '')) out.push(`title "${p.title}" vs "${q.title}"`);
    const ws = new Set([...Object.keys(p.wells || {}), ...Object.keys(q.wells || {})]);
    const wd = [...ws].filter(w => J((p.wells || {})[w]) !== J((q.wells || {})[w]));
    if (wd.length) out.push(`${wd.length} wells differ, e.g. ${wd[0]}: ${J((p.wells || {})[wd[0]])} vs ${J((q.wells || {})[wd[0]])}`);
    const ta = J((p.types || []).map(t => [t.id, t.label, t.no])), tb = J((q.types || []).map(t => [t.id, t.label, t.no]));
    if (ta !== tb) out.push(`types ${ta.slice(0, 160)} vs ${tb.slice(0, 160)}`);
    if (J(p.groups || null) !== J(q.groups || null)) out.push('groups differ');
    return out.join('; ') || 'differs';
  }
  function diffBlocks(inv, cs, A, B, la, lb) {
    const a = blocksSig(A), b = blocksSig(B);
    if (a.length !== b.length) { bad(inv, cs, `${la} has ${a.length} steps, ${lb} has ${b.length}: ${la}=[${a.map(x => x.date + ' ' + x.title).join(' | ')}] ${lb}=[${b.map(x => x.date + ' ' + x.title).join(' | ')}]`); return; }
    for (let i = 0; i < a.length; i++) {
      const x = a[i], y = b[i];
      for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
        if (J(x[k]) !== J(y[k])) {
          let d = '';
          if (k === 'inputs') {
            const ks = new Set([...Object.keys(x.inputs || {}), ...Object.keys(y.inputs || {})]);
            d = [...ks].filter(q => J((x.inputs || {})[q]) !== J((y.inputs || {})[q]))
              .map(q => `${q}: ${J((x.inputs || {})[q])} vs ${J((y.inputs || {})[q])}`).join('; ');
          } else d = `${String(J(x[k])).slice(0, 140)} vs ${String(J(y[k])).slice(0, 140)}`;
          bad(inv, cs, `step "${x.title}" (${x.date}) — ${k} differs, ${la} vs ${lb}: ${d}`);
        }
      }
    }
  }
  async function created(fn) {
    const before = new Set(Object.keys(LB.data.experiments || {}));
    fn();
    for (let t = 0; t < 150; t++) {
      const nk = Object.keys(LB.data.experiments || {}).filter(k => !before.has(k));
      if (nk.length) return LB.data.experiments[nk[0]];
      await sleep(60);
    }
    return null;
  }
  function openQuick(key, o) {
    o = o || {};
    openNew(PID, SID);
    el('nm-type').value = key;
    nmUpdateCode(); nmResetSetup(); nmProtos();
    el('nm-date').value = o.date || START;
    if (o.setup) Object.assign(NM_SETUP, o.setup);
    if (o.protos) { NM_PROTOS = o.protos.map(p => { const e = { id: p.id, name: p.name || p.id }; nmLoadStages(e); if (p.off != null) e.off = p.off; return e; }); }
    if (o.echo) { NM_ECHO = o.echo; NM_PLATE = true; if (NM_SETUP && NM_SETUP.format !== undefined) NM_SETUP.format = o.echo.format; }
    if (o.skipWe) NM_SKIPWE = true;
    nmUpdateCode(); nmSetup(); nmProtos(); nmPreview();
  }
  function designFrom(key, o) {
    o = o || {};
    dsOpen({ mode: 'exp', pid: PID, sid: SID, presetKey: key });
    DS.startDate = o.date || START;
    if (o.setup) { Object.assign(DS.setup, o.setup); Object.keys(o.setup).forEach(k => DS.setupTouched[k] = 1); }
    if (o.protos) { DS.protos = o.protos.map(p => { const e = { id: p.id, name: p.name || p.id }; nmLoadStages(e); if (p.off != null) e.off = p.off; return e; }); }
    if (o.echo) { DS.echo = o.echo; DS.plate = true; }
    if (o.skipWe) DS.skipWe = true;
    if (o.layout !== undefined) { DS.layout = o.layout; DS.plate = true; }
    dsSyncMods(DS);
  }
  function previewPlate(D, ps) {
    if (!(D.plate || D.echo)) return null;
    if (typeof dsPlateFor === 'function') return dsPlateFor(D, ps);
    return experimentPlateFor(D.presetKey || '', D.type, ps.setup || D.setup || {}, ps, D.echo || null);
  }
  function echoFixture() {
    const rows = ['[DETAILS]', 'Protocol Name,HB20260924_INV.edr', 'Run Date/Time,2026-10-01 10:00', '',
      'Source Plate Name,Source Well,Destination Plate Name,Destination Well,Transfer Volume,Actual Volume,Sample Name,Destination Concentration,Destination Concentration Units,Transfer Status'];
    ['B2', 'B3', 'B4', 'C2', 'C3', 'C4'].forEach((w, i) => rows.push(`SRC,A${i + 1},DEST1,${w},25,25,CPD-${1 + (i % 3)},${(1e-6 / Math.pow(3, i % 3)).toExponential(3)},M,`));
    rows.push('SRC,P1,DEST1,D2,25,25,,,M,');                         // a DMSO backfill
    rows.push('SRC,A9,DEST1,D3,25,0,CPD-9,1E-06,M,Failed');          // a transfer that never landed
    const res = parseEchoPicklist(rows.join('\n'));
    const dest = res.plates[0];
    const cmp = {}; Object.keys(dest.wells).forEach(w => { const c = dest.wells[w]; if (!c.dmsoOnly && c.compound) cmp[c.compound] = 1; });
    return { dest, format: echoGuessFormat(dest), meta: res.meta || {}, compounds: Object.keys(cmp) };
  }
  function cleanup(e) { if (e) delete LB.data.experiments[e.id]; }

  const KEYS = allPresetKeys();
  const PROTOS = archive ? [{ id: 'gibson' }, { id: 'transfo', off: 1 }] : null;

  // ── I1 preview = record, and I6 (half) nothing dropped on the way ──
  if (run('I1') || run('I6')) {
    const variants = [{ n: 'defaults', o: {} }, { n: 'skip weekends', o: { skipWe: true } }, { n: 'empty plate', o: { layout: 'none' } }];
    if (PROTOS) variants.push({ n: 'protocols + skip weekends', o: { skipWe: true, protos: PROTOS } });
    const manual = { n: 'manual series', o: { setup: { dosing: 'Manual (serial dilution)', compounds: 'INV-A\nINV-B\nINV-C', format: '384' } } };
    const runs1 = [];
    for (const key of KEYS) { for (const v of variants) runs1.push([key, v]); if (presetBase(key) === 'HB') runs1.push([key, manual]); }
    for (const [key, v] of runs1) {
      const cs = `${key} · ${v.n}`;
      designFrom(key, v.o);
      const ps = dsPseudo(DS), pv = previewPlate(DS, ps);
      if (v === manual && !(pv && Object.keys(pv.wells || {}).length)) bad('I1', cs, 'a manual HiBiT series with compounds listed previews an empty plate');
      // I6: wrap the draft and the call so any key nobody reads shows up.
      const readDS = new Set(), readSP = new Set(); let spKeys = [];
      const raw = DS;
      window.DS = new Proxy(raw, { get(t, k) { if (typeof k === 'string') readDS.add(k); return t[k]; } });
      const orig = window.buildExperimentFrom;
      window.buildExperimentFrom = function (sp) {
        spKeys = Object.keys(sp);
        return orig(new Proxy(sp, { get(t, k) { if (typeof k === 'string') readSP.add(k); return t[k]; } }));
      };
      let e;
      try { e = await created(() => dsCreate()); } finally { window.buildExperimentFrom = orig; }
      if (!e) { bad('I1', cs, 'dsCreate made no experiment'); continue; }
      if (run('I1')) {
        tick('I1');
        diffBlocks('I1', cs, ps.blocks.map(b => b.dsProto ? Object.assign({}, b, { proto: null }) : b), e.blocks, 'review', 'record');
        const a = plateSig(pv), b = plateSig(e.plate);
        if (a !== b) bad('I1', cs, `plate differs — ${plateDiff(pv, e.plate)}`);
      }
      if (run('I6')) {
        tick('I6');
        const UI = ['mode', 'step', 'cur', 'editKey', 'setupTouched', 'pid', 'sid', '_at'];   // navigation, not content
        Object.keys(raw).filter(k => !UI.includes(k) && !readDS.has(k))
          .forEach(k => bad('I6', cs, `draft key DS.${k} is never read on the way to the record (value ${String(J(raw[k])).slice(0, 80)})`));
        spKeys.filter(k => !readSP.has(k)).forEach(k => bad('I6', cs, `buildExperimentFrom is handed "${k}" and never reads it`));
      }
      cleanup(e);
    }
    dsClose();
  }

  // ── I2 quick = designer, I8 owned = setup, I9 quick preview dates ──
  if (run('I2') || run('I8') || run('I9')) {
    const variants = [{ n: 'defaults', o: {} }, { n: 'skip weekends', o: { skipWe: true } }];
    if (PROTOS) variants.push({ n: 'protocols', o: { protos: PROTOS } }, { n: 'protocols + skip weekends', o: { protos: PROTOS, skipWe: true } });
    for (const key of KEYS) for (const v of variants) {
      const cs = `${key} · ${v.n}`;
      openQuick(key, v.o);
      // I9 — the dates the preview lists, read off the screen it draws.
      const promised = [...document.querySelectorAll('#nm-preview .nm-pv-row')].map(r => {
        // on screen a date is `1 Oct 2026` (docs/UI.md, 2026-10-21); the record is ISO
        const m = (r.querySelector('.nm-pv-day') || {}).textContent.match(/(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})/);
        return m ? `${m[3]}-${String(['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].indexOf(m[2]) + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}` : null; }).filter(Boolean);
      const A = await created(() => createExperiment());
      closeNew();
      designFrom(key, v.o);
      const B = await created(() => dsCreate());
      dsClose();
      if (!A || !B) { bad('I2', cs, `creation failed — quick ${!!A}, designer ${!!B}`); cleanup(A); cleanup(B); continue; }
      if (run('I2')) {
        tick('I2');
        diffBlocks('I2', cs, A.blocks, B.blocks, 'quick', 'designer');
        for (const k of ['type', 'presetKey', 'plasmids', 'cellLines', 'setup', 'blank', 'startDate', 'protocols'])
          if (J(A[k] || null) !== J(B[k] || null)) bad('I2', cs, `${k}: quick ${String(J(A[k])).slice(0, 120)} vs designer ${String(J(B[k])).slice(0, 120)}`);
        if (plateSig(A.plate) !== plateSig(B.plate)) bad('I2', cs, 'plate differs between quick and designer: ' + plateDiff(A.plate, B.plate));
        // Absolute, not relative: both routes can be wrong the same way.
        const isBlank = !!((LB.data.presets[key] || {}).blank || (EXTRA_PRESET_SEED[key] || {}).blank);
        if (isBlank && !A.blank) bad('I2', cs, 'a Blank experiment from the quick window is not marked blank');
        if (isBlank && !B.blank) bad('I2', cs, 'a Blank experiment from the designer is not marked blank');
      }
      if (run('I9')) {
        tick('I9');
        const got = [...new Set(A.blocks.map(b => b.date))].sort(), want = [...new Set(promised)].sort();
        if (J(got) !== J(want)) bad('I9', cs, `quick preview promised ${want.join(', ')} — created ${got.join(', ')}`);
      }
      if (run('I8')) {
        tick('I8');
        const su = A.setup || {};
        // What the parameters name has to reach the record's own fields — the header, Cmd+K and
        // the prep sheet read these, not the setup. (plasmids:'' passed I2: both routes were wrong.)
        const pl = String(A.plasmids || '').toLowerCase();
        ['donors', 'acceptors', 'plasmid', 'plasmids'].forEach(k => String(su[k] == null ? '' : su[k]).split(/[,;]+/).map(x => x.trim()).filter(Boolean)
          .forEach(n => { if (pl.indexOf(n.toLowerCase()) < 0) bad('I8', cs, `the parameters name plasmid "${n}", the record's plasmids are "${A.plasmids}"`); }));
        if (su.cellLine && !String(A.cellLines || '').trim()) bad('I8', cs, `the parameters name cell line ${su.cellLine}, the record has none`);
        (A.blocks || []).forEach(b => {
          const I = b.calc && b.calc.inputs; if (!I) return;
          // A step marked as on its own plate (the 6-well a NanoBRET is transfected in) is exempt
          // from the plate's format and density — but NOT from the cell line — and it must still be
          // on the plate it was authored on: an own-plate step rescaled to the run's format is the
          // bug (800,000 cells in 2 mL → 4,700 in 30 µL) that flag exists to stop.
          if (b.calc.fmtOwn) {
            const src = (LB.data.presets[key] || {}).blocks || [];
            const t = src.find(x => x.calc && x.calc.fmtOwn && (x.title || '') === (b.tpl && b.tpl.title || b.title || ''));
            if (t && String(t.calc.inputs.format) !== String(I.format))
              bad('I8', cs, `own-plate step "${b.title}" was moved to a ${I.format}-well plate; it was authored on ${t.calc.inputs.format}`);
            if (su.cellLine && I.cellLine != null && I.cellLine !== su.cellLine)
              bad('I8', cs, `step "${b.title}" uses ${I.cellLine}, the parameters say ${su.cellLine}`);
            return;
          }
          if (su.format != null && su.format !== '' && I.format != null && String(I.format) !== String(su.format))
            bad('I8', cs, `step "${b.title}" is on a ${I.format}-well plate, the parameters say ${su.format}`);
          if (su.cellLine && I.cellLine != null && I.cellLine !== su.cellLine)
            bad('I8', cs, `step "${b.title}" uses ${I.cellLine}, the parameters say ${su.cellLine}`);
          if (su.cellsPerWell != null && su.cellsPerWell !== '' && I.cellsPerWell != null && +I.cellsPerWell !== +su.cellsPerWell)
            bad('I8', cs, `step "${b.title}" seeds ${I.cellsPerWell} cells/well, the parameters say ${su.cellsPerWell}`);
        });
      }
      cleanup(A); cleanup(B);
    }
  }

  // ── I3 the handover carries everything ──
  if (run('I3')) {
    const echo = echoFixture();
    const cases = [];
    for (const key of KEYS) cases.push({ key, o: { skipWe: true, setup: {} } });
    const hb = KEYS.find(k => presetBase(k) === 'HB');
    if (hb) cases.push({ key: hb, n: 'echo picklist', o: { echo } });
    if (PROTOS) cases.push({ key: KEYS[0], n: 'protocols', o: { protos: PROTOS, skipWe: true } });
    for (const c of cases) {
      const cs = `${c.key} · ${c.n || 'skip weekends'}`;
      tick('I3');
      // Change one answer the way a person would, so "carried" is tested against a non-default.
      const f = setupFieldsFor(c.key).find(x => x.t === 'num' || x.t === 'number');
      const setup = Object.assign({}, c.o.setup || {});
      if (f) setup[f.f] = (+(setupDefaultsFor(c.key)[f.f]) || 1) * 2 + 1;
      const o = Object.assign({}, c.o, { setup });
      openQuick(c.key, o);
      el('nm-title').value = 'Handover ' + c.key; el('nm-poi').value = 'INV'; nmUpdateCode();
      const A0 = await created(() => createExperiment());
      closeNew();
      // Taken off the notebook before B is made, or B's code is uniqued against it (_2).
      const A = A0 && JSON.parse(JSON.stringify(A0)); cleanup(A0);
      openQuick(c.key, o);
      el('nm-title').value = 'Handover ' + c.key; el('nm-poi').value = 'INV'; nmUpdateCode();
      dsFromQuick();
      const B = await created(() => dsCreate());
      dsClose();
      if (!A || !B) { bad('I3', cs, `creation failed — quick ${!!A}, handed over ${!!B}`); cleanup(A); cleanup(B); continue; }
      diffBlocks('I3', cs, A.blocks, B.blocks, 'quick', 'handed-over');
      for (const k of ['type', 'presetKey', 'title', 'plasmids', 'cellLines', 'setup', 'startDate', 'protocols', 'echoRun', 'blank'])
        if (J(A[k] || null) !== J(B[k] || null)) bad('I3', cs, `${k}: quick ${String(J(A[k])).slice(0, 120)} vs handed-over ${String(J(B[k])).slice(0, 120)}`);
      if (A.code !== B.code) bad('I3', cs, `code: quick ${A.code} vs handed-over ${B.code}`);
      if (plateSig(A.plate) !== plateSig(B.plate)) bad('I3', cs, 'plate differs after the handover');
      if (o.echo) [['quick', A], ['handed-over', B]].forEach(([nm, X]) => {
        Object.keys(o.echo.dest.wells).forEach(w => { const c = o.echo.dest.wells[w];
          if (c.dmsoOnly || !c.compound) return;
          const got = X.plate && X.plate.wells && X.plate.wells[w];
          if (!got || got.compound !== c.compound) bad('I3', cs, `${nm}: the picklist puts ${c.compound} in ${w}, the plate map has ${got ? J(got.compound) : 'nothing'}`); }); });
      cleanup(A); cleanup(B);
    }
  }

  // ── I4 typed = stored ──
  // Two shapes, both through the app's own paths (the add button's line, dsSetupUpd reading the
  // form, dsCalcSet, dsSetWait) — a harness that does the app's syncing for it cannot notice when
  // the app stops doing it:
  //   · every library module, in a design of every type, added and THEN the plate changed in the
  //     parameters before typing (the 110,000-cells frame bug needs the plate to move);
  //   · every module of every preset, where the chain above and the setup's wait tokens exist.
  function typeAll(i, owned) {
    const m = DS.mods[i], C = CALC_KINDS[m.calc.kind], typed = {};
    C.fields.forEach(f => {
      if (owned[f.k] || f.t === 'cellline' || f.t === 'format') return;   // owned: I8; these two rescale on purpose
      if (f.show && !f.show(m.calc.inputs)) return;                        // a box that is not drawn cannot be typed into
      if (f.t === 'lanes' || f.t === 'abs' || f.t === 'gelmap') return;    // sheets and a picture, not one box: labbook_audit L38 types into them
      const cur = m.calc.inputs[f.k];
      let val;
      if (f.t === 'check') val = !cur;
      else if (f.t === 'select') { const o = (f.opts || []).filter(x => String(x) !== String(cur)); if (!o.length) return; val = o[o.length - 1]; }
      else if (f.t === 'txt') val = 'INV-' + f.k;
      else { const n = parseFloat(cur); val = Math.round(((isFinite(n) && n > 0 ? n : 1) * 3 + 7) * 100) / 100; }
      dsCalcSet(i, f.k, (f.t === 'num' || !f.t) ? String(val) : val);
      typed[f.k] = val;
    });
    return typed;
  }
  function checkTyped(cs, C, b, typed, wantWait) {
    Object.keys(typed).forEach(k => {
      const got = b.calc.inputs[k], want = typed[k];
      const same = (typeof want === 'number') ? Math.abs(+got - want) < 1e-9 : String(got) === String(want);
      if (!same) bad('I4', cs, `${C.label} · "${(C.fields.find(f => f.k === k) || {}).lbl || k}": typed ${J(want)}, stored ${J(got)}`);
    });
    if (wantWait != null && +b.waitMin !== wantWait) bad('I4', cs, `wait on "${b.title}": typed ${wantWait} min, stored ${b.waitMin}`);
  }
  function setFormat(fmt) {
    DS.step = 1; dsDraw();
    const n = document.querySelector('#ds-body [data-sf="format"]');
    if (!n) return false;
    if (![...n.options || []].some(o => o.value === fmt)) return false;
    n.value = fmt; dsSetupUpd(); return true;
  }
  if (run('I4')) {
    const specs = STEP_LIBRARY.filter(s => s.calc && CALC_KINDS[s.calc]);
    for (const ty of EXP_TYPES.map(t => t.id)) for (const sp of specs) {
      const cs = `${ty} · ${sp.id}`;
      tick('I4');
      dsOpen({ mode: 'exp', pid: PID, sid: SID });
      dsSetType(ty); DS.startDate = START;
      DS.mods.push(dsSyncMod(dsMod(sp), DS.setup, true));           // the Add button's own line
      const f0 = String(DS.setup.format || '');
      if (f0) setFormat(f0 === '384' ? '96' : '384');                  // the plate moves after the module is in
      DS.step = 3; DS.cur = 0; dsDraw();
      const m = DS.mods[0], C = CALC_KINDS[m.calc.kind];
      const typed = typeAll(0, dsOwned(m.calc.kind, DS.setup || {}, false, m.calc));
      dsSetWait(0, '2 h 15');
      const e = await created(() => dsCreate());
      if (!e) { bad('I4', cs, 'dsCreate made no experiment'); continue; }
      const b = (e.blocks || []).find(x => x.calc && x.calc.kind === m.calc.kind);
      if (!b) bad('I4', cs, 'the created experiment has no step with this calculator');
      else checkTyped(cs, C, b, typed, 135);
      cleanup(e);
    }
    for (const key of KEYS) {
      designFrom(key, {});
      DS.step = 3; DS.cur = 0; dsDraw();
      const typedBy = [];
      DS.mods.forEach((m, i) => {
        DS.cur = i;
        const typed = m.calc && CALC_KINDS[m.calc.kind] ? typeAll(i, dsOwned(m.calc.kind, DS.setup || {}, false, m.calc)) : null;
        dsSetWait(i, String(100 + i) + ' min');
        typedBy.push({ title: m.label, typed, kind: m.calc && m.calc.kind, wait: 100 + i });
      });
      const e = await created(() => dsCreate());
      dsClose();
      if (!e) { bad('I4', key, 'dsCreate made no experiment'); continue; }
      typedBy.forEach(t => {
        tick('I4');
        const hits = (e.blocks || []).filter(b => !b.proto && b.title === t.title);
        if (hits.length !== 1) return;          // regenerated or ambiguous by title: nothing to pin it to
        const b = hits[0];
        if (t.typed && b.calc) checkTyped(`${key} · ${t.title}`, CALC_KINDS[t.kind], b, t.typed, t.wait);
        else if (+b.waitMin !== t.wait) bad('I4', `${key} · ${t.title}`, `wait: typed ${t.wait} min, stored ${b.waitMin}`);
      });
      cleanup(e);
    }
    dsClose();
  }

  // ── I5 shown = stored: prose rendered for editing and written back is unchanged ──
  if (run('I5')) {
    for (const key of KEYS) {
      designFrom(key, {});
      const ps = dsPseudo(DS);
      DS.mods.forEach((m, i) => {
        tick('I5');
        const live = (ps.blocks || []).find(b => b.dsIdx === i);
        const shown = _fillSetupSpans(fillCalc(m.html || '<p></p>', live || { calc: m.calc }, ps), DS.setup);
        const d = document.createElement('div'); d.innerHTML = shown;
        // Through the real write path, not a copy of what it does today.
        const keep = m.html; dsSetHtml(i, d.innerHTML); const back = m.html; m.html = keep;
        if (normHtml(back) !== normHtml(m.html || '<p></p>'))
          bad('I5', `${key} · designer · ${m.label}`, `edit round-trip changes the stored prose: ${normHtml(m.html).slice(0, 90)} → ${normHtml(back).slice(0, 90)}`);
      });
      // The same in a created experiment: what setExpBlockHtml stores from what fillCalc drew.
      const e = await created(() => dsCreate());
      (e && e.blocks || []).forEach(b => {
        if (b.proto || !b.html) return;
        tick('I5');
        const d = document.createElement('div'); d.innerHTML = fillCalc(b.html, b, e);
        const back = _unfillCalc(d.innerHTML);
        if (normHtml(back) !== normHtml(b.html))
          bad('I5', `${key} · experiment · ${b.title}`, `edit round-trip changes the stored prose: ${normHtml(b.html).slice(0, 90)} → ${normHtml(back).slice(0, 90)}`);
      });
      cleanup(e);
    }
    dsClose();
  }

  // ── I7 save as a design, create from the copy: the same experiment ──
  if (run('I7')) {
    for (const key of KEYS) {
      const cs = key;
      tick('I7');
      designFrom(key, {});
      const tpl = dsTemplate(DS); dsClose();
      const tmp = '__INV_' + key.replace(/\W/g, '_');
      tpl.name = 'Invariant copy of ' + key;
      LB.data.presets[tmp] = tpl;
      try {
        const qa = setupFieldsFor(key).map(f => f.f).sort(), qb = setupFieldsFor(tmp).map(f => f.f).sort();
        if (J(qa) !== J(qb)) bad('I7', cs, `the copy asks different questions: [${qa}] vs [${qb}]`);
        openQuick(key, {}); const A = await created(() => createExperiment()); closeNew();
        openQuick(tmp, {}); const B = await created(() => createExperiment()); closeNew();
        if (!A || !B) { bad('I7', cs, 'creation failed'); }
        else {
          diffBlocks('I7', cs, A.blocks, B.blocks, 'preset', 'saved copy');
          for (const k of ['type', 'plasmids', 'cellLines', 'setup', 'blank'])
            if (J(A[k] || null) !== J(B[k] || null)) bad('I7', cs, `${k}: preset ${String(J(A[k])).slice(0, 100)} vs copy ${String(J(B[k])).slice(0, 100)}`);
          if (plateSig(A.plate) !== plateSig(B.plate)) bad('I7', cs, `plate differs — preset ${A.plate ? A.plate.title || A.plate.format : 'none'} vs copy ${B.plate ? B.plate.title || B.plate.format : 'none'}`);
        }
        cleanup(A); cleanup(B);
      } finally { delete LB.data.presets[tmp]; }
    }
  }


  // ── I10 your words stay ──
  if (run('I10')) {
    for (const key of KEYS) await guard('I10', key, async () => {
      tick('I10');
      designFrom(key, {});
      const marks = [];
      DS.mods.forEach((m, i) => { if (!m.html && m.html !== '') return; const mk = 'INV-OWN-' + i; marks.push(mk); dsSetHtml(i, (m.html || '') + '<p>' + mk + '</p>'); });
      const e = await created(() => dsCreate()); dsClose();
      if (!e) { bad('I10', key, 'dsCreate made no experiment'); return; }
      const before = JSON.parse(JSON.stringify(LB.data.presets));
      _rewordFromPresets(before);
      const all = (e.blocks || []).map(b => b.html || '').join(' ');
      marks.forEach(mk => { if (all.indexOf(mk) < 0) bad('I10', key, `prose written in the Designer (${mk}) was replaced by the preset's wording`); });
      const st = expPresetStale(e);
      (st || []).forEach(x => { if (/INV-OWN-/.test(x.b.html || '')) bad('I10', key, `step "${x.b.title}" carries your words and is offered as a preset update`); });
      cleanup(e);
    });
  }

  // ── I11 questions outlive the design ──
  if (run('I11')) {
    for (const key of KEYS) await guard('I11', key, async () => {
      tick('I11');
      designFrom(key, {});
      const tmp = '__INV11_' + key.replace(/\W/g, '_');
      const tpl = dsTemplate(DS); tpl.name = 'I11 ' + key; dsClose();
      LB.data.presets[tmp] = tpl;
      designFrom(tmp, {});
      const e = await created(() => dsCreate()); dsClose();
      if (!e) { delete LB.data.presets[tmp]; bad('I11', key, 'creation failed'); return; }
      const qa = expSetupFields(e).map(f => f.f).join(',');
      delete LB.data.presets[tmp];
      const qb = expSetupFields(e).map(f => f.f).join(',');
      if (qa !== qb) bad('I11', key, `after the design is deleted the run asks [${qb}], it was made with [${qa}]`);
      cleanup(e);
    });
  }

  // ── I12 typing keeps focus ──
  if (run('I12')) {
    const isBox = n => (n.tagName === 'TEXTAREA' || (n.tagName === 'INPUT' && !/^(checkbox|radio|file|button|date)$/.test(n.type)) || n.isContentEditable)
      && !n.disabled && n.offsetParent !== null && !n.closest('.cv');
    for (const key of KEYS) await guard('I12', key, async () => {
      designFrom(key, {});
      const screens = [[0, 0], [1, 0]].concat(DS.mods.map((m, i) => [3, i])).concat([[4, 0]]);
      for (const [step, cur] of screens) {
        DS.step = step; DS.cur = cur; dsDraw();
        const boxes = [...document.querySelectorAll('#ds-body input, #ds-body textarea, #ds-body [contenteditable="true"]')].filter(isBox);
        for (let bi = 0; bi < boxes.length; bi++) {
          const all = [...document.querySelectorAll('#ds-body input, #ds-body textarea, #ds-body [contenteditable="true"]')].filter(isBox);
          const n = all[bi]; if (!n) break;
          tick('I12');
          n.focus();
          if (n.isContentEditable) { n.dispatchEvent(new InputEvent('input', { bubbles: true })); }
          else { const v = n.value; n.value = (n.type === 'number') ? String((parseFloat(v) || 0) + 1) : (v + 'x'); n.dispatchEvent(new Event('input', { bubbles: true })); }
          if (!n.isConnected || document.activeElement !== n)
            bad('I12', `${key} · step ${step + 1}${step === 3 ? ' module ' + (cur + 1) : ''}`, `typing into "${(n.closest('label,.mrow,.ds-fld') || n).textContent.trim().slice(0, 40) || n.placeholder || n.tagName}" took the focus away`);
        }
      }
      dsClose();
    });
  }

  // ── I13 defaults stay ──
  if (run('I13')) {
    const defs = EXP_TYPES.map(t => t.id).concat(Object.keys(EXTRA_PRESET_SEED)).filter(k => LB.data.presets[k]);
    for (const k of defs) await guard('I13', k, async () => {
      tick('I13');
      if (!isDefaultPreset(k)) bad('I13', k, 'a shipped preset is not recognised as a default');
      const origConfirm = window.lbConfirm; window.lbConfirm = () => Promise.resolve(true);
      try { dgDel(k); await sleep(20); } finally { window.lbConfirm = origConfirm; }
      if (!LB.data.presets[k]) { bad('I13', k, 'dgDel deleted a default preset (it would come back on the next load)'); restoreDefaultPreset(k); }
      const host = document.createElement('div'); DS_PF = 'all'; DG_Q = ''; renderDesigner(host);
      const card = [...host.querySelectorAll('.dg-card')].find(c => (c.getAttribute('oncontextmenu') || '').indexOf("'" + k + "'") >= 0);
      if (card && [...card.querySelectorAll('button')].some(b => /^Delete$/.test(b.textContent.trim()))) bad('I13', k, 'the Designer offers Delete on a default');
    });
    await guard('I13', 'duplicate', async () => {
      tick('I13');
      const origPrompt = window.lbPrompt; window.lbPrompt = () => Promise.resolve('INV13 copy');
      const before = new Set(Object.keys(LB.data.presets));
      try { dgDup('NB'); await sleep(30); } finally { window.lbPrompt = origPrompt; }
      const nk = Object.keys(LB.data.presets).filter(k => !before.has(k));
      if (nk.length !== 1) bad('I13', 'duplicate', `dgDup made ${nk.length} presets`);
      nk.forEach(k => { if (isDefaultPreset(k)) bad('I13', 'duplicate', 'the copy of a default is itself a default');
        if (LB.data.presets[k]._seedSig) bad('I13', 'duplicate', 'the copy carries the shipped signature'); delete LB.data.presets[k]; });
    });
  }

  // ── I14 own parameters ──
  if (run('I14')) {
    for (const key of KEYS) await guard('I14', key, async () => {
      tick('I14');
      designFrom(key, {});
      DS.setupAdd = (DS.setupAdd || []).concat([{ f: 'invOwn', t: 'txt', lbl: 'INV own', d: 'INV-DEF', custom: true }]);
      DS.setup.invOwn = 'INV-VAL, "q"';
      if (!dsFields(DS, DS.setup).some(f => f.f === 'invOwn')) bad('I14', key, 'an added parameter is not asked on the parameters screen');
      DS.step = 1; dsDraw();
      if (!document.querySelector('#ds-body [data-sf="invOwn"]')) bad('I14', key, 'the parameters screen draws no box for an added parameter');
      const quoted = !!DS.mods[0];
      if (quoted) {
        // Through the "Insert a parameter" chip, as a person would: the token has to be stored,
        // not the value it showed. (insertHTML stripped the span, so "1:1000" was stored.)
        DS.step = 3; DS.cur = 0; dsDraw();
        const rt = el('ds-rt');
        if (rt) { rt.focus(); const r = document.createRange(); r.selectNodeContents(rt); r.collapse(false);
          getSelection().removeAllRanges(); getSelection().addRange(r); DS_LASTED = 'rt'; dsInsTok(0, 'invOwn');
          if (String(DS.mods[0].html || '').indexOf('{{invOwn}}') < 0) bad('I14', key, 'the Insert-a-parameter chip stored the value, not the {{token}}'); }
        dsSetHtml(0, (DS.mods[0].html || '') + '<p>Own: {{invOwn}}</p>');
      }
      const tpl = dsTemplate(DS);
      const e = await created(() => dsCreate()); dsClose();
      if (!e) { bad('I14', key, 'creation failed'); return; }
      if (e.setup.invOwn !== 'INV-VAL, "q"') bad('I14', key, `the record stores ${J(e.setup.invOwn)}`);
      if (!expSetupFields(e).some(f => f.f === 'invOwn')) bad('I14', key, 'Edit setup on the record does not ask the added parameter');
      const tdiv = document.createElement('div'); tdiv.innerHTML = (e.blocks || []).map(b => b.html || '').join(' ');
      const txt = tdiv.textContent;
      if (quoted && txt.indexOf('Own: INV-VAL') < 0) bad('I14', key, 'a step quoting the parameter does not show its value in the record');
      if (/\{\{invOwn\}\}/.test((e.blocks || []).map(b => b.html || '').join(' '))) bad('I14', key, 'the token leaks into the record unfilled');
      // Changed later through Edit setup, the steps that quote it follow.
      if (quoted) {
        const cf0 = window.lbConfirm; window.lbConfirm = () => Promise.resolve(true);
        try {
          SEL.page = e.id; openSetupEditor(e.id);
          const box = document.querySelector('#es-fields [data-sf="invOwn"]');
          if (!box) bad('I14', key, 'Edit setup draws no box for the added parameter');
          else { box.value = 'INV-NEW'; box.dispatchEvent(new Event('input', { bubbles: true })); applySetupEdit(); await sleep(60);
            const t2 = document.createElement('div'); t2.innerHTML = (e.blocks || []).map(b => b.html || '').join(' ');
            if (t2.textContent.indexOf('Own: INV-NEW') < 0) bad('I14', key, 'changing the parameter in Edit setup does not reach the step that quotes it'); }
        } finally { window.lbConfirm = cf0; try { closeSetupEditor(); } catch (x) {} }
      }
      const tmp = '__INV14_' + key.replace(/\W/g, '_'); tpl.name = 'I14 ' + key; LB.data.presets[tmp] = tpl;
      try { if (!setupFieldsFor(tmp).some(f => f.f === 'invOwn')) bad('I14', key, 'a design saved with the parameter does not ask it'); }
      finally { delete LB.data.presets[tmp]; }
      cleanup(e);
    });
  }

  // ── I15 replicates ──
  if (run('I15')) {
    const cases15 = ['HB', 'CTG', 'NB', 'BLANK'].filter(k => LB.data.presets[k]).map(k => [k, {}]);
    if (PROTOS) cases15.push(['HB', { protos: PROTOS }]);   // each run is built asynchronously
    for (const [key, o15] of cases15) await guard('I15', key + (o15.protos ? ' + protocols' : ''), async () => {
      tick('I15');
      designFrom(key, o15); DS.reps = 3; DS.repGap = 7;
      const before = new Set(Object.keys(LB.data.experiments));
      dsCreate();
      let got = [];
      for (let t = 0; t < 300 && got.length < 3; t++) { await sleep(40); got = Object.keys(LB.data.experiments).filter(k => !before.has(k)).map(k => LB.data.experiments[k]); }
      if (got.length !== 3) { bad('I15', key, `asked for 3 replicates, made ${got.length}`); got.forEach(cleanup); return; }
      got.sort((a, b) => (a.repIndex || 0) - (b.repIndex || 0));
      const g = got[0].repGroup;
      if (!g || got.some(x => x.repGroup !== g)) bad('I15', key, 'the replicates are not one linked set');
      if (J(got.map(x => x.repIndex)) !== J([1, 2, 3])) bad('I15', key, `replicate indices ${J(got.map(x => x.repIndex))}`);
      if (new Set(got.map(x => x.code)).size !== 3) bad('I15', key, `codes are not distinct: ${got.map(x => x.code)}`);
      got.forEach((x, i) => { if (x.startDate !== addDays(START, 7 * i)) bad('I15', key, `replicate ${i + 1} starts ${x.startDate}, expected ${addDays(START, 7 * i)}`);
        const first = [...(x.blocks || [])].map(b => b.date).sort()[0];
        if (first && first < x.startDate) bad('I15', key, `replicate ${i + 1} has a step before its own start`); });
      if (DS) { bad('I15', key, 'the Designer is still open after the set was made'); dsClose(); }
      got.forEach(cleanup);
    });
  }

  // ── I16 answers typed on the parameters screen are the answers stored ──
  if (run('I16')) {
    for (const key of KEYS) await guard('I16', key, async () => {
      designFrom(key, {});
      DS.setupAdd = (DS.setupAdd || []).concat([{ f: 'invList', t: 'list', lbl: 'INV list', d: '', custom: true }]);
      DS.step = 1; dsDraw();
      const want = {}, done = new Set();
      for (let guardN = 0; guardN < 60; guardN++) {
        const n = [...document.querySelectorAll('#ds-body [data-sf]')].find(x => !done.has(x.getAttribute('data-sf')));
        if (!n) break;
        const k = n.getAttribute('data-sf'); done.add(k);
        const f = dsFields(DS).find(x => x.f === k);
        if (!f || f.t === 'format' || f.t === 'cellline') continue;   // side effects are the point of those two
        tick('I16');
        if (n.type === 'checkbox') { n.checked = !n.checked; want[k] = n.checked; n.dispatchEvent(new Event('change', { bubbles: true })); }
        else if (n.tagName === 'SELECT') { const o = n.options[n.options.length - 1]; n.value = o.value; want[k] = o.value; n.dispatchEvent(new Event('change', { bubbles: true })); }
        else if (n.tagName === 'TEXTAREA') { n.value = 'INV-A\nINV-B'; want[k] = n.value; n.dispatchEvent(new Event('input', { bubbles: true })); }
        else if (n.type === 'number') { const v = 7 + done.size; n.value = String(v); want[k] = v; n.dispatchEvent(new Event('input', { bubbles: true })); }
        else { n.value = 'INV-' + k; want[k] = n.value; n.dispatchEvent(new Event('input', { bubbles: true })); }
        if (String(DS.setup[k]) !== String(want[k])) bad('I16', key, `parameter "${k}" typed as ${J(want[k])}, the draft holds ${J(DS.setup[k])} until something else is touched`);
      }
      const e = await created(() => dsCreate()); dsClose();
      if (!e) { bad('I16', key, 'creation failed'); return; }
      Object.keys(want).forEach(k => {
        if (!expSetupFields(e, e.setup).some(f => f.f === k)) return;   // a later answer made it not asked
        if (String(e.setup[k]) !== String(want[k])) bad('I16', key, `parameter "${k}" typed as ${J(want[k])}, stored as ${J(e.setup[k])}`);
      });
      cleanup(e);
    });
  }

  // ── I17 every setup form: focus kept, typed = held ──
  if (run('I17')) {
    async function typeInto(hostSel, cs, tag, hold) {
      const want = {}, done = new Set();
      for (let g = 0; g < 60; g++) {
        const host = document.querySelector(hostSel); if (!host) { bad('I17', cs, `${tag}: no form`); return; }
        const n = [...host.querySelectorAll('[data-sf]')].find(x => !done.has(x.getAttribute('data-sf')) && x.offsetParent !== null);
        if (!n) break;
        const k = n.getAttribute('data-sf'); done.add(k);
        if (k === 'format' || k === 'cellLine') continue;
        tick('I17');
        if (n.type === 'checkbox') { n.checked = !n.checked; want[k] = n.checked; n.dispatchEvent(new Event('change', { bubbles: true })); continue; }
        if (n.tagName === 'SELECT') { const o = n.options[n.options.length - 1]; n.value = o.value; want[k] = o.value; n.dispatchEvent(new Event('change', { bubbles: true })); continue; }
        n.focus();
        if (n.tagName === 'TEXTAREA') { n.value = 'INV-A\nINV-B'; want[k] = n.value; }
        else if (n.type === 'number') { const v = 5 + done.size; n.value = String(v); want[k] = v; }
        else { n.value = 'INV-' + k; want[k] = n.value; }
        n.dispatchEvent(new Event('input', { bubbles: true }));
        if (!n.isConnected || document.activeElement !== n) bad('I17', cs, `${tag}: typing into "${k}" took the focus away`);
        // Checked at once, not only at the end: a later box re-reading the whole form hides a box
        // that never stored itself — which is exactly what hid the preset editor's list fields.
        const now = hold();
        if (String(now[k]) !== String(want[k])) bad('I17', cs, `${tag}: "${k}" typed as ${J(want[k])}, the form holds ${J(now[k])} until something else is touched`);
      }
      const st = hold();
      Object.keys(want).forEach(k => { if (!document.querySelector(`${hostSel} [data-sf="${k}"]`)) return;
        if (String(st[k]) !== String(want[k])) bad('I17', cs, `${tag}: "${k}" typed as ${J(want[k])}, the form holds ${J(st[k])}`); });
    }
    for (const key of KEYS) await guard('I17', key, async () => {
      openQuick(key, {}); nmSetup();
      await typeInto('#nm-setup', key, 'quick window', () => NM_SETUP || {});
      closeNew();
      // Designs are edited in the Designer only (the older preset editor was retired 2026-09-26).
      dsOpen({ mode: 'preset', presetKey: key }); DS.step = 1; dsDraw();
      await typeInto('#ds-body', key, 'Designer (editing the design)', () => (DS && DS.setup) || {});
      dsClose();
      openQuick(key, {}); const e = await created(() => createExperiment()); closeNew();
      if (e) { openSetupEditor(e.id);
        if (el('es-modal').classList.contains('open')) await typeInto('#es-fields', key, 'Edit setup', () => ES_SETUP || {});
        closeSetupEditor(); cleanup(e); }
    });
  }

  // ── I19 experiment → preset → experiment ──
  if (run('I19')) {
    for (const key of KEYS) await guard('I19', key, async () => {
      tick('I19');
      designFrom(key, {});
      DS.setupAdd = (DS.setupAdd || []).concat([{ f: 'invOwn', t: 'txt', lbl: 'INV own', d: 'INV-DEF', custom: true }]);
      DS.setup.invOwn = 'INV-19';
      if (DS.mods[0]) dsSetHtml(0, (DS.mods[0].html || '') + '<p>Own: {{invOwn}}</p>');
      const A = await created(() => dsCreate()); dsClose();
      if (!A) { bad('I19', key, 'creation failed'); return; }
      const pr0 = window.lbPrompt, before = new Set(Object.keys(LB.data.presets));
      window.lbPrompt = () => Promise.resolve('INV19 ' + key);
      try { saveExpAsPreset(A.id); await sleep(40); } finally { window.lbPrompt = pr0; }
      const nk = Object.keys(LB.data.presets).find(k => !before.has(k));
      if (!nk) { bad('I19', key, 'saveExpAsPreset made no preset'); cleanup(A); return; }
      try {
        const qa = expSetupFields(A).map(f => f.f).sort().join(','), qb = setupFieldsFor(nk).map(f => f.f).sort().join(',');
        if (qa !== qb) bad('I19', key, `the preset asks [${qb}], the experiment was asked [${qa}]`);
        if (!!A.blank !== !!LB.data.presets[nk].blank) bad('I19', key, 'the preset lost what kind of page it is (blank)');
        designFrom(nk, {});
        const B = await created(() => dsCreate()); dsClose();
        if (!B) bad('I19', key, 'creation from the saved preset failed');
        else {
          diffBlocks('I19', key, A.blocks, B.blocks, 'experiment', 'from its preset');
          if (J(A.setup) !== J(B.setup)) bad('I19', key, `setup: ${String(J(A.setup)).slice(0, 140)} vs ${String(J(B.setup)).slice(0, 140)}`);
          if (plateSig(A.plate) !== plateSig(B.plate)) bad('I19', key, `plate differs — ${plateDiff(A.plate, B.plate)}`);
          cleanup(B);
        }
      } finally { delete LB.data.presets[nk]; cleanup(A); }
    });
  }

  // ── I20 open a design, save it untouched: nothing changes ──
  if (run('I20')) {
    const pdiff = (a, b, path, out) => { if (J(a) === J(b)) return out;
      if (a && b && typeof a === 'object' && typeof b === 'object') { new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => pdiff(a[k], b[k], path + '.' + k, out)); return out; }
      out.push(`${path}: ${String(J(a)).slice(0, 80)} → ${String(J(b)).slice(0, 80)}`); return out; };
    for (const k of KEYS) await guard('I20', k, async () => {
      const key = '__INV20_' + k.replace(/\W/g, '_'), orig = JSON.parse(JSON.stringify(LB.data.presets[k])); delete orig._seedSig;
      try {
        tick('I20');
        LB.data.presets[key] = JSON.parse(JSON.stringify(orig));
        dsOpen({ mode: 'preset', presetKey: key }); dsSavePreset(true); await sleep(10);
        pdiff(orig, JSON.parse(JSON.stringify(LB.data.presets[key])), 'preset', []).forEach(d => bad('I20', k, `Designer, saved untouched: ${d}`));
      } finally { delete LB.data.presets[key]; try { dsClose(); closePresetEditor(); } catch (x) {} }
    });
  }

  // ── I21 a lytic read ends the well: every readout starts from the same volume ──
  if (run('I21')) {
    for (const key of KEYS) await guard('I21', key, async () => {
      tick('I21');
      designFrom(key, {});
      const reads = dsChain(dsPseudo(DS)).filter(x => x.b.calc && VOL_TERMINAL[x.b.calc.kind]);
      dsClose();
      const b0 = reads.length ? reads[0].before : null;
      reads.forEach(x => { if (x.before !== b0) bad('I21', key, `readout "${x.b.title}" starts from ${x.before} µL; the first readout started from ${b0} µL — a read went into wells another read had already lysed`); });
    });
  }

  // ── I22 the Designer's step text follows its calculator as it is typed ──
  if (run('I22')) {
    for (const key of KEYS) await guard('I22', key, async () => {
      designFrom(key, {});
      DS.step = 3;
      for (let i = 0; i < DS.mods.length; i++) {
        const m = DS.mods[i]; if (!m.calc || !CALC_KINDS[m.calc.kind] || !/\{\{c\./.test(m.html || '')) continue;
        DS.cur = i; dsDraw();
        const inputs = [...document.querySelectorAll('.ds-calc .cc-inputs input[type="number"]:not([disabled])')];
        for (const inp of inputs) {
          tick('I22');
          const v0 = +inp.value || 0; inp.value = String(Math.round((v0 || 10) * 1.7 + 3)); inp.dispatchEvent(new Event('input', { bubbles: true }));
          const ps = dsPseudo(DS); const live = ps.blocks.find(b => b.dsIdx === i);
          const vals = calcValuesChained(live, ps) || {};
          [...document.querySelectorAll('#ds-rt span.cv[data-c]')].forEach(sp => {
            const k = sp.getAttribute('data-c'); if (k === 'wait') return;
            const want = vals[k] == null ? '—' : String(vals[k]).replace(/<[^>]+>/g, '');
            if (sp.textContent !== want) bad('I22', key, `"${m.label}": typed into "${inp.closest('label') && inp.closest('label').innerText.split('\n')[0]}", the text still says ${k}=${sp.textContent}, the calculator says ${want}`);
          });
        }
      }
      dsClose();
    });
  }

  // ── I23 what each step leaves is what the next starts from, Review and record alike ──
  if (run('I23')) {
    for (const key of KEYS) await guard('I23', key, async () => {
      designFrom(key, {});
      // A step with no volume calculator that says it adds 7 µL, dropped in after the first step
      // that puts liquid in the well.
      const ch0 = dsChain(dsPseudo(DS)); const first = ch0.findIndex(x => x.add > 0);
      if (first < 0) { dsClose(); return; }
      tick('I23');
      const at = ch0[first].b.dsIdx + 1;
      const extra = dsMod({ title: 'INV adds 7', html: '<p>add 7 µL</p>' }); extra.addUL = 7; DS.mods.splice(at, 0, extra);
      const ps = dsPseudo(DS), ch = dsChain(ps);
      const ix = ch.findIndex(x => x.b.title === 'INV adds 7');
      if (ix < 0 || Math.abs(ch[ix].add - 7) > 1e-9) bad('I23', key, `a step that says it adds 7 µL adds ${ix < 0 ? 'nothing (not in the chain)' : ch[ix].add} in the Review`);
      for (let j = 1; j < ch.length; j++) {
        const prev = ch[j - 1], cur = ch[j];
        const expect = (prev.b.calc && VOL_TERMINAL[prev.b.calc.kind]) ? prev.before : prev.after;
        const k = cur.b.calc && cur.b.calc.kind;
        if (k && (CHAINED_INPUTS[k] || []).length && !(cur.b.calc.own || {})[CHAINED_INPUTS[k][0]] && expect > 0 && cur.before !== expect)
          bad('I23', key, `"${cur.b.title}" starts from ${cur.before} µL; the step above leaves ${expect} µL`);
      }
      const review = ch.map(x => x.b.title + ':' + x.after);
      const e = await created(() => dsCreate());
      if (!e) { bad('I23', key, 'the design did not create an experiment'); return; }
      const rec = dsChain(e).map(x => x.b.title + ':' + x.after);
      if (JSON.stringify(rec) !== JSON.stringify(review)) bad('I23', key, `the record's well volumes are not the Review's: record ${rec.join(' · ')} / review ${review.join(' · ')}`);
    });
  }

  // ── I29 the volume table adds up, as it is drawn ──
  // The Review's "What is in the well" listed only the steps that ADD, so the Endurazine step that
  // replaces the medium (100 → 90 µL) was missing and the compounds after it read "+10 µL, 100 µL"
  // under a 100 µL line; the transfection that replaced the seeding medium read "+25 µL". Read off
  // the DOM, every row is checked against the total drawn before it, for every design and every
  // pair or triple of volume-changing library modules.
  if (run('I29')) {
    // a volume of 1,000 µL or more is drawn with its thousands comma: "2,002 µL" is 2002, not 2 (the first 6-well spike, PR_TURBOID, read 2 + 501 as "is not 2")
    const num = t => { const m = String(t).replace(/(\d),(?=\d{3}(?!\d))/g, '$1').match(/-?\d+(?:\.\d+)?/); return m ? parseFloat(m[0]) : NaN; };
    const audit = (cs) => {
      const ps = dsPseudo(DS), ch = dsChain(ps);
      const box = document.createElement('div'); box.innerHTML = dsChainHtml(DS, ps, ch);
      const rows = [...box.querySelectorAll('.ds-crow')];
      const should = ch.filter(x => x.add > 0 || x.set).length;
      tick('I29');
      if (rows.length !== should) bad('I29', cs, `${should} steps change the well and the table draws ${rows.length}`);
      // every step that puts something in the well is named, whatever it does to the total
      ch.filter(x => x.add > 0 || x.set).forEach(x => { if (!rows.some(r => r.querySelector('.n').textContent === (x.b.title || '\u2014'))) bad('I29', cs, `"${x.b.title}" changes the well and is not in the table`); });
      let run = 0;
      rows.forEach(r => {
        const name = r.querySelector('.n').textContent, v = r.querySelector('.v').textContent, t = r.querySelector('.t').textContent;
        const note = (r.querySelector('.note') || {}).textContent || '', term = /^\(/.test(t), tot = num(t);
        if (!(tot > 0)) { bad('I29', cs, `"${name}" ends with "${t}"`); return; }
        if (/replaces/.test(v)) { if (!/Aspirates|^$/.test(note) && note) bad('I29', cs, `"${name}" replaces the medium and says "${note}"`); run = tot; return; }
        let base = run;
        const fr = note.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').match(/Starts from (\d+(?:\.\d+)?)/); if (fr) base = parseFloat(fr[1]);
        if (Math.abs(base + num(v) - tot) > (tot >= 100 ? 0.55 : 0.26)) bad('I29', cs, `"${name}": ${nfmt(base)} + ${num(v)} is not ${tot} — the table says ${v} → ${t} under a total of ${run}${note ? ' (' + note + ')' : ''}`);
        if (term && !/own copy/.test(note)) bad('I29', cs, `"${name}" is a read on its own copy and does not say so`);
        if (!term) run = tot;
      });
    };
    for (const key of KEYS) await guard('I29', key, async () => { designFrom(key, {}); audit(key); dsClose(); });
    // Library modules, composed by hand: a seeding, then each one, then each ordered pair of the ones that move the volume.
    const seed = STEP_LIBRARY.find(sp => sp.id === 'lib:seed');
    const vol = STEP_LIBRARY.filter(sp => sp.calc && CALC_KINDS[sp.calc] && (VOL_ADD[sp.calc] || sp.calc === 'mixparts'));
    const seqs = [];
    STEP_LIBRARY.forEach(sp => seqs.push([seed, sp]));
    vol.forEach(a => vol.forEach(b => seqs.push([seed, a, b])));
    for (const sq of seqs) await guard('I29', sq.map(x => x.id).join(' → '), async () => {
      dsOpen({ mode: 'exp', pid: PID, sid: SID }); DS.startDate = START;
      sq.forEach(sp => DS.mods.push(dsSyncMod(dsMod(sp), DS.setup, true)));
      audit(sq.map(x => x.id).join(' → ')); dsClose();
    });
  }

  // ── I24 the Review's plate map can be edited, and the edit is the plate created ──
  if (run('I24')) {
    for (const key of KEYS) await guard('I24', key, async () => {
      designFrom(key, {});
      if (!DS.plate) { dsClose(); return; }
      DS.step = 4; dsDraw();
      const pl0 = dsPlateFor(DS, dsPseudo(DS)); if (!pl0) { dsClose(); return; }
      tick('I24');
      const btn = [...document.querySelectorAll('.ds-plate button')].find(b => /openPlateEditor/.test(b.getAttribute('onclick') || ''));
      if (!btn) { bad('I24', key, 'the Review draws a plate with no Edit button'); dsClose(); return; }
      const lbToast0 = window.toast; let said = ''; window.toast = t => { said = String(t); };
      btn.click(); window.toast = lbToast0;
      const open = document.getElementById('plate-modal').classList.contains('open');
      if (!open) { bad('I24', key, `Edit on the Review's plate did not open the editor${said ? ` ("${said}")` : ''}`); dsClose(); return; }
      const p = plCur(); p.title = 'INV edited on the Review'; platePersist(PL.key); closePlateEditor();
      const shown = dsPlateFor(DS, dsPseudo(DS));
      if (!shown || shown.title !== 'INV edited on the Review') bad('I24', key, 'an edit made on the Review is not the plate the Review then shows');
      const e = await created(() => dsCreate());
      if (!e) { bad('I24', key, 'the design did not create an experiment'); return; }
      if (!e.plate || e.plate.title !== 'INV edited on the Review') bad('I24', key, `the experiment was created with ${e.plate ? 'a different plate' : 'no plate'} than the one edited on the Review`);
    });
  }

  // ── I25 moving a day moves every step on it ──
  if (run('I25')) {
    const lbPrompt0 = window.lbPrompt, lbChoose0 = window.lbChoose;
    for (const key of KEYS) for (const ans of ['all', 'one']) await guard('I25', key + ' / ' + ans, async () => {
      openQuick(key, {});
      const e = await created(() => createExperiment()); closeNew();
      if (!e) { bad('I25', key, 'the quick window did not create an experiment'); return; }
      const dates = [...new Set((e.blocks || []).map(b => b.date).filter(Boolean))].sort();
      // A day with company, so there are siblings to leave behind; else any day.
      const day = dates.find(d => e.blocks.filter(b => b.date === d).length > 1) || dates[0];
      if (!day) return;
      tick('I25');
      const before = {}; e.blocks.forEach(b => { before[b.id] = b.date; });
      const nd = addDays(day, 2);
      window.lbPrompt = () => Promise.resolve(nd);
      window.lbChoose = () => Promise.resolve(ans);
      setDayDate(e.id, day);
      await sleep(80);
      window.lbPrompt = lbPrompt0; window.lbChoose = lbChoose0;
      e.blocks.forEach(b => {
        const was = before[b.id];
        const want = was === day ? nd : (was > day && ans === 'all') ? addDays(was, 2) : was;
        if (b.date !== want) bad('I25', key + ' / ' + ans, `"${b.title}" was on ${was}; moving ${day} to ${nd} (${ans === 'all' ? 'and the rest' : 'this day only'}) left it on ${b.date}, not ${want}`);
      });
      // And one step on its own moves alone.
      const one = e.blocks.find(b => b.date === nd), sib = e.blocks.filter(b => b.date === nd && b !== one);
      if (one) {
        window.lbChoose = () => Promise.resolve('one');
        setBlockDate(one.id, addDays(nd, 1), false, e.id);
        await sleep(50);
        window.lbChoose = lbChoose0;
        if (one.date !== addDays(nd, 1)) bad('I25', key, `"Change the date" on one step did not move it`);
        sib.forEach(b => { if (b.date !== nd) bad('I25', key, `moving one step also moved "${b.title}"`); });
      }
    });
  }

  // ── I26 the code the window proposes ──
  if (run('I26')) {
    for (const key of KEYS) for (const poi of ['', 'BRD4']) await guard('I26', key + ' / poi=' + (poi || 'none'), async () => {
      openQuick(key, {});
      const type = presetBase(key); el('nm-poi').value = poi; nmUpdateCode();
      const code = el('nm-code').value, d = dateCompact(el('nm-date').value), pr = projPrefix(projById(NM_TARGET.pid));
      closeNew();
      tick('I26');
      const want = pr + '_' + (type === 'D2B' ? ((poi ? poi + '_' : '') + 'D2B_' + d) : (presetCodeTag(key) + d + (poi ? '_' + poi : '')));   // a curated preset may name its own letters (TC on KD); the type stays
      if (code !== want) bad('I26', key + ' / poi=' + (poi || 'none'), `proposed "${code}", expected "${want}"`);
    });
  }

  // ── I27 a signature does not depend on the order of the keys ──
  if (run('I27')) {
    const sortKeys = v => Array.isArray(v) ? v.map(sortKeys) : (v && typeof v === 'object') ? Object.keys(v).sort().reduce((o, k) => { o[k] = sortKeys(v[k]); return o; }, {}) : v;
    // the designs: the same record alphabetised (the cloud's answer) is not an edit; an old-style stamp still matches; a real change still reads as one
    for (const key of KEYS) await guard('I27', 'design ' + key, async () => {
      if (!isDefaultPreset(key) || !LB.data.presets[key]) return;
      const orig = JSON.parse(JSON.stringify(LB.data.presets[key]));
      try {
        const a = JSON.parse(JSON.stringify(orig)); a._seedSig = _presetSig(a); LB.data.presets[key] = sortKeys(a); tick('I27');
        if (presetEdited(key)) bad('I27', 'design ' + key, 'a default design whose keys were alphabetised reads "edited"');
        const b = JSON.parse(JSON.stringify(orig)); b.blocks.forEach(x => { if (x.calc && x.calc.inputs) delete x.calc.inputs.minVolUL; });
        b._seedSig = JSON.stringify([b.title, b.setup || null, b.blocks]);            // a stamp written the old way, in insertion order
        const sb = sortKeys(b); sb._seedSig = b._seedSig; LB.data.presets[key] = sb; tick('I27');
        if (presetEdited(key)) bad('I27', 'design ' + key, 'a stamp written before signatures were canonical makes an untouched design read "edited"');
        const c = JSON.parse(JSON.stringify(orig)); c._seedSig = _presetSig(c); c.blocks[0].title += ' (mine)'; LB.data.presets[key] = sortKeys(c); tick('I27');
        if (!presetEdited(key)) bad('I27', 'design ' + key, 'a real change to a step no longer reads "edited"');
      } finally { LB.data.presets[key] = orig; }
    });
    // Methods: a hand-written paragraph is not stale because the keys moved; it is when the record did
    for (const key of KEYS) await guard('I27', 'methods ' + key, async () => {
      openQuick(key, {}); const e = await created(() => createExperiment()); closeNew(); if (!e) { bad('I27', 'methods ' + key, 'no experiment was made'); return; }
      try {
        e.pubEdited = true; e.pubReady = '<p>my own wording</p>'; e.pubSrcSig = _pubSourceSig(e);
        const same = sortKeys(JSON.parse(JSON.stringify(e))); LB.data.experiments[e.id] = same; tick('I27');
        if (pubIsStale(same)) bad('I27', 'methods ' + key, 'a hand-written paragraph reads stale after the record\'s keys were reordered, with nothing changed');
        same.aim = 'changed after the paragraph was written';
        if (!pubIsStale(same)) bad('I27', 'methods ' + key, 'a changed record no longer makes the hand-written paragraph stale');
      } finally { cleanup(e); }
    });
  }

  // ── I28 a layout built from absurd setup numbers still lies on the plate ──
  if (run('I28')) {
    await guard('I28', 'layouts', async () => {
      for (const L of PLATE_LAYOUTS) for (const o of [{}, { nConc: 99, nReps: 99, nCompounds: 999, nPoints: 99 }, { nConc: 15, nReps: 16, nCompounds: 12 }, { nConc: 1, nReps: 1, nCompounds: 1 }]) {
        tick('I28');
        let p; try { p = L.build(Object.assign({}, o)); } catch (e) { bad('I28', L.id, 'build threw for ' + J(o) + ': ' + e.message); continue; }
        const off = Object.keys(p.wells || {}).filter(id => !wellRC(id));
        if (off.length) bad('I28', L.id, `${J(o)} draws ${off.length} wells that are not on the plate (${off.slice(0, 3).join(', ')})`);
        try { plateSummary(p); } catch (e) { bad('I28', L.id, 'the summary threw for ' + J(o) + ': ' + e.message); }
      }
    });
  }

  // ── I30 a live paragraph is built when read, never stored ──
  if (run('I30')) {
    for (const key of KEYS.slice(0, 3)) await guard('I30', key, async () => {
      openQuick(key, {}); const e = await created(() => createExperiment()); closeNew(); if (!e) { bad('I30', key, 'no experiment was made'); return; }
      try {
        tick('I30');
        if (e.pubEdited !== false) bad('I30', key, 'a new experiment is not live (pubEdited=' + J(e.pubEdited) + ')');
        if ('pubReady' in e || 'pubSrcSig' in e) bad('I30', key, 'a new experiment stores a copy of the paragraph it builds when read');
        if (!/Methods|Run/.test(pubText(e))) bad('I30', key, 'a live experiment has no paragraph to read');
        // Refresh hands a live one back live
        e.pubReady = '<p>old copy</p>'; e.pubSrcSig = 'x'; refreshMethods(e.id); tick('I30');
        if (e.pubReady != null || e.pubSrcSig != null) bad('I30', key, 'Refresh left a stored copy on a live experiment');
        // the load-time pass strips the copies already in a notebook, and only those
        e.pubEdited = false; e.pubReady = '<p>stale</p>'; e.pubSrcSig = 'x'; _pubMigrate(); tick('I30');
        if (e.pubReady != null || e.pubSrcSig != null) bad('I30', key, 'the load-time pass left a stored copy on a live experiment');
        delete e.pubEdited; e.pubReady = '<p>stale</p>'; _pubMigrate();
        if (e.pubEdited !== false || e.pubReady != null) bad('I30', key, 'an experiment from before the live paragraph keeps its stale copy');
        e.pubEdited = true; e.pubReady = '<p>my own wording</p>'; e.pubSrcSig = _pubSourceSig(e); _pubMigrate(); tick('I30');
        if (e.pubReady !== '<p>my own wording</p>' || !e.pubSrcSig) bad('I30', key, 'wording a person wrote was dropped by the load-time pass');
        if (pubText(e) !== '<p>my own wording</p>') bad('I30', key, 'a hand-written paragraph is not what is read');
        // a toggled option drops the wording and the copy together
        pubToggle(e.id, 'methods'); tick('I30');
        if (e.pubEdited || e.pubReady != null) bad('I30', key, 'toggling an option left the old wording stored');
      } finally { cleanup(e); }
    });
  }

  // ── I31 Paste the read: a button on the read step, the grid on the plate, the card in colour ──
  if (run('I31')) {
    const grid = (R, C) => Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => r * C + c + 1).join('\t')).join('\n');
    const prompt0 = window.lbPromptBig, confirm0 = window.lbConfirm, toast0 = window.toast;
    let said = '', asked = 0, text = '', yes = true;
    window.lbPromptBig = () => Promise.resolve(text);
    window.lbConfirm = () => { asked++; return Promise.resolve(yes); };
    window.toast = m => { said = String(m); };
    let readSteps = 0;
    try {
      for (const key of KEYS) await guard('I31', key, async () => {
        openQuick(key, {}); const e = await created(() => createExperiment()); closeNew(); if (!e) return;
        try {
          for (const b of e.blocks || []) {
            const html = benchRowHtml(e, b, {}), has = /pasteTheRead\(/.test(html), want = isReadStep(b) && expPlateList(e).length > 0;
            tick('I31');
            if (has !== want) bad('I31', key, `"${b.title}" ${want ? 'is a read step and has no Paste the read' : 'is not a read step and offers Paste the read'}`);
            if (want) readSteps++;
          }
        } finally { cleanup(e); }
      });
      if (!readSteps) bad('I31', 'designs', 'no design has a read step with a plate: the check saw nothing');
      for (const key of KEYS.slice(0, 2)) await guard('I31', 'paste ' + key, async () => {
        openQuick(key, {}); const e = await created(() => createExperiment()); closeNew(); if (!e || !e.plate) { cleanup(e); return; }
        try {
          const pk = 'exp:' + e.id, p = e.plate, d = plateDims(p); said = ''; asked = 0; yes = true;
          text = grid(d.r, d.c); plPasteValues(pk); await sleep(200); tick('I31');
          const v = p.values && p.values.data;
          if (!v || Object.keys(v).length !== d.r * d.c) bad('I31', key, 'the grid did not land on the plate: ' + (v ? Object.keys(v).length : 0) + ' values of ' + d.r * d.c);
          else if (v.A1 !== 1 || v.A2 !== 2 || v[PLATE_ROWS.charAt(d.r - 1) + d.c] !== d.r * d.c) bad('I31', key, 'values are in the wrong wells (A1=' + v.A1 + ', A2=' + v.A2 + ')');
          if (asked) bad('I31', key, 'a first paste asked to replace something');
          const card = platePreviewHtml(p, pk);
          if (!/plate-vals/.test(card) || !/pl-vals/.test(card)) bad('I31', key, 'the card shows no Layout/Values toggle or legend once a read is pasted');
          if (!/background:rgb\(/.test(card)) bad('I31', key, 'the card is not coloured by the reader values');
          plvToggle(pk); tick('I31');
          if (/pl-vals-sc/.test(platePreviewHtml(p, pk)) || /background:rgb\(/.test(platePreviewHtml(p, pk))) bad('I31', key, 'Layout still shows the reader values');
          plvToggle(pk);
          // a recorded read is not replaced unless asked
          yes = false; asked = 0; text = grid(d.r, d.c).replace(/\d+/g, '999'); plPasteValues(pk); await sleep(200);
          if (!asked) bad('I31', key, 'a second paste did not ask before replacing a recorded read');
          if (p.values.data.A1 !== 1) bad('I31', key, 'a declined replace changed the recorded values');
          // Clear on the card acts on this card's plate, asks first, and a No keeps the read
          if (!card.includes("plClearValues('" + pk + "')")) bad('I31', key, 'the card legend\'s Clear is not tied to this plate');
          yes = false; plClearValues(pk); await sleep(150); tick('I31');
          if (!p.values) bad('I31', key, 'Clear removed a recorded read after the answer was No');
          yes = true; plClearValues(pk); await sleep(150);
          if (p.values) bad('I31', key, 'Clear did not remove the read after Yes');
          // a bigger grid than the plate says so
          delete p.values; yes = true; said = ''; text = grid(d.r * 2, d.c * 2); plPasteValues(pk); await sleep(200); tick('I31');
          if (!/outside/.test(said)) bad('I31', key, 'a grid bigger than the plate did not say it left numbers out: "' + said + '"');
          if (Object.keys((p.values || {}).data || {}).length !== d.r * d.c) bad('I31', key, 'a bigger grid filled the wrong number of wells');
        } finally { cleanup(e); }
      });
    } finally { window.lbPromptBig = prompt0; window.lbConfirm = confirm0; window.toast = toast0; }
  }

  // ── I32 The read in print: reader values reach the Report and the lab sheet, not Methods ──
  if (run('I32')) {
    const confirm0 = window.lbConfirm; window.lbConfirm = () => Promise.resolve(true);
    try {
      for (const key of KEYS.slice(0, 3)) await guard('I32', key, async () => {
        openQuick(key, {}); const e = await created(() => createExperiment()); closeNew(); if (!e || !e.plate) { cleanup(e); return; }
        try {
          const p = e.plate, d = plateDims(p), o = Object.assign({}, pdfOpts(), { plate: 1 });
          // put a layout on it when the design left the map empty, so there is something to print
          if (!Object.keys(p.wells || {}).some(k => p.wells[k] && p.wells[k].typeId && p.wells[k].typeId !== 'blank')) { p.wells = p.wells || {}; p.wells.A1 = { typeId: PLATE_TYPES[1] ? PLATE_TYPES[1].id : 'cpd', conc: '1 uM' }; }
          const before = pdPlate(p, o) + _labPlateHtml(p, 'x');
          tick('I32');
          if (/pk-rv|Reader values/.test(before)) bad('I32', key, 'a plate with no read prints a Reader values grid');
          const V = {}; for (let r = 0; r < d.r; r++) for (let c = 0; c < d.c; c++) V[PLATE_ROWS.charAt(r) + (c + 1)] = 1000 + r * d.c + c;
          p.values = { data: V, min: 1000, max: 1000 + d.r * d.c - 1, added: Date.now() };
          for (const [where, html] of [['the Report / PDF', pdPlate(p, o)], ['the lab sheet', _labPlateHtml(p, 'x')], ['the record PDF', _pdExpHtml(e, Object.assign({}, o))]]) {
            tick('I32');
            const t = html.replace(/<[^>]+>/g, ' ');
            if (!/pk-rv/.test(html) || !/Reader values/.test(t)) bad('I32', key, where + ' does not print the reader values');
            else {
              const grid = html.slice(Math.max(0, html.indexOf('class="pk-rv"')));
              const cells = (grid.match(/<span class="pk-v">/g) || []).length;
              if (d.c <= 12 && cells !== d.r * d.c) bad('I32', key, where + ' prints ' + cells + ' numbers for ' + d.r * d.c + ' wells');
              if (d.c <= 12 && !/>1000</.test(grid)) bad('I32', key, where + ' does not print the value of A1');
              if (!/background:rgb\(/.test(grid) && !/background:#/.test(grid)) bad('I32', key, where + ' does not tint the read');
              const dark = (grid.match(/background:rgb\((\d+),(\d+),(\d+)\)/g) || []).filter(m => Math.min(...m.match(/\d+/g).map(Number)) < 150).length;
              if (dark) bad('I32', key, where + ': ' + dark + ' wells are on the screen\'s saturated colour, the ink on them does not read on paper');
              if (d.c > 12 && cells) bad('I32', key, where + ' prints numbers in cells too small for them');
            }
          }
          const meth = pdPlate(p, null, true) + buildMethodsDoc(e);
          if (/class="pk-rv"/.test(meth)) bad('I32', key, 'Methods print the reader values: a Methods section says how it was done, not what it read');
          // a wider plate prints the tint and says so
          const wide = Object.assign({}, p, { format: '384' }), dw = plateDims(wide), W = {};
          for (let r = 0; r < dw.r; r++) for (let c = 0; c < dw.c; c++) W[PLATE_ROWS.charAt(r) + (c + 1)] = r * dw.c + c;
          wide.values = { data: W, min: 0, max: dw.r * dw.c - 1 };
          const wh = printPlateHtml(wide, 'wide', { values: true }); tick('I32');
          if (!/pk-rv/.test(wh)) bad('I32', key, 'a 384 plate printed no reader grid');
          if (!/shaded blue/.test(wh)) bad('I32', key, 'a 384 plate printed tint without saying that the numbers are not in the cells');
          delete p.values;
        } finally { cleanup(e); }
      });
    } finally { window.lbConfirm = confirm0; }
  }

  // ── I18 no box anywhere loses the caret ──
  if (run('I18')) {
    const lbAlert0 = window.lbAlert, lbConfirm0 = window.lbConfirm;
    window.lbConfirm = () => Promise.resolve(false);
    const vis = root => [...(root || document).querySelectorAll('input,textarea,[contenteditable="true"]')].filter(n => {
      if (n.disabled || n.readOnly || n.offsetParent === null || n.closest('[inert]')) return false;
      if (n.tagName === 'INPUT' && /^(checkbox|radio|file|button|date|color|range|submit|time)$/.test(n.type)) return false;
      const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
    const desc = n => ((n.id ? '#' + n.id : '') + (typeof n.className === 'string' && n.className ? '.' + n.className.split(' ')[0] : '') + ' ' + (n.getAttribute('placeholder') || '').slice(0, 30)).trim();
    const shut = () => { document.querySelectorAll('.modal-back.open').forEach(m => m.classList.remove('open')); try { dsClose(); } catch (e) {} };
    const made18 = [];
    for (const k of ['NB_SPARK_RTX96', 'CTG', 'WB']) { openQuick(k, {}); const e = await created(() => createExperiment()); closeNew(); if (e) made18.push(e); }
    const [eA, eB, eC] = made18;
    const screens = [
      ['experiment + Report', () => { selectNode('expsec', PID, SID); SEL.page = eA.id; REPORT_OPEN[eA.id] = true; renderAll(); }],
      ['experiment (CTG)', () => { SEL.page = eB.id; renderAll(); }],
      ['experiment (WB)', () => { SEL.page = eC.id; renderAll(); }],
      ['plate editor', () => { SEL.page = eA.id; renderAll(); openPlateEditor('exp:' + eA.id); }],
      ['new experiment', () => openNew(PID, SID)],
      ['edit setup', () => openSetupEditor(eA.id)],
      ['design editor', () => { dsOpen({ mode: 'preset', presetKey: 'NB_SPARK_RTX96' }); DS.step = 1; dsDraw(); }],
      ['experiments list', () => { selectNode('exps'); renderAll(); }],
      ['today', () => { selectNode('today'); renderAll(); }],
      ['journal', () => { openJournalWs(); renderAll(); }],
      ['designer surface', () => { selectNode('design'); renderAll(); }],
      ['settings', () => openSettings()],
    ];
    for (const [nm, go] of screens) await guard('I18', nm, async () => {
      shut(); go(); await sleep(420);   // past the screen cross-fade
      const n0 = vis().length;
      for (let i = 0; i < n0; i++) {
        const n = vis()[i]; if (!n) break;
        n.focus(); if (document.activeElement !== n) continue;
        tick('I18');
        if (n.isContentEditable) document.execCommand('insertText', false, 'x');
        else { const v = n.value; n.value = (n.type === 'number') ? String((parseFloat(v) || 0) + 1) : (v + 'x'); n.dispatchEvent(new Event('input', { bubbles: true })); }
        await sleep(20);
        if (!n.isConnected || document.activeElement !== n) bad('I18', nm, `typing into ${desc(n) || n.tagName} took the caret away`);
      }
    });
    shut(); made18.forEach(cleanup); window.lbAlert = lbAlert0; window.lbConfirm = lbConfirm0;
  }

  // ══ Report and exports ═════════════════════════════════════════════════════════════════════
  // One experiment per preset, dressed with content no seed has — a ticked step with a log, a
  // result table with a flagged row, an excluded row and a compound whose name carries a comma
  // and quotes, an observation, an outcome, a file, a plate well, a deviation — each carrying a
  // marker. Then every way the experiment leaves the notebook is asked whether it says so.
  const RUN_R = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8', 'R9', 'R10', 'R11', 'R12', 'R13', 'R14', 'R15'].some(run);
  if (RUN_R) {
    const DL = [];                                      // everything _dl was handed
    const origDl = window._dl, origPrint = window.print;
    window._dl = function (name, text, mime) { DL.push({ name, text: String(text), mime }); };
    window.print = function () {};
    window.lbChoose = function (m, o) { const a = ((o && o.answers) || []).find(x => x.safe) || ((o && o.answers) || [])[0]; return Promise.resolve(a ? a.id : null); };
    const pageErrs = []; const onErr = ev => pageErrs.push(String(ev && (ev.message || ev.reason) || ev));
    window.addEventListener('error', onErr); window.addEventListener('unhandledrejection', onErr);
    function text(html) {
      const d = document.createElement('div'); d.innerHTML = String(html || '');
      d.querySelectorAll('style,script').forEach(n => n.remove());
      return (d.textContent || '').replace(/\s+/g, ' ');
    }
    // What must never reach anything that leaves the notebook.
    const LEAKS = [[/\{\{/, 'a raw {{token}}'], [/\bundefined\b/, '"undefined"'], [/\bNaN\b/, '"NaN"'], [/\[object /, '"[object …]"'],
      [/&(amp|lt|gt|quot|nbsp|ndash|mdash|minus|deg|times);/, 'a double-escaped entity'], [/\bInfinity\b/, '"Infinity"'], [/ (at|for) (for\b|\.(\s|$))/, 'a sentence with a value missing']];
    function leaks(inv, cs, where, t) { LEAKS.forEach(([re, what]) => { const m = t.match(re); if (m) bad(inv, cs, `${where} contains ${what}: …${t.slice(Math.max(0, m.index - 50), m.index + 40)}…`); }); }
    function parseCSV(t) {
      t = t.replace(/^﻿/, ''); const rows = []; let row = [], f = '', q = false;
      for (let i = 0; i < t.length; i++) { const c = t[i];
        if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
        else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; }
        else if (c === '\r') {} else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else f += c; }
      row.push(f); rows.push(row); return rows;
    }
    const RES = [
      { compound: 'INV-CPD-1', target: 'BRD4', potency: 12.3, effect: 85, hill: 1.1, r2: 0.99 },
      { compound: 'INV "Q", 2', target: 'BRD4', potency: 45, effect: 60, hill: 0.9, r2: 0.95, flag: 'R2<0.97', note: 'INV-NOTE' },
      { compound: 'INV-X', target: 'BRD4', potency: 999, effect: 10, hill: 1, r2: 0.5, excluded: true, note: 'INV-EXCL' }];
    function dress(e) {
      e.aim = 'INV-AIM does it work';
      e.html = '<p>INV-OBS seen</p>';
      e.outcome = { verdict: 'partial', text: 'INV-OUTCOME', at: Date.now() };
      e.integration = { results: [{ id: 'r_inv', source: 'Echo', label: 'INV run', assay: e.type, potencyLabel: 'DC50', potencyUnit: 'nM',
        effectLabel: 'Dmax', effectUnit: '%', createdAt: new Date().toISOString(), rows: JSON.parse(JSON.stringify(RES)) }] };
      e.files = [{ id: 'f_inv', attId: 'att_inv', name: 'INV-FILE.csv', mime: 'text/csv', size: 12, kind: 'data', added: Date.now(), caption: 'INV-CAP', include: true }];
      const bs = (e.blocks || []).slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
      const t = bs[0];
      if (t) { t.done = true; t.completedAt = new Date((t.date || START) + 'T10:15:00').getTime(); t.log = 'INV-LOG happened'; }
      if (!e.plate) e.plate = newPlate('96');
      const ty = (e.plate.types || []).find(x => x.id !== 'blank') || { id: 'dose' };
      e.plate.wells = e.plate.wells || {};
      e.plate.wells.H12 = { typeId: ty.id, compound: 'INV-PL', conc: '1 µM' };
      // A deviation: one planned calculator number changed.
      const cb = (e.blocks || []).find(b => b.calc && b.calcSeed && Object.keys(b.calcSeed).some(k => typeof b.calcSeed[k] === 'number' && b.calc.inputs[k] === b.calcSeed[k]));
      if (cb) { const k = Object.keys(cb.calcSeed).find(k => typeof cb.calcSeed[k] === 'number' && cb.calc.inputs[k] === cb.calcSeed[k]); cb.calc.inputs[k] = cb.calcSeed[k] * 2 + 1; e._invDev = cb.title; }
      e.updated = Date.now();
      return { ticked: t };
    }
    const made = [];
    for (const key of KEYS) await guard('R3', key + ' (creating it)', async () => {
      openQuick(key, {});
      const e = await created(() => createExperiment()); closeNew();
      if (!e) { bad('R3', key, 'could not create an experiment to dress'); return; }
      const d = dress(e); made.push({ key, e, d });
    });
    // And one whose steps are Archive protocol stages, where Archive is there to give them.
    if (PROTOS) { openQuick(KEYS[0], { protos: PROTOS }); const e = await created(() => createExperiment()); closeNew();
      if (e) made.push({ key: KEYS[0] + ' + protocols', e, d: dress(e) }); }
    const ALLON = Object.assign({}, PDF_DEFAULTS); Object.keys(ALLON).forEach(k => ALLON[k] = 1);
    const pdfTxt = (o, sc) => text(buildPrintDoc(o, sc));

    // ── R1 the Report is the record, live ──
    if (run('R1')) for (const { key, e, d } of made) await guard('R1', key, async () => {
      tick('R1');
      e.pubEdited = false; delete e.pubOpts;
      let t = text(pubText(e));
      const want = [['aim', 'INV-AIM'], ['log', 'INV-LOG'], ['obs', 'INV-OBS'], ['outcome', 'INV-OUTCOME'], ['results', 'INV-CPD-1'], ['files', 'INV-FILE.csv'], ['results', 'INV-EXCL']];
      want.forEach(([k, m]) => { if (t.indexOf(m) < 0) bad('R1', key, `the Report does not carry ${m} (${k})`); });
      if (e._invDev && !deviationsSentence(e)) bad('R1', key, `a changed number on "${e._invDev}" is not reported as a deviation`);
      if (e._invDev && t.indexOf('Deviations') < 0) bad('R1', key, 'the Report has no Deviations section though the run deviated');
      const rs = text(pubResultsSentence(e) || '');
      if (rs.indexOf('INV-X') >= 0) bad('R1', key, 'an excluded measurement is quoted in the results sentence');
      // Live: a change to the record reaches the Report with nothing pressed.
      if (d.ticked) { d.ticked.log = 'INV-LIVE-2'; if (text(pubText(e)).indexOf('INV-LIVE-2') < 0) bad('R1', key, 'a changed step log does not reach the live Report'); }
      e.aim = 'INV-AIM-2'; if (text(pubText(e)).indexOf('INV-AIM-2') < 0) bad('R1', key, 'a changed aim does not reach the live Report');
      // Every section toggle does what it says: off removes it, on brings it back.
      const markers = { aim: 'INV-AIM-2', obs: 'INV-OBS', outcome: 'INV-OUTCOME', files: 'INV-FILE.csv', log: 'INV-LIVE-2', results: 'INV-CPD-1' };
      PUB_SECTIONS.forEach(sec => { const m = markers[sec.k]; if (!m) return;
        const o = pubOpts(e); o[sec.k] = false; e.pubOpts = o;
        if (text(pubText(e)).indexOf(m) >= 0) bad('R1', key, `turning "${sec.lbl}" off leaves ${m} in the Report`);
        delete e.pubOpts; });
      // Your wording is kept, and the Report says when the record has moved on under it.
      pubEdit(e.id, pubText(e) + '<p>INV-MINE</p>');
      if (pubIsStale(e)) bad('R1', key, 'writing in the Report makes it look stale by itself');
      if (d.ticked) { d.ticked.log = 'INV-LIVE-3'; if (!pubIsStale(e)) bad('R1', key, 'the record changed under hand-written wording and the Report does not say it is stale'); }
      if (text(pubText(e)).indexOf('INV-MINE') < 0) bad('R1', key, 'hand-written wording was not kept');
      e.pubEdited = false; delete e.pubSrcSig; if (d.ticked) d.ticked.log = 'INV-LOG happened'; e.aim = 'INV-AIM does it work';
    });

    // ── R10 the bench sheet says what the step says ──
    // Every box carries its whole action, with the values the experiment works out (a volume an earlier step set, the lane
    // table of the western set-up). The sheet once filled a step without its experiment and printed "—" for those.
    if (run('R10')) for (const { key, e } of made) await guard('R10', key, async () => {
      const flat = n => (n.textContent || '').replace(/\s+/g, '');
      const sheet = document.createElement('div'); sheet.innerHTML = buildLabSheet(e);
      const boxes = [...sheet.querySelectorAll('.lb-ck > li')].map(li => { const c = li.cloneNode(true); c.querySelectorAll('.lb-ckn').forEach(x => x.remove()); return flat(c); });
      for (const b of stepBlocks(e.blocks)) {
        const d = document.createElement('div'); d.innerHTML = fillCalc(b.html, b, e); d.querySelectorAll('.lb-fn,.pub-skip,.cv-e').forEach(x => x.remove());
        for (const li of d.querySelectorAll(':scope > ol > li, ul.lb-check > li')) {
          const want = flat(li); if (!want) continue; tick('R10');
          if (!boxes.includes(want)) bad('R10', key, `the bench sheet does not print "${li.textContent.trim().slice(0, 90)}" of ${b.title}`);
        }
      }
    });

    // ── R2 nothing leaks: tokens, undefined, NaN, double escapes ──
    // a western whose transfer nobody wrote down: the Methods sentence says so, it does not stop at "at for ."
    if (run('R2')) await guard('R2', 'a transfer with no voltage or time', async () => {
      const gel = { id: 'inv-gel', type: 'step', title: 'Gel and transfer', html: '<ol><li>Transfer at {{c.wbTrV}} for {{c.wbTrMin}}.</li></ol>',
        pub: 'Samples were transferred at {{c.wbTrV}} for {{c.wbTrMin}}.', calc: { kind: 'wbsetup', inputs: { trV: '', trMin: '', lanes: [], prim: [], sec: [] } } };
      const t = text(pubSentence(gel, { id: 'inv-e', setup: {}, blocks: [gel] })); tick('R2');
      if (!/transferred at/.test(t)) bad('R2', 'a transfer with no voltage or time', 'the Methods sentence was not built: ' + t);
      leaks('R2', 'a transfer with no voltage or time', 'the Methods sentence', t);
    });
    if (run('R2')) for (const { key, e } of made) await guard('R2', key, async () => {
      tick('R2');
      leaks('R2', key, 'the Report', text(pubText(e)));
      leaks('R2', key, 'the Methods sheet', text(buildMethodsDoc(e)));
      leaks('R2', key, 'the record PDF', pdfTxt(ALLON, { kind: 'exp', id: e.id }));
      leaks('R2', key, 'the bench sheet', text(buildLabSheet(e)));
      // The JSON is the record, and the record's prose is stored with its tokens on purpose —
      // it is checked by parsing instead: it must be valid and name the experiment.
      try { const j = JSON.parse(buildExpJSON(e)); if (!j.experiment || j.experiment.id !== e.id) bad('R2', key, 'the JSON does not carry the experiment'); }
      catch (x) { bad('R2', key, 'the JSON does not parse: ' + x.message); }
      try { openPrepSheet({ expId: e.id }); const c = el('lb-dialog-card'); if (c) leaks('R2', key, 'What you need', (c.textContent || '').replace(/\s+/g, ' ')); } catch (x) { bad('R2', key, 'What you need threw: ' + x.message); }
      try { _lbDlgClose(); } catch (x) {}
    });

    // ── R3 every export runs, through its own button ──
    if (run('R3')) for (const { key, e } of made) await guard('R3', key, async () => {
      tick('R3');
      selectNode('expsec', e.projectId, e.sectionId); SEL.page = e.id; REPORT_OPEN[e.id] = true; renderAll();
      await sleep(30);
      // Every handler on the Report names a function that exists.
      const host = document.querySelector('#sec-pub') || document.getElementById('pane-ed');
      (host ? [...host.querySelectorAll('[onclick]')] : []).forEach(n => {
        const m = String(n.getAttribute('onclick')).match(/^\s*([A-Za-z_$][\w$]*)\s*\(/);
        if (m && typeof window[m[1]] !== 'function') bad('R3', key, `a Report button calls ${m[1]}(), which does not exist`);
      });
      const exp = [...(reportExportsHtml(e).matchAll(/onclick="([A-Za-z_$][\w$]*)\(/g))].map(x => x[1]);
      exp.forEach(fn => { if (typeof window[fn] !== 'function') bad('R3', key, `export button calls ${fn}(), which does not exist`); });
      const calls = [
        ['record PDF', () => exportPDF(ALLON, { kind: 'exp', id: e.id }), () => el('print-root').textContent],
        ['Methods sheet', () => exportMethods(e.id), () => el('print-root').textContent],
        ['bench sheet', () => exportLab(e.id), () => el('print-root').textContent],
        ...((e.blocks || []).some(b => b.date) ? [['day sheet', () => exportDaySheet((e.blocks || []).filter(b => b.date)[0].date), () => el('print-root').textContent]] : []),
        ['results CSV', () => exportResultsCSV(e.id), null], ['steps CSV', () => exportStepsCSV(e.id), null],
        ['JSON', () => exportExpJSON(e.id), null], ['plate PNG', () => exportPlatePNG('exp:' + e.id), null],
        ['copy', () => copyPubReady(e.id), null], ['copy rendered', () => copyRendered(), null],
      ];
      for (const [nm, fn, after] of calls) {
        const n0 = DL.length, e0 = pageErrs.length;
        try { fn(); } catch (x) { bad('R3', key, `${nm} threw: ${x.message}`); continue; }
        await sleep(nm === 'plate PNG' ? 250 : 40);
        if (pageErrs.length > e0) bad('R3', key, `${nm} raised: ${pageErrs.slice(e0).join(' | ')}`);
        if (after) { const t = after() || ''; if (t.indexOf(e.code) < 0 && t.indexOf(e.title) < 0) bad('R3', key, `${nm} printed a page that does not name the experiment`); }
        if (/CSV|JSON/.test(nm) && DL.length === n0) bad('R3', key, `${nm} produced no file`);
      }
      try { await buildOneNoteHtml(); } catch (x) { bad('R3', key, 'Word export threw: ' + x.message); }
    });

    // ── R4 the record PDF is the record, and every box does what it says ──
    if (run('R4')) for (const { key, e } of made) await guard('R4', key, async () => {
      tick('R4');
      const sc = { kind: 'exp', id: e.id }, all = pdfTxt(ALLON, sc);
      (e.blocks || []).forEach(b => { if (b.calc && b.calc.kind === 'wbsetup') return;   /* inputs, not a step: its figures are said by the steps that quote them (T25) */
        if (b.title && all.indexOf(text(b.title).trim()) < 0) bad('R4', key, `the record PDF has no step "${b.title}"`); });
      ['INV-AIM', 'INV-OUTCOME', 'INV-OBS', 'INV-LOG', 'INV-CPD-1', 'INV-FILE.csv', 'INV-PL'].forEach(m => { if (all.indexOf(m) < 0) bad('R4', key, `the record PDF (everything on) does not carry ${m}`); });
      const marks = { aim: 'INV-AIM', obs: 'INV-OBS', log: 'INV-LOG', results: 'INV-CPD-1', files: 'INV-FILE.csv', plateText: 'H12' };   // the grid draws the name too; the well list is what names H12
      if (e._invDev) marks.deviations = 'Deviations from plan';
      // The well list is a table of its own; the grid's dose key also names ranges, so the
      // box is checked by the element it adds, not by a well id.
      { const on = buildPrintDoc(ALLON, sc), o = Object.assign({}, ALLON); o.plateText = 0;
        if (e.plate && /class="pk-sumt"/.test(on) === false) bad('R4', key, 'with "Plate maps as text" on there is no well list under the map');
        if (/class="pk-sumt"/.test(buildPrintDoc(o, sc))) bad('R4', key, 'with "Plate maps as text" off the well list is still printed'); }
      delete marks.plateText;
      Object.keys(marks).forEach(k => { const o = Object.assign({}, ALLON); o[k] = 0;
        const t = pdfTxt(o, sc);
        if (t.indexOf(marks[k]) >= 0) bad('R4', key, `with "${(PDF_FIELDS.find(f => f[0] === k) || [k, k])[1]}" off the PDF still carries ${marks[k]}`); });
    });

    // ── R5 JSON out and back in is the same experiment ──
    if (run('R5')) {
      const STRIP = ['id', 'created', 'updated', 'imported', 'code', 'projectId', 'sectionId'];
      const norm = x => { const c = JSON.parse(JSON.stringify(x)); STRIP.forEach(k => delete c[k]); (c.blocks || []).forEach(b => delete b.id); return canon(c); };
      for (const { key, e } of made) await guard('R5', key, async () => {
        tick('R5');
        const env = JSON.parse(buildExpJSON(e));
        const e2 = _reidExperiment(env.experiment); _landImported(e2, env, e.projectId, e.sectionId);
        if (J(norm(e)) !== J(norm(e2))) {
          const a = norm(e), b = norm(e2); const ks = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => J(a[k]) !== J(b[k]));
          bad('R5', key, `the imported copy differs in ${ks.join(', ')}`);
        }
        if (!e2.imported || !e2.imported.originalId) bad('R5', key, 'the imported copy does not say where it came from');
        const p1 = pdfTxt(ALLON, { kind: 'exp', id: e.id }).split(e.code).join('#'), p2 = pdfTxt(ALLON, { kind: 'exp', id: e2.id }).split(e2.code).join('#');
        if (p1 !== p2) bad('R5', key, 'the imported copy prints differently from the original');
        delete LB.data.experiments[e2.id];
      });
      tick('R5');
      const sc = { kind: 'folder', id: PID, sectionId: SID }, n0 = DL.length;
      exportBundleJSON(sc);
      const f = DL[n0]; if (!f) bad('R5', 'bundle', 'the folder bundle produced no file');
      else { const B = JSON.parse(f.text), want = pdfScopeExps(sc).length;
        if ((B.experiments || []).length !== want) bad('R5', 'bundle', `the folder holds ${want} experiments, the bundle ${(B.experiments || []).length}`); }
    }

    // ── R6 the CSVs are the record, and parse back ──
    if (run('R6')) for (const { key, e } of made) await guard('R6', key, async () => {
      tick('R6');
      let n0 = DL.length; exportResultsCSV(e.id);
      const rc = DL[n0]; if (!rc) { bad('R6', key, 'no results CSV'); return; }
      const rows = parseCSV(rc.text).filter(r => r.length > 1), H = rows[0] || [], body = rows.slice(1);
      const ci = n => H.indexOf(n);
      if (body.length !== RES.length) bad('R6', key, `results CSV has ${body.length} rows, the record ${RES.length}`);
      RES.forEach((x, i) => { const r = body[i] || [];
        const cc = ci('Compound'); if (cc < 0) { if (i === 0) bad('R6', key, 'results CSV has no Compound column: ' + H.join('|')); return; }
        if (r[cc] !== x.compound) bad('R6', key, `results CSV row ${i + 1}: compound ${J(r[cc])}, record ${J(x.compound)}`);
        const ex = H.findIndex(h => /^excluded$/i.test(h)); if (ex >= 0 && (r[ex] === 'yes') !== !!x.excluded) bad('R6', key, `results CSV row ${i + 1}: excluded "${r[ex]}", record ${!!x.excluded}`);
        const pc = H.findIndex(h => /potency|dc50|value/i.test(h)); if (pc >= 0 && Math.abs(parseFloat(r[pc]) - x.potency) > 1e-9) bad('R6', key, `results CSV row ${i + 1}: potency ${r[pc]}, record ${x.potency}`);
      });
      n0 = DL.length; exportStepsCSV(e.id);
      const sc2 = DL[n0]; if (!sc2) { bad('R6', key, 'no steps CSV'); return; }
      const sr = parseCSV(sc2.text).filter(r => r.length > 1), SH = sr[0], sb = sr.slice(1);
      if (sb.length !== (e.blocks || []).length) bad('R6', key, `steps CSV has ${sb.length} rows, the record ${(e.blocks || []).length} steps`);
      const dn = SH.indexOf('Done'), st = SH.indexOf('Step');
      const doneWant = (e.blocks || []).filter(b => b.done).length, doneGot = sb.filter(r => r[dn] === 'yes').length;
      if (doneWant !== doneGot) bad('R6', key, `steps CSV marks ${doneGot} done, the record ${doneWant}`);
      (e.blocks || []).forEach(b => { if (!sb.some(r => r[st] === (b.title || ''))) bad('R6', key, `steps CSV has no row for "${b.title}"`); });
    });

    // ── R7 a scope prints everything in it ──
    if (run('R7')) {
      const scopes = [{ kind: 'folder', id: PID, sectionId: SID }, { kind: 'project', id: PID }, { kind: 'allexps' }];
      for (const sc of scopes) await guard('R7', sc.kind, async () => {
        tick('R7');
        const t = pdfTxt(ALLON, sc), exps = pdfScopeExps(sc);
        exps.forEach(x => { if (x.code && t.indexOf(x.code) < 0) bad('R7', sc.kind, `${x.code} is in the ${sc.kind} but not in its PDF`); });
        const want = Object.keys(LB.data.experiments).map(k => LB.data.experiments[k]).filter(isCoded)
          .filter(x => sc.kind === 'allexps' || (x.projectId === PID && (sc.kind === 'project' || x.sectionId === SID)));
        if (want.length !== exps.length) bad('R7', sc.kind, `the ${sc.kind} holds ${want.length} coded experiments, the export takes ${exps.length}`);
      });
      // The Journal: a day prints what its page shows, and the month and the whole Journal take the day.
      const withTick = made.find(m => m.d.ticked);
      if (withTick) {
        const D = _dateKey(withTick.d.ticked.completedAt);
        const groups = doneOnDay(D);
        for (const sc of [{ kind: 'day', date: D }, { kind: 'month', month: D.slice(0, 7) }, { kind: 'journal' }]) await guard('R7', sc.kind, async () => {
          tick('R7');
          const t = pdfTxt(ALLON, sc);
          groups.forEach(g => g.rows.forEach(r => { const nm = text(r.block.title || 'Step').trim();
            if (t.indexOf(nm) < 0) bad('R7', sc.kind, `a step done on ${D} ("${nm}", ${g.exp.code}) is not in the ${sc.kind} PDF`); }));
          if (t.indexOf('INV-LOG') < 0) bad('R7', sc.kind, `the ${sc.kind} PDF does not carry the step's log`);
        });
      }
    }

    // ── R8 curves only where there is a fitted dose response ──
    // Every experiment above holds a results table and no curve, which is what a Western blot, a
    // co-IP ending in MS, a cloning or a pasted Prism table looks like: nothing about curves may
    // appear anywhere — no heading, no switch, no box in the export dialog, no marker in the text.
    // Then a fitted curve is attached to each, whatever its type, and it must appear everywhere
    // the Report and the PDF go, once per measurement that was not excluded.
    // ── R9 what is printed is printed whole ──
    if (run('R9')) {
      const mount = async html => { const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-9999px;top:0;width:680px;height:1000px;border:0';
        f.srcdoc = '<!doctype html><html><head><meta charset="utf-8">' + PRINT_CSS + LAB_CSS + '<style>html,body{margin:0;background:#fff}#print-root{display:block}</style></head><body><div id="print-root">' + html + '</div></body></html>';
        document.body.appendChild(f); await new Promise(r => { f.onload = r; setTimeout(r, 800); }); await sleep(60); return f; };
      // A control well that carries a flag and no block is a cell of its own, one well wide, with its caption under the number
      // ("1 / – substrate"): the layout that printed "substrat / e". Written as the printer writes it, at A4 width, so this holds
      // however the plate that leads to it was drawn.
      await guard('R9', 'a one-well control cell', async () => {
        const cols = n => Array.from({ length: n }, (_, i) => '<th>' + (i + 1) + '</th>').join('');
        const row = ['− ligand', '− substrate', 'DMSO', 'Mock'].map(t => '<td class="pk-no1"><span class="pk-v">1</span><span class="pk-cap">' + t + '</span></td>').join('') + '<td></td>'.repeat(8);
        const html = '<div class="pk-p"><table class="pk-g"><tr><th class="pk-rh"></th>' + cols(12) + '</tr><tr><th class="pk-rh">A</th>' + row + '</tr></table></div>';
        const f = await mount(html); tick('R9');
        try { const d = f.contentDocument, w = f.contentWindow, broken = [];
          d.querySelectorAll('td .pk-cap').forEach(c => { const tn = c.firstChild; const re = /\S+/g; let m;
            while ((m = re.exec(tn.nodeValue))) { const r = d.createRange(); r.setStart(tn, m.index); r.setEnd(tn, m.index + m[0].length);
              if (new Set([...r.getClientRects()].map(x => Math.round(x.top))).size > 1) broken.push(m[0]); } });
          if (broken.length) bad('R9', 'a one-well control cell', 'a caption is broken inside a word at A4 width: ' + [...new Set(broken)].join(', ')); }
        finally { f.remove(); }
      });
      for (const { key, e } of made) await guard('R9', key, async () => {
        const docs = [['record PDF', buildPrintDoc(ALLON, { kind: 'exp', id: e.id })], ['bench sheet', buildLabSheet(e)]];
        for (const [what, html] of docs) {
          const f = await mount(html); tick('R9');
          try {
            const d = f.contentDocument, w = f.contentWindow;
            const broken = [];
            d.querySelectorAll('td.pk-gl').forEach(td => {
              const walker = d.createTreeWalker(td, NodeFilter.SHOW_TEXT); let n;
              while ((n = walker.nextNode())) { const re = /\S+/g; let m;
                while ((m = re.exec(n.nodeValue))) { const r = d.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
                  const tops = new Set([...r.getClientRects()].map(x => Math.round(x.top)));
                  if (tops.size > 1) {   // broken — a finding only if the word would have fitted the cell on one line (a name wider than the cell has to break)
                    const probe = d.createElement('span'); probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:0;top:0'; probe.textContent = m[0]; n.parentElement.appendChild(probe);
                    const wd = probe.getBoundingClientRect().width; probe.remove(); const cs = w.getComputedStyle(td), inner = td.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
                    if (wd <= inner + 0.5) broken.push(m[0]); } } }
            });
            if (broken.length) bad('R9', key + ' · ' + what, 'a word is broken across two lines in a plate map cell: ' + [...new Set(broken)].slice(0, 4).join(', '));
            const cut = [...d.querySelectorAll('.lb-ngl')].filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.textContent);
            if (cut.length) bad('R9', key + ' · ' + what, 'a label in the needs box is cut: ' + [...new Set(cut)].join(', '));
          } finally { f.remove(); }
        }
      });
    }

    // ── R13 the potency is named by what was measured ──
    if (run('R13')) await guard('R13', 'viability read as degradation', async () => {
      const ctg = made.find(x => x.e.type === 'CTG'); if (!ctg) { bad('R13', 'fixtures', 'no CTG experiment among the fixtures'); return; }
      const e = ctg.e, keep = e.integration, mk = (pl, el, as, yl) => ({ id: 'r13-' + as + pl, source: 'Lumina', origin: 'lumina', label: 'INV-SET · ' + pl + ' · 1 compounds', assay: as, potencyLabel: pl + ' (nM)', effectLabel: el + ' (%)', potencyUnit: 'nM', effectUnit: '%',
        session: { assay: as }, rows: [{ compound: 'INV-CPD-1', potency: 12.5, effect: 91, hill: 1.1, r2: 0.99, assay: as, potencyLabel: pl + ' (nM)', effectLabel: el + ' (%)', curve: { x: [-6, -7], y: [90, 10], yl, p: [5, -7, 1, 100], n: 2, ex: [] } }] });
      e.integration = { results: [mk('DC50', 'Dmax', 'hibit', '% Signal (norm. to ctrl)'), mk('GI50', 'Span', 'ctg', '% Viability')] };   // a degradation name, and a GI50 from the build that had no time-zero
      tick('R13');
      const n = _viabWords(e);
      const got = e.integration.results.map(s => [s.potencyLabel, s.effectLabel, s.assay, s.session.assay, s.rows[0].potencyLabel, s.rows[0].effectLabel, s.rows[0].assay, s.rows[0].curve.yl, s.label.replace(/ ·.*/, '')].join('|'));
      for (const g of got) if (g !== 'EC50 (nM)|Span (%)|ctg|ctg|EC50 (nM)|Span (%)|ctg|% Viability|INV-SET') bad('R13', 'viability read as degradation', 'a stored set reads: ' + g);
      if (n !== 2) bad('R13', 'viability read as degradation', `${n} sets were put right, expected 2`);
      if (e.integration.results.some(s => s.rows[0].potency !== 12.5 || s.rows[0].effect !== 91 || s.rows[0].hill !== 1.1)) bad('R13', 'viability read as degradation', 'a number was changed');
      if (_viabWords(e)) bad('R13', 'viability read as degradation', 'a second pass changed something again');
      // what is printed says EC50, never DC50
      const t = text(buildPrintDoc(ALLON, { kind: 'exp', id: e.id }, { record: true })); tick('R13');
      if (!/EC50/.test(t) || /\bDC50\b|\bDmax\b/.test(t)) bad('R13', 'viability read as degradation', 'the record PDF does not name the potency EC50 / Span');
      // a degradation experiment is left alone
      const wb = made.find(x => x.e.type === 'WB' || x.e.type === 'HB'), wbKeep = wb && wb.e.integration; if (wb) { wb.e.integration = { results: [mk('DC50', 'Dmax', 'hibit', '% Signal (norm. to ctrl)')] }; tick('R13');
        if (_viabWords(wb.e) || wb.e.integration.results[0].potencyLabel !== 'DC50 (nM)') bad('R13', 'a degradation experiment', 'its DC50 was renamed'); }
      if (RESULT_LABELS.CTG.p !== 'EC50' || RESULT_LABELS.WB.p !== 'DC50' || RESULT_LABELS.NB.p !== 'EC50') bad('R13', 'defaults', 'the default names are not viability EC50, degradation DC50, other EC50');
      // and one written by another device while this one is open
      { const far = JSON.parse(JSON.stringify(e)); far.id = 'r13-far'; far.integration = { results: [mk('DC50', 'Dmax', 'hibit', '% Signal (norm. to ctrl)')] }; tick('R13');
        try { _applyRemote('experiments', far.id, far); const got = (LB.data.experiments[far.id] || {}).integration; if (!got || got.results[0].potencyLabel !== 'EC50 (nM)') bad('R13', 'another device', 'a viability set that arrived from another device still reads DC50'); }
        finally { delete LB.data.experiments[far.id]; } }
      e.integration = keep; if (wb) wb.e.integration = wbKeep;   // the fixtures are left as they were
    });

    // ── R14 a layout's note says what its wells say ──
    if (run('R14')) await guard('R14', 'plate note against its wells', async () => {
      const x = made.find(m => m.e.plate && m.e.plate.wells); if (!x) { bad('R14', 'fixtures', 'no plate among the fixtures'); return; }
      const e = x.e, keepPlate = JSON.stringify(e.plate), w0 = wellIdOf(0, 0);
      try {
        e.plate.wells[w0] = { typeId: 'dose', compound: 'INV-CPD-1', conc: '10 µM' };
        e.plate.note = 'One compound. Columns 1–11 are the 11-point series, 1000 nM in column 1 and 3-fold down to column 11; column 12 is the DMSO vehicle control.'; tick('R14');
        const n = _healWords(e), n2 = _healWords(e);
        if (!/10 µM in column 1 and 3-fold down/.test(e.plate.note) || /1000 nM/.test(e.plate.note) || n < 1) bad('R14', 'stale note', 'the note still says ' + e.plate.note.slice(40, 110));
        if (n2 !== 0) bad('R14', 'second pass', 'a second pass changed the note again');
        if (e.plate.wells[w0].conc !== '10 µM') bad('R14', 'wells', 'a well was changed instead of the note');
        e.plate.note = 'One compound. Columns 1–11 are the 11-point series, 1000 nM in column 1 and 3-fold down to column 11.'; e.plate.wells[w0].conc = '1 µM';
        if (_healWords(e) !== 0 || !/1000 nM in column 1/.test(e.plate.note)) bad('R14', 'same value', 'a note that says the same top in other units was rewritten');
        e.plate.note = 'Hand-written note: top 5 µM.'; if (_healWords(e) !== 0 || e.plate.note !== 'Hand-written note: top 5 µM.') bad('R14', 'own words', 'a note that is not the layout\'s own sentence was rewritten');
      } finally { e.plate = JSON.parse(keepPlate); }
    });

    // ── R15 a read with no analysis yet says so in the report ──
    if (run('R15')) await guard('R15', 'a read waiting for its analysis', async () => {
      const ctg = made.find(x => x.e.type === 'CTG'); if (!ctg) { bad('R15', 'fixtures', 'no CTG experiment among the fixtures'); return; }
      const c = JSON.parse(JSON.stringify(ctg.e)), b0 = c.blocks[c.blocks.length - 1];
      const mkB = (h, done) => Object.assign(JSON.parse(JSON.stringify(b0)), { id: 'r15-' + h, title: 'CTG — ' + h + ' h readout', done: done });
      const mkS = (lbl) => ({ id: 'r15-' + lbl, source: 'Lumina', origin: 'lumina', label: lbl, assay: 'ctg', potencyLabel: 'EC50 (nM)', effectLabel: 'Span (%)', potencyUnit: 'nM', effectUnit: '%', session: { assay: 'ctg' }, rows: [{ compound: 'INV-CPD-1', potency: 12.5, effect: 91, hill: 1.1, r2: 0.99, assay: 'ctg' }] });
      const say = () => text(buildStudyReport(c, ALLON)), has = t => /144 h readout: done, results not yet analysed/.test(t);
      tick('R15');
      c.blocks = c.blocks.concat([mkB(72, true), mkB(144, true)]); c.integration = { results: [mkS('X_72h · EC50 · 1 compounds')] };
      if (!has(say())) bad('R15', 'a done 144 h read with only 72 h results', 'the report does not say the 144 h read is waiting for its analysis');
      c.integration.results.push(mkS('X_144h · EC50 · 1 compounds'));
      if (has(say())) bad('R15', 'both reads analysed', 'the report still calls the 144 h read pending');
      c.integration = { results: [mkS('X · EC50 · 1 compounds')] };
      if (/results not yet analysed/.test(say())) bad('R15', 'results with no times', 'a read was called pending although no result names its time');
      c.integration = { results: [mkS('X_72h · EC50 · 1 compounds')] }; c.blocks[c.blocks.length - 1].done = false;
      if (/results not yet analysed/.test(say())) bad('R15', 'a read not done', 'a read that is not ticked was called pending');
    });

    // ── R11 units keep their case · R12 the run sheet is a day a page ──
    if (run('R11') || run('R12')) {
      const UNIT = /[µμ]|\bn[Mg]\b|\bpM\b|\bmL\b/;
      const lay = html => { const pr = el('print-root'); pr.innerHTML = html; _printKeep(pr); return pr; };
      const show = (pr, mm) => { pr.style.cssText = `display:block;position:absolute;left:-9999px;top:0;width:${mm}mm`; return pr; };
      const clear = pr => { pr.innerHTML = ''; pr.removeAttribute('style'); };
      const cases = made.map(x => ({ key: x.key, e: x.e }));
      // a day too long for one page even before its plate maps
      const mapped = made.find(x => expPlateList(x.e).length && stepBlocks(x.e.blocks).length);
      if (mapped) { const c = JSON.parse(JSON.stringify(mapped.e)); const st = stepBlocks(c.blocks)[0];
        st.html = (st.html || '') + '<ol>' + '<li>Wash the plate once and add fresh medium to every well of it.</li>'.repeat(45) + '</ol>';
        cases.push({ key: mapped.key + ' · a long day', e: c }); }
      for (const { key, e } of cases) {
        if (run('R11')) await guard('R11', key, async () => {
          for (const [what, html] of [['report', buildPrintDoc(ALLON, { kind: 'exp', id: e.id })], ['record PDF', buildPrintDoc(ALLON, { kind: 'exp', id: e.id }, { record: true })], ['bench sheet', buildLabSheet(e)]]) {
            const pr = show(lay(html), 180); tick('R11');
            const up = [...pr.querySelectorAll('*')].filter(n => getComputedStyle(n).textTransform === 'uppercase' && [...n.childNodes].some(t => t.nodeType === 3 && UNIT.test(t.nodeValue)));
            if (up.length) bad('R11', key + ' · ' + what, 'a label with a unit is set in capitals: ' + [...new Set(up.map(n => n.textContent.trim().slice(0, 40)))].slice(0, 3).join(' | '));
            clear(pr);
          }
        });
        if (run('R12')) await guard('R12', key, async () => {
          const pr = show(lay(buildLabSheet(e)), 273); tick('R12');
          const sheet = pr.querySelector('.lb-run'), PAGE = (210 - 11 - 13) * 96 / 25.4;
          const stray = [...sheet.children].filter(n => !n.matches('.lb-day')).map(n => n.className || n.tagName);
          if (stray.length) bad('R12', key, 'something outside the days takes a page of its own: ' + stray.join(', '));
          for (const d of sheet.querySelectorAll('.lb-day:not(.lb-mapday)')) if (d.getBoundingClientRect().height > PAGE && d.querySelector('.lb-maps .pk-p'))
            bad('R12', key, 'a day spills over its page and still carries its plate maps');
          const n = expPlateList(e).length, drawn = sheet.querySelectorAll('.pk-p').length;
          if (n && drawn < n) bad('R12', key, `${n} plates and ${drawn} maps on the sheet`);
          const tight = [...sheet.querySelectorAll('.lb-aside .pk-g th, .lb-aside .pk-g td, .lb-mapgrid .pk-g th, .lb-mapgrid .pk-g td')].filter(c => c.clientWidth && c.scrollWidth > c.clientWidth + 1).map(c => c.textContent.trim());
          if (tight.length) bad('R12', key, 'a heading or name does not fit its cell in a plate map: ' + [...new Set(tight)].slice(0, 4).join(', '));
          clear(pr);
        });
      }
    }

    if (run('R8')) {
      const xs = [-5, -5.5, -6, -6.5, -7, -7.5, -8, -8.5, -9, -9.5];
      const mkCurve = (ec50, left) => { const x = [], y = []; xs.forEach(v => [0, 1].forEach(k => { x.push(v); y.push(+(5 + 95 / (1 + Math.pow(10, 1.1 * (v - Math.log10(ec50)))) + (k ? 2 : -2)).toFixed(2)); }));
        return { x, y, ex: left ? [[-7, 60]] : [], p: [5, Math.log10(ec50), 1.1, 100], gain: false, n: x.length, ci: [ec50 * 8e8, ec50 * 1.2e9], yl: 'Protein (% of DMSO)' }; };
      const paneOf = (e) => { REPORT_OPEN[e.id] = true; openExp(e.id); renderEditor(); return { secs: (document.querySelector('.pub-secs') || {}).textContent || '', pane: document.querySelector('.exp-pub') }; };
      const nHead = h => { const d = document.createElement('div'); d.innerHTML = String(h || ''); return Array.from(d.querySelectorAll('h4.pub-h, .pd-sec-hd')).filter(n => /^Dose–response curves$/.test(n.textContent.trim())).length; };
      // A — no curves anywhere
      for (const { key, e } of made) await guard('R8', key + ' (no curve)', async () => {
        tick('R8');
        if (expHasCurves(e)) bad('R8', key, 'an experiment with a results table and no curve claims to have curves');
        const raw = pubText(e), live = _pubCurvesFill(raw, e, 'screen');
        if (/pub-curves/.test(raw) || /rcv-svg/.test(live) || nHead(live)) bad('R8', key, 'the Report carries a curves section though nothing was fitted');
        const pdf = buildPrintDoc(ALLON, { kind: 'exp', id: e.id });
        const pd0 = document.createElement('div'); pd0.innerHTML = pdf; pd0.querySelectorAll('style').forEach(n => n.remove());
        if (pd0.querySelector('.pd-cvset, figure.pd-cv, svg.rcv-svg') || nHead(pdf)) bad('R8', key, 'the record PDF carries curves though nothing was fitted');
        if (_pdfxScopeHasCurves({ kind: 'exp', id: e.id })) bad('R8', key, 'the export dialog would offer a curves box for an experiment with no curve');
        const pn = paneOf(e);
        if (/Curves/.test(pn.secs)) bad('R8', key, 'the Report offers a Curves switch for an experiment with no curve');
        if (pn.pane && pn.pane.querySelector('figure.pub-cv, .pub-curves')) bad('R8', key, 'the Report pane has curve panels for an experiment with no curve');
      });
      // B — a fitted dose response is attached, to every type
      for (const { key, e } of made) await guard('R8', key + ' (fitted)', async () => {
        tick('R8');
        const rows = e.integration.results[0].rows; rows[0].curve = mkCurve(1.2e-8, false); rows[1].curve = mkCurve(4.5e-8, true); rows[2].curve = mkCurve(1e-6, false);   // rows[2] is the excluded one
        if (!expHasCurves(e)) { bad('R8', key, 'a fitted curve is attached and the experiment does not see it'); return; }
        e.pubEdited = false; delete e.pubOpts;
        const live = _pubCurvesFill(pubText(e), e, 'screen'), d = document.createElement('div'); d.innerHTML = live;
        const panels = d.querySelectorAll('figure.pub-cv');
        if (nHead(live) !== 1) bad('R8', key, `the Report has ${nHead(live)} curve headings, expected 1`);
        // two curves share a readout, so they are ONE figure on one axis, keyed inside the picture (the excluded measurement is not a series)
        if (panels.length !== 1 || !panels[0].classList.contains('pub-cvov') || d.querySelectorAll('svg.rcv-ov').length !== 1) bad('R8', key, `two curves are ${panels.length} figure(s), expected one overlay`);
        if (panels.length && (panels[0].querySelectorAll('polyline').length !== 2 || /INV-X/.test(panels[0].textContent))) bad('R8', key, 'the overlay does not draw exactly the two fitted, non-excluded curves with their names');
        if (d.querySelectorAll('.rcv-x').length !== 1) bad('R8', key, 'the point left out of the fit is not crossed');
        if (text(d.querySelector('.pub-curves').innerHTML).indexOf('INV-X') >= 0) bad('R8', key, 'an excluded measurement is drawn');
        leaks('R8', key, 'the curves', text(d.querySelector('.pub-curves').innerHTML));
        // the switch and the pane
        const pn = paneOf(e);
        if (!/Curves/.test(pn.secs)) bad('R8', key, 'no Curves switch on a Report that has curves');
        if (!pn.pane || pn.pane.querySelectorAll('figure.pub-cvov').length !== 1) bad('R8', key, 'the Report pane does not show the overlaid curves');
        if (!/Curves apart/.test(pn.secs)) bad('R8', key, 'no "Curves apart" switch though two curves are overlaid');
        // ...and apart, one panel each
        { const o2 = pubOpts(e); o2.curvesSplit = true; e.pubOpts = o2; const dsp = document.createElement('div'); dsp.innerHTML = _pubCurvesFill(pubText(e), e, 'screen');
          if (dsp.querySelectorAll('figure.pub-cv:not(.pub-cvov)').length !== 2 || dsp.querySelector('svg.rcv-ov')) bad('R8', key, 'Curves apart does not give one panel per compound'); delete e.pubOpts; }
        const o = pubOpts(e); o.curves = false; e.pubOpts = o;
        if (/pub-curves/.test(pubText(e)) || nHead(_pubCurvesFill(pubText(e), e)) ) bad('R8', key, 'turning Curves off leaves them in the Report');
        delete e.pubOpts;
        // hand-written wording keeps the curves live and stores no drawing
        e.pubEdited = false; const before = pubText(e); pubEdit(e.id, _pubCurvesFill(before, e, 'screen'));
        if (/rcv-svg/.test(e.pubReady || '')) bad('R8', key, 'a drawing was stored inside the hand-written Report');
        rows[1].curve = mkCurve(4.5e-8, false);
        if ((_pubCurvesFill(pubText(e), e).match(/rcv-x/g) || []).length !== 0) bad('R8', key, 'a hand-written Report shows curves as they were, not as they are');
        e.pubEdited = false; delete e.pubReady; delete e.pubSrcSig; rows[1].curve = mkCurve(4.5e-8, true);
        // the PDF: the report in the series colours, the record copy (OneNote, Copy) in grey ink
        for (const [what, ro] of [['the report', {}], ['the record copy', { record: true }]]) {
          const pdf = buildPrintDoc(ALLON, { kind: 'exp', id: e.id }, ro), dd = document.createElement('div'); dd.innerHTML = pdf;   // ALLON has "Curves apart" on
          if (dd.querySelectorAll('figure.pd-cv').length !== 2) bad('R8', key, `${what} with Curves apart draws ${dd.querySelectorAll('figure.pd-cv').length} panels, expected 2`);
          const pdo = document.createElement('div'); pdo.innerHTML = buildPrintDoc(Object.assign({}, ALLON, { curvesSplit: 0 }), { kind: 'exp', id: e.id }, ro);
          if (pdo.querySelectorAll('figure.pd-cvov').length !== 1 || pdo.querySelectorAll('svg.rcv-ov').length !== 1) bad('R8', key, `${what} does not overlay two curves by default`);
          if (dd.querySelectorAll('svg.rcv-svg').length !== 2 || dd.querySelector('svg.rcv-svg [class*="rcv-"]') || pdo.querySelector('svg.rcv-svg [class*="rcv-"]')) bad('R8', key, `${what}: the panels lean on the app stylesheet instead of carrying their own ink`);
          if (ro.record ? !/stroke="#000"/.test(pdf) : !/stroke="#5f87c5"/.test(pdf)) bad('R8', key, `${what}: the fitted line is not ${ro.record ? 'black' : 'in the series colour'}`);
          if (/var\(--/.test(dd.querySelector('.pd-cvset') ? dd.querySelector('.pd-cvset').innerHTML : '')) bad('R8', key, `${what}: the printed curves use a theme variable`);
          if (nHead(buildPrintDoc(Object.assign({}, ALLON, { curves: 0 }), { kind: 'exp', id: e.id }, ro))) bad('R8', key, `${what}: the curves box does nothing`);
        }
        if (!_pdfxScopeHasCurves({ kind: 'exp', id: e.id })) bad('R8', key, 'the export dialog would hide the curves box for an experiment that has curves');
        if (/figure class="pd-cv|>Dose–response curves</.test(buildMethodsDoc(e))) bad('R8', key, 'the Methods sheet, the manuscript subset, carries curves');
        // Word and OneNote get pictures
        const cp = document.createElement('div'); cp.innerHTML = _pubCurvesFill(pubText(e), e, 'copy'); const nSvg = cp.querySelectorAll('svg.rcv-svg').length; await _rasterCurves(cp);
        if (!nSvg || cp.querySelectorAll('svg.rcv-svg').length || cp.querySelectorAll('img[src^="data:image/png"]').length !== nSvg) bad('R8', key, `a copy for Word has ${cp.querySelectorAll('svg.rcv-svg').length} curve svg and ${cp.querySelectorAll('img[src^="data:image/png"]').length} pictures, expected 0 and ${nSvg}`);
        // and again as data only where there is data: strip them and everything is gone again
        rows.forEach(r => delete r.curve);
        if (expHasCurves(e) || nHead(_pubCurvesFill(pubText(e), e))) bad('R8', key, 'curves remain after the fits were removed');
      });
      // The fit is drawn over the doses tested: from the first to the last point, not across the 0.35-decade margin of the axis (alone and overlaid).
      await guard('R8', 'fit span', async () => {
        const c = mkCurve(1e-7, false), num = (svg, re) => [...svg.matchAll(re)].map(m => +m[1]);
        const one = rcvSvg(c), ov = rcvOverlaySvg([{ name: 'A', detail: '', curve: c }, { name: 'B', detail: '', curve: mkCurve(3e-8, false) }], {});
        for (const [lbl, svg] of [['alone', one], ['overlaid', ov]]) {
          tick('R8');
          const pl = /<polyline points="([^"]+)"/.exec(svg), px = pl ? pl[1].trim().split(/\s+/).map(q => +q.split(',')[0]) : [], cx = [...svg.matchAll(/<circle[^>]* cx="([\d.]+)"[^>]* cy="([\d.]+)"/g)].filter(m => +m[2] < 270).map(m => +m[1]);   // not the legend's swatches, which sit under the plot
          if (!px.length || !cx.length) { bad('R8', lbl, 'no fitted line or no points to compare'); continue; }
          if (Math.abs(Math.min(...px) - Math.min(...cx)) > 1.2 || Math.abs(Math.max(...px) - Math.max(...cx)) > 1.2) bad('R8', lbl, `the fitted line runs ${Math.min(...px)}–${Math.max(...px)} but the points ${Math.min(...cx)}–${Math.max(...cx)}`);
        }
      });
      // The layout follows the count: one curve alone, two to six overlaid, more than six one panel each.
      await guard('R8', 'layout', async () => {
        const m = made[0], e = m.e, rows = e.integration.results[0].rows;
        const fig = n => { rows.length = 0; for (let i = 0; i < n; i++) rows.push({ compound: 'INV-L' + i, target: 'T', potency: 10 + i, effect: 90, hill: 1, r2: .99, curve: mkCurve(1e-8 * (i + 1), i === 1) });
          const d = document.createElement('div'); d.innerHTML = _pubCurvesFill(pubText(e), e, 'screen'); return { ov: d.querySelectorAll('svg.rcv-ov').length, panels: d.querySelectorAll('figure.pub-cv:not(.pub-cvov)').length, lines: d.querySelectorAll('svg.rcv-ov polyline').length, keys: d.querySelectorAll('svg.rcv-ov tspan[font-weight]').length }; };
        tick('R8');
        const one = fig(1); if (one.ov !== 0 || one.panels !== 1) bad('R8', 'layout', `one curve should be one panel, got ${JSON.stringify(one)}`);
        for (const n of [2, 3, 6]) { const r = fig(n); if (r.ov !== 1 || r.panels !== 0 || r.lines !== n || r.keys !== n) bad('R8', 'layout', `${n} curves should be one overlay with ${n} series and ${n} legend entries, got ${JSON.stringify(r)}`); }
        const seven = fig(7); if (seven.ov !== 0 || seven.panels !== 7) bad('R8', 'layout', `seven curves should be seven panels, got ${JSON.stringify(seven)}`);
        // six series stay apart in black and white: every dash/marker pair is different
        fig(6); const d6 = document.createElement('div'); d6.innerHTML = curvesHtml(e, 'print', {});
        const sigs = new Set(Array.from(d6.querySelectorAll('svg.rcv-ov polyline')).map(p => p.getAttribute('stroke') + '|' + (p.getAttribute('stroke-dasharray') || '')));
        if (sigs.size !== 6) bad('R8', 'layout', `six overlaid series are not all told apart on paper (${sigs.size} distinct line styles)`);
        const mk6 = new Set(Array.from(d6.querySelectorAll('svg.rcv-ov > circle, svg.rcv-ov > rect, svg.rcv-ov > polygon')).map(n => n.tagName)); if (mk6.size < 3) bad('R8', 'layout', 'the overlaid series share one marker shape');
        rows.length = 0; RES.forEach(r => rows.push(JSON.parse(JSON.stringify(r))));
      });
      // A folder or project export draws curves only for the experiments that have them.
      await guard('R8', 'bulk', async () => {
        tick('R8');
        const two = made.slice(0, 3); two.forEach(m => { m.e.integration.results[0].rows.forEach(r => delete r.curve); });
        two[0].e.integration.results[0].rows[0].curve = mkCurve(2e-8, false);
        const sc = { kind: 'allexps' }; const t = buildPrintDoc(Object.assign({}, ALLON, { summary: 0 }), sc);   // a summary is a table, not the records
        if (nHead(t) !== 1) bad('R8', 'bulk', `an export of every experiment has ${nHead(t)} curve headings, expected 1 (only one experiment has a fit)`);
        if (!_pdfxScopeHasCurves(sc)) bad('R8', 'bulk', 'the dialog hides the curves box though one experiment in scope has curves');
        two[0].e.integration.results[0].rows.forEach(r => delete r.curve);
        if (_pdfxScopeHasCurves(sc)) bad('R8', 'bulk', 'the dialog offers the curves box though nothing in scope has a curve');
      });
    }

    made.forEach(m => cleanup(m.e));
    window._dl = origDl; window.print = origPrint;
    window.removeEventListener('error', onErr); window.removeEventListener('unhandledrejection', onErr);
  }

  // ── Beta test 2026-09-28 — every class found by breaking Labbook on purpose ─────────────────
  // Each of these was a bug that shipped; each check was proven by putting its bug back.
  {
    const lbAlert0 = window.lbAlert, lbPrompt0 = window.lbPrompt, lbChoose0 = window.lbChoose, lbPicker0 = window.lbPicker, toast0 = window.toast, dl0 = window._dl;
    window.toast = () => {};
    const mkB = async (key) => { openQuick(key || 'HB', {}); const e = await created(() => createExperiment()); closeNew(); return e; };
    const nTrash = k => Object.keys(LB.data.trash || {}).filter(t => LB.data.trash[t].kind === k).length;
    const clean = [];

    // B1 — undo takes the trash entry with it (a later restore wrote a stale copy over live edits).
    if (run('B1')) await guard('B1', 'deletes', async () => {
      const e = await mkB(); clean.push(e); openExp(e.id);
      const cases = [
        ['experiment', () => delExperiment(e.id)],
        ['block', () => { openExp(e.id); delBlock(LB.data.experiments[e.id].blocks[1].id); }],
        ['file', () => { const x = LB.data.experiments[e.id]; x.files = [{ id: 'invf', attId: 'inva', name: 'f.txt', mime: 'text/plain', size: 1, kind: 'other', added: 1 }]; removeFile('exp:' + e.id, 'invf'); }],
        ['result', () => { const x = LB.data.experiments[e.id]; x.integration = { results: [{ id: 'invr', rows: [{ compound: 'A', potency: 1 }] }] }; delResult(e.id, 'invr'); }],
        ['day', () => { LB.data.notebook['2031-01-02'] = { date: '2031-01-02', html: '<p>x</p>' }; delDay('2031-01-02'); }],
        ['page', () => { newPage(); const pg = _curPage(); pg.title = 'INV'; delPage(pg.id); }],
      ];
      for (const [k, fn] of cases) { tick('B1');
        const t0 = nTrash(k); fn(); await sleep(60);
        if (nTrash(k) !== t0 + 1) { bad('B1', k, `deleting a ${k} did not put it in Deleted items`); continue; }
        lbUndo(); await sleep(30);
        if (nTrash(k) !== t0) bad('B1', k, `⌘Z brought the ${k} back and left it in Deleted items too`);
      }
      delete LB.data.notebook['2031-01-02'];
    });

    // B2 — an action that changes the record is one undo step, and undoing it restores the record.
    if (run('B2')) await guard('B2', 'actions', async () => {
      const e = await mkB(); clean.push(e); openExp(e.id);
      window.lbPrompt = (m, v) => Promise.resolve(v); window.lbPicker = (t, items, cb) => cb(items[items.length - 1]);
      LB.data.experiments[e.id].integration = { results: [{ id: 'r', rows: [{ compound: 'A', potency: 1 }] }] };
      const acts = [
        ['snooze', () => snoozeBlock(e.id, LB.data.experiments[e.id].blocks[1].id, 1)],
        ['move', () => moveExpTo(e.id)], ['archive', () => setExpArchived(e.id, true)], ['status', () => setExpStatus(e.id, 'paused')],
        ['exclude', () => toggleResultExcluded(e.id, 'r', 0)], ['start date', () => { openExp(e.id); setField('startDate', '2031-03-03'); }],
        ['code', () => { openExp(e.id); setField('code', 'INV_CODE_B2'); }],
        ['week drag', () => { selectNode('week'); const bk = LB.data.experiments[e.id].blocks[0]; WK_DRAG = { kind: 'block', a: e.id, b: bk.id }; wkMoveTo(addDays(bk.date, 1)); }],
      ];
      window.lbChoose = () => Promise.resolve('one');
      for (const [k, fn] of acts) { tick('B2');
        const before = JSON.stringify(LB.data.experiments[e.id]), n0 = UNDO.stack.length;
        fn(); await sleep(60);
        if (JSON.stringify(LB.data.experiments[e.id]) === before) { bad('B2', k, 'the action changed nothing (harness)'); continue; }
        if (UNDO.stack.length <= n0) { bad('B2', k, `"${k}" changed the experiment with no undo step`); continue; }
        lbUndo(); await sleep(30);
        if (JSON.stringify(LB.data.experiments[e.id]) !== before) bad('B2', k, `⌘Z after "${k}" did not give the experiment back as it was`);
      }
      for (const [k, fn, cnt] of [['duplicate', () => dupExperiment(e.id)], ['replicate', () => repeatExperiment(e.id)]]) { tick('B2');
        const n = Object.keys(LB.data.experiments).length; fn(); await sleep(80); lbUndo(); await sleep(30);
        if (Object.keys(LB.data.experiments).length !== n) bad('B2', k, `⌘Z after "${k}" left the new experiment behind`); }
      window.lbPrompt = lbPrompt0; window.lbPicker = lbPicker0; window.lbChoose = lbChoose0;
    });

    // B3 — snoozing a step never re-dates a ticked one.
    if (run('B3')) for (const key of KEYS) await guard('B3', key, async () => {
      openQuick(key, {}); const e = await created(() => createExperiment()); closeNew(); if (!e) return; clean.push(e);
      const bs = blocksInRunOrder(e).filter(b => b.date); if (bs.length < 2) return; tick('B3');
      setBlockDone(e.id, bs[0].id, true, true); const d0 = bs[0].date;
      snoozeBlock(e.id, bs[bs.length - 1] === bs[0] ? bs[1].id : bs[1].id, 2);
      if (LB.data.experiments[e.id].blocks.find(b => b.id === bs[0].id).date !== d0) bad('B3', key, 'snoozing a later step moved a step that was already ticked');
    });

    // B4 — a plate-reader grid is read whatever separates its numbers.
    if (run('B4')) await guard('B4', 'shapes', async () => {
      for (const fmt of ['96', '384']) { const d = PLATE_FORMATS[fmt], R = String(PLATE_ROWS).slice(0, d.r).split('');
        const g = R.map((r, i) => Array.from({ length: d.c }, (_, j) => i * 100 + j + 1));
        const shapes = { tab: g.map(r => r.join('\t')), spaces: g.map(r => r.join(' ')), wide: g.map(r => r.join('    ')),
          lettered: g.map((r, i) => R[i] + '  ' + r.join(' ')), semi: g.map(r => r.map(x => x + ',5').join(';')), csv: g.map(r => r.join(',')),
          header: [Array.from({ length: d.c }, (_, j) => j + 1).join('\t')].concat(g.map((r, i) => R[i] + '\t' + r.join('\t'))) };
        for (const [n, lines] of Object.entries(shapes)) { tick('B4');
          const v = plParseValues(lines.join('\n'), fmt), want = d.r * d.c, got = v ? Object.keys(v).length : 0;
          if (got !== want) { bad('B4', fmt + ' ' + n, `read ${got} of ${want} wells`); continue; }
          const last = R[d.r - 1] + d.c, exp = (d.r - 1) * 100 + d.c + (n === 'semi' ? 0.5 : 0);
          if (v[last] !== exp) bad('B4', fmt + ' ' + n, `${last} read as ${v[last]}, not ${exp}`); }
      }
    });

    // B5 — no CSV cell a spreadsheet would run as a formula.
    if (run('B5')) await guard('B5', 'csv', async () => {
      const e = await mkB(); clean.push(e); tick('B5');
      e.integration = { results: [{ id: 'r', source: '=cmd', rows: [{ compound: '=HYPERLINK("x")', target: '@SUM(A1)', potency: -5, effect: '+1', note: '-note' }] }] };
      e.blocks[0].note = '<p>=2+2</p>'; e.blocks[0].title = '+step';
      const got = []; window._dl = (n, t) => { got.push(String(t)); };
      try { exportResultsCSV(e.id); } catch (x) {} try { exportStepsCSV(e.id); } catch (x) {}
      window._dl = dl0;
      if (!got.length) { bad('B5', 'csv', 'no CSV was produced (harness)'); return; }
      got.join('\n').split(/\r?\n/).forEach(line => { const cells = []; let cur = '', q = false;
        for (let i = 0; i < line.length; i++) { const ch = line[i]; if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; } else if (ch === '"') q = true; else if (ch === ',') { cells.push(cur); cur = ''; } else cur += ch; }
        cells.push(cur);
        cells.forEach(c => { if (/^[=+\-@]/.test(c) && !/^[+\-]?(\d+\.?\d*|\.\d+)(e[+\-]?\d+)?$/i.test(c)) bad('B5', 'csv', `a cell starts a formula: ${c.slice(0, 40)}`); }); });
    });

    // B6 — text somebody else wrote never runs as script: names, codes, notes, targets, imports.
    if (run('B6')) await guard('B6', 'injection', async () => {
      window.__invX = 0; tick('B6');
      const X = t => `<img src=x onerror="__invX++">${t}');__invX++;//"'`;
      const e = await mkB(); clean.push(e);
      e.title = X('t'); e.aim = X('a'); e.code = 'C' + X('c'); e.plasmids = X('p'); e.outcome = { verdict: 'worked', text: X('o'), at: Date.now() };
      e.blocks[0].title = X('s'); e.blocks[0].log = X('l'); e.blocks[0].done = true; e.blocks[0].completedAt = Date.now();
      e.integration = { results: [{ id: 'r', source: X('src'), potencyUnit: 'nM', rows: [{ compound: X('cmp'), target: X('tg1'), potency: 5 }, { compound: 'B', target: X('tg2'), potency: 7, note: X('n') }] }] };
      e.startDate = todayStr(); e.blocks.forEach(b => { b.date = todayStr(); });
      e.plate = { format: '96', title: X('pt'), types: [{ id: 'ty', name: X('ty'), color: '#f00' }], wells: { A1: { typeId: 'ty', compound: X('w'), label: X('wl'), note: X('wn') } } };
      save();
      const screens = [() => selectNode('home'), () => selectNode('exps'), () => selectNode('today'), () => selectNode('week'), () => openJournalWs(),
        () => openExp(e.id), () => { openExp(e.id); expTab('pub'); }, () => { openPlateEditor('exp:' + e.id); }, () => { try { closePlateEditor(); } catch (x) {} openPdfExport(); }];
      for (const s of screens) { try { s(); } catch (x) {} await sleep(60); }
      // and through an import, where rich text is expected
      const src = JSON.parse(buildExpJSON(e)); src.experiment.blocks[0].note = '<p>ok</p><img src=x onerror="__invX++"><a href="javascript:__invX++">l</a>';
      importExpFile(new File([JSON.stringify(src)], 'x.json')); await sleep(400);
      document.querySelectorAll('.modal-back.open .btn.primary').forEach(b => b.click()); await sleep(300);
      const imp = Object.keys(LB.data.experiments).map(k => LB.data.experiments[k]).find(x => x.imported && x.imported.originalId === e.id);
      if (imp) { clean.push(imp); openExp(imp.id); await sleep(200);
        // Absolute, not only what happens to be drawn: nothing executable survives an import.
        const bad6 = []; (function walk(o, at) { if (typeof o === 'string') { if (/\son[a-z]+\s*=|javascript:|<script/i.test(o)) bad6.push(at); }
          else if (o && typeof o === 'object') Object.keys(o).forEach(k => walk(o[k], at + '.' + k)); })(imp, 'e');
        if (bad6.length) bad('B6', 'import', 'an imported record still carries executable markup at ' + bad6.slice(0, 3).join(', ')); }
      else bad('B6', 'import', 'the import did not land (harness)');
      try { closePdfExport && closePdfExport(); } catch (x) {} document.querySelectorAll('.modal-back.open').forEach(m => m.classList.remove('open'));
      await sleep(150);
      if (window.__invX) bad('B6', 'injection', `text from a record ran as script ${window.__invX} time(s)`);
    });

    // B7 — a malformed payload from another app, or a potency that is not finite, breaks nothing.
    if (run('B7')) await guard('B7', 'payloads', async () => {
      const e = await mkB(); clean.push(e); openExp(e.id);
      const cases = { nullResult: { results: [null] }, rowsNotList: { results: [{ rows: 'x' }] }, nullRow: { results: [{ rows: [null, { compound: 'A', potency: 'abc' }] }] },
        tableBad: { tables: [{ cols: 'x', rows: 5 }] }, plateBad: { plate: { wells: 'x' } }, infinite: { results: [{ id: 'i', potencyUnit: 'nM', rows: [{ compound: 'I', target: 'T', potency: 'Infinity' }, { compound: 'J', target: 'T', potency: 1e12 }] }] } };
      for (const [n, ctx] of Object.entries(cases)) { tick('B7');
        try { _mergeDHubContext(Object.assign({ experiment: { id: e.id } }, ctx)); openExp(e.id); expTab('res'); renderEditor(); selectNode('home'); }
        catch (x) { bad('B7', n, 'threw: ' + x.message); }
        LB.data.experiments[e.id].integration = { results: [], tables: [] }; delete LB.data.experiments[e.id].plate; }
    });

    // B20 — pictures sent by another app (Echo's plate maps) land in the experiment's Files, and only real images do.
    if (run('B20')) await guard('B20', 'pictures', async () => {
      const e = await mkB(); clean.push(e); openExp(e.id); tick('B20');
      const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
      const n0 = (LB.data.experiments[e.id].files || []).length;
      _mergeDHubContext({ experiment: { id: e.id }, images: [{ name: 'BRD2-01_raw.png', dataUrl: png, caption: 'BRD2-01 — Raw luminescence' }, { name: 'evil.html', dataUrl: 'data:text/html;base64,PHNjcmlwdD4=' }] });
      await sleep(1500);
      const files = LB.data.experiments[e.id].files || [], last = files[files.length - 1] || {};
      if (files.length !== n0 + 1) bad('B20', 'count', 'expected one new file, got ' + (files.length - n0));
      else if (last.kind !== 'image' || last.caption !== 'BRD2-01 — Raw luminescence' || last.name !== 'BRD2-01_raw.png') bad('B20', 'shape', JSON.stringify(last));
      if (files.some(f => /evil/.test(f.name))) bad('B20', 'html', 'a non-image was attached');
      // a transparent picture (a Ribbon or Blot figure) is stored as a JPEG, which has no transparency: it must land on white, not black
      const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8; const cx = cv.getContext('2d'); cx.fillStyle = '#e53935'; cx.fillRect(3, 3, 2, 2);
      const blob = await new Promise(r => cv.toBlob(r, 'image/png')), url = await _compressImage(new File([blob], 'fig.png', { type: 'image/png' }));
      const im = new Image(); im.src = url; await im.decode(); const c2 = document.createElement('canvas'); c2.width = 8; c2.height = 8; const x2 = c2.getContext('2d'); x2.drawImage(im, 0, 0); const px = x2.getImageData(0, 0, 1, 1).data;
      if (!(px[0] > 240 && px[1] > 240 && px[2] > 240)) bad('B20', 'transparent', 'a transparent picture was stored on ' + Array.from(px).join(','));
    });

    // B21 — an Echo picklist is stored in the experiment, all of it, and every plate can be checked.
    if (run('B21')) await guard('B21', 'picklist', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'D2B_OA_TIMING', tpl = LB.data.presets[key];
      if (!tpl) { bad('B21', 'setup', 'the OA timing preset is not in the notebook'); return; }
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup)));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'D2B', title: 'INV picklist', code: 'INV_B21', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); openExp(e.id); tick('B21');
      // Three destination plates named so that a plain sort would put P10 before P2.
      const rows = 'ABCDEFGHIJKLMNOP', L = ['Protocol Name,D2B_INV.edr', 'Run Date/Time,2026-10-01 10:00', '', '[DETAILS]',
        'Source Plate Name,Source Well,Destination Plate Name,Destination Well,Transfer Volume,Actual Volume,Sample Name,Fluid Type,Destination Concentration,Destination Concentration Units,Transfer Status'];
      const names = { P10: 'C', P2: 'B', P1: 'A' };
      for (const [pl, tag] of Object.entries(names)) for (let k = 0; k < 4; k++) for (let i = 0; i < 3; i++)
        L.push(`S,A1,${pl},${rows[1 + i]}${k + 2},25,25,${tag}-${k + 1},DMSO,${(1e-5 / Math.pow(3, i)).toExponential(3).toUpperCase().replace('E-', 'E-0')},M,${(pl === 'P2' && k === 1 && i === 1) ? 'Fail: no flight' : ''}`);
      L.push('S,A1,P1,B12,25,25,DMSO,DMSO,,,');
      const csv = L.join('\n');
      // the real gesture: a file dropped on the square
      const zone = document.querySelector('.echo-drop');
      if (!zone) { bad('B21', 'square', 'no drop square on an experiment with an Echo step'); return; }
      const dt = new DataTransfer(); dt.items.add(new File([csv], 'INV_picklist.csv', { type: 'text/csv' }));
      zone.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
      await sleep(1200);
      const R = LB.data.experiments[e.id].echoRun;
      if (!R) { bad('B21', 'stored', 'nothing was stored after the drop'); return; }
      if (R.plates.map(p => p.name).join() !== 'P1,P2,P10') bad('B21', 'order', 'plates came out as ' + R.plates.map(p => p.name).join());
      if (R.skipped !== 1) bad('B21', 'failed', 'expected 1 failed transfer, got ' + R.skipped);
      const p2 = R.plates.find(p => p.name === 'P2');
      if (!p2 || !p2.failed || !p2.failed.C3) bad('B21', 'failed well', 'the failed transfer is not kept on its well: ' + JSON.stringify(p2 && p2.failed));
      if (p2 && p2.wells.C3) bad('B21', 'failed well', 'a failed transfer was recorded as dosed');
      if (R.compounds.length !== 12) bad('B21', 'compounds', 'expected 12 compounds, got ' + R.compounds.length);
      const ex = LB.data.experiments[e.id];
      if (!(ex.files || []).some(f => f.name === 'INV_picklist.csv' && f.caption === 'Echo picklist')) bad('B21', 'file', 'the CSV is not on the Files tab');
      if (!ex.plate.wells.B2 || ex.plate.wells.B2.compound !== 'A-1') bad('B21', 'plate map', 'plate 1 was not folded into the plate map: ' + JSON.stringify(ex.plate.wells.B2));
      // Check plates
      openCheckPlates(e.id); await sleep(200);
      const card = () => document.getElementById('lb-dialog-card');
      if (!card() || !/Check plates/.test(card().textContent)) { bad('B21', 'dialog', 'Check plates did not open'); return; }
      if (card().querySelectorAll('.ck-pill:not(.all)').length !== 3) bad('B21', 'selector', 'expected 3 plate buttons');
      for (let i = 0; i < 3; i++) { ckGo(i); await sleep(60);
        const lbls = [...card().querySelectorAll('.ck-lbl span')].map(x => x.textContent);
        const want = R.plates[i].name === 'P1' ? ['A-1', 'A-2', 'A-3', 'A-4'] : R.plates[i].name === 'P2' ? ['B-1', 'B-2', 'B-3', 'B-4'] : ['C-1', 'C-2', 'C-3', 'C-4'];
        const cmp = want.concat(i === 0 ? ['DMSO'] : []);
        if (cmp.some(n => !lbls.includes(n)) || lbls.length !== cmp.length) bad('B21', 'labels plate ' + (i + 1), `labels ${JSON.stringify(lbls)}, expected ${JSON.stringify(cmp)} (one per block, a failed well must not split its compound's block)`);
        if (!new RegExp('Plate ' + (i + 1) + ' of 3').test(card().textContent)) bad('B21', 'selector', 'plate ' + (i + 1) + ' is not the one shown');
        const nw = card().querySelectorAll('.ck-w:not(.empty):not(.fail)').length;
        if (nw !== Object.keys(R.plates[i].wells).length) bad('B21', 'wells plate ' + (i + 1), `drew ${nw} wells, the picklist has ${Object.keys(R.plates[i].wells).length}`); }
      ckGo(1); await sleep(60);
      if (card().querySelectorAll('.ck-w.fail').length !== 1) bad('B21', 'failed mark', 'the failed well is not crossed on plate 2');
      ckGo('all'); await sleep(60);
      if (card().querySelectorAll('.ck-mini').length !== 3) bad('B21', 'all plates', 'the All view does not show 3 plates');
      ckStep(1); await sleep(60);
      if (!/Plate 1 of 3/.test(card().textContent)) bad('B21', 'arrows', 'stepping from All did not land on plate 1');
      ckClose();
      // replacing keeps one picklist, not two; removing takes only the picklist
      const c0 = window.lbConfirm; window.lbConfirm = () => Promise.resolve(true);
      echoImportText(e.id, csv, new File([csv], 'INV_picklist.csv'), false); await sleep(300);
      if (LB.data.experiments[e.id].echoRun.plates.length !== 3) bad('B21', 'replace', 'a replaced picklist has ' + LB.data.experiments[e.id].echoRun.plates.length + ' plates');
      echoRemove(e.id); await sleep(200); window.lbConfirm = c0;
      if (LB.data.experiments[e.id].echoRun) bad('B21', 'remove', 'the picklist is still there after Remove');
      if (!LB.data.experiments[e.id].plate.wells.B2 || LB.data.experiments[e.id].plate.wells.B2.compound !== 'A-1') bad('B21', 'remove', 'removing the picklist emptied the plate map');
      if (!(LB.data.experiments[e.id].files || []).some(f => f.name === 'INV_picklist.csv')) bad('B21', 'remove', 'removing the picklist deleted the CSV from Files');
    });


    // B22 — a compound LIST (source plate, well, compound code, stock) lands on the user's compound blocks.
    if (run('B22')) await guard('B22', 'compound list', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = Object.keys(LB.data.presets).find(k => k === 'NB_SPARK_SCREEN96');
      if (!key) { bad('B22', 'setup', 'the SPARK screen preset is not in the notebook'); return; }
      const tpl = LB.data.presets[key];
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV list', code: 'INV_B22', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); openExp(e.id); tick('B22');
      const rows = 'ABCDEFGH';
      const mk = (hdr, sep = ',') => { const L = hdr ? [hdr] : []; for (let r = 0; r < 8; r++) for (let c = 1; c <= 12; c++) L.push(['SPARK1', rows[r] + c, `SPARK1_${rows[r]}${c}`, '5'].join(sep)); return L.join('\r\n') + '\r\n'; };
      const slots0 = plateCompoundSlots(e.plate);
      const per = slots0.length;
      if (per < 2) { bad('B22', 'slots', 'the layout has ' + per + ' compound blocks'); return; }
      const ctlBefore = JSON.stringify(['A1', 'B1', 'A12'].map(w => e.plate.wells[w]));
      const concBefore = JSON.stringify(slots0.map(sl => sl.ids.map(i => e.plate.wells[i].conc)));
      // header spellings that differ from the file we were given, a headerless file, a European export
      const variants = {
        'as given': mk('Source plate Barcode,Source Well,Compound Code,Concentration (mM)'),
        'other names': mk('Plate ID,Well,Sample Name,Stock (mM)'),
        'no header': mk(''),
        'semicolons': mk('Barcode;Source Well;Compound;Conc (mM)', ';'),
      };
      const c0 = window.lbConfirm; window.lbConfirm = () => Promise.resolve(true);
      for (const [n, csv] of Object.entries(variants)) {
        const r = parseEchoPicklist(csv);
        if (r.error || !r.source) { bad('B22', n, 'not read as a compound list: ' + (r.error || JSON.stringify(Object.keys(r)))); continue; }
        if (r.list.length !== 96 || r.list[0].name !== 'SPARK1_A1' || r.list[95].name !== 'SPARK1_H12') bad('B22', n, 'read ' + r.list.length + ' compounds, first ' + r.list[0].name + ', last ' + r.list[r.list.length - 1].name);
        if (n !== 'no header' && r.list[0].mM !== 5) bad('B22', n, 'stock concentration read as ' + r.list[0].mM);
      }
      const csv = variants['as given'];
      echoImportText(e.id, csv, new File([csv], 'SPARK1_Picklist.csv'), false); await sleep(600);
      window.lbConfirm = c0;
      const ex = LB.data.experiments[e.id], R = ex.echoRun;
      if (!R || !R.source) { bad('B22', 'stored', 'nothing stored'); return; }
      const nP = Math.ceil(96 / per);
      if (R.plates.length !== nP || R.perPlate !== per) bad('B22', 'plates', `expected ${nP} plates of ${per}, got ${R.plates.length} of ${R.perPlate}`);
      if (R.compounds.length !== 96) bad('B22', 'compounds', 'stored ' + R.compounds.length);
      // plate 1 = the first `per` compounds, one per block, in reading order
      const slots1 = plateCompoundSlots(ex.plate);
      const got = slots1.map(sl => sl.name);
      const want = R.compounds.slice(0, per);
      if (JSON.stringify(got) !== JSON.stringify(want)) bad('B22', 'plate 1 order', `blocks hold ${got.slice(0, 4)}…, expected ${want.slice(0, 4)}…`);
      // every well of a block carries its block's compound, and nothing else changed
      slots1.forEach((sl, j) => sl.ids.forEach(id => { if (ex.plate.wells[id].compound !== want[j]) bad('B22', 'wells', id + ' holds ' + ex.plate.wells[id].compound + ', block ' + (j + 1) + ' is ' + want[j]); }));
      if (JSON.stringify(['A1', 'B1', 'A12'].map(w => ex.plate.wells[w])) !== ctlBefore) bad('B22', 'controls', 'the control wells changed');
      if (JSON.stringify(slots1.map(sl => sl.ids.map(i => ex.plate.wells[i].conc))) !== concBefore) bad('B22', 'concentrations', 'the concentrations on the blocks changed');
      // later plates continue the list with the same geometry
      R.plates.forEach((pl, k) => {
        const ids = Object.keys(pl.wells).filter(i => !pl.wells[i].dmsoOnly), names = [...new Set(ids.map(i => pl.wells[i].compound))];
        const w = R.compounds.slice(k * per, (k + 1) * per);
        if (JSON.stringify(names) !== JSON.stringify(w)) bad('B22', 'plate ' + (k + 1), `holds ${names.slice(0, 3)}…, expected ${w.slice(0, 3)}…`);
        slots1.forEach((sl, j) => { if (k * per + j < 96) sl.ids.forEach(id => { if (!pl.wells[id] || pl.wells[id].compound !== R.compounds[k * per + j]) bad('B22', 'plate ' + (k + 1) + ' geometry', id + ' does not follow the layout'); }); });
      });
      if (!(ex.files || []).some(f => f.name === 'SPARK1_Picklist.csv' && f.caption === 'Compound list')) bad('B22', 'file', 'the list is not on the Files tab');
      // the square says what it holds and Check plates works from it
      if (!/Compound list/.test(document.querySelector('.echo-drop')?.textContent || '')) bad('B22', 'square', 'the drop square does not say it holds a compound list');
      openCheckPlates(e.id); await sleep(200);
      const card = document.getElementById('lb-dialog-card');
      if (!card || card.querySelectorAll('.ck-pill:not(.all)').length !== nP) bad('B22', 'check plates', 'Check plates does not offer ' + nP + ' plates');
      ckClose();
      // a file that is neither is refused, not laid onto the plate
      const junk = parseEchoPicklist('a,b\r\n1,2\r\n');
      if (!junk.error) bad('B22', 'junk', 'an unrelated CSV was accepted');
    });

    // B22c — which block is compound 1, 2, 3: with the series across the columns, down the left column of blocks and then
    // the next (it went left, right, left, right); with the series down the rows, left to right.
    if (run('B22')) await guard('B22', 'block order', async () => {
      const draw = (down) => {
        const p = newPlate('384'); p.groups = {}; p.types = [{ id: 'dose', name: 'Dose series', color: '#cfe2f3' }];
        let k = 0;
        for (let band = 0; band < 3; band++) for (let half = 0; half < 2; half++) {
          const gid = 'g' + (k++); p.groups[gid] = { label: gid, cpd: true };
          for (let a = 0; a < 2; a++) for (let i = 0; i < 4; i++) {
            const r = down ? 1 + band * 4 + i : 1 + band * 2 + a, c = down ? 1 + half * 2 + a : 1 + half * 4 + i;
            p.wells[wellIdOf(r, c)] = { typeId: 'dose', groupId: gid, conc: _fmtConc(1000 / Math.pow(3, i)) };
          }
        }
        return p;
      };
      for (const [name, p, want] of [['series across', draw(false), 'g0,g2,g4,g1,g3,g5'], ['series down', draw(true), 'g0,g1,g2,g3,g4,g5']]) {
        const typed = _plSlots(p).map(s => s.gid).join();
        if (typed !== want) bad('B22', name, 'typed names go to blocks ' + typed + ', expected ' + want);
        _plRenumberCpds(p);
        const listed = plateCompoundSlots(p).map(s => s.gid).join();
        if (listed !== want) bad('B22', name, 'a dropped compound list goes to blocks ' + listed + ', expected ' + want);
      }
    });

    // B22b — the same list on every D2B preset: its 384 plate draws one compound per COLUMN and names no block, so a
    // list was refused with "no plate map with compound blocks" on every D2B experiment (Jon's own picklist, 2026-11-11).
    if (run('B22')) await guard('B22', 'D2B column plate', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const keys = Object.keys(LB.data.presets).filter(k => /^D2B/.test(k));
      if (!keys.length) { bad('B22', 'D2B setup', 'no D2B preset in the notebook'); return; }
      // the example the lab keeps: plate barcode, source well (A1 and E01 spellings mixed), code, stock
      const rows = 'ABCDEFGH', L = ['Source plate Barcode,Source Well,Compound Code,Concentration (mM)'];
      for (let r = 0; r < 8; r++) for (let c = 1; c <= 12; c++) L.push(['D2B_X', rows[r] + (r >= 4 && c < 10 ? '0' + c : c), `X_${rows[r]}${c}`, '1'].join(','));
      L.push('D2B_X,P2,dBET6,1', 'D2B_X,P3,SIM1,1');
      const csv = L.join('\r\n') + '\r\n', N = 98;
      const asked = [], a0 = window.lbAlert, c0 = window.lbConfirm;
      window.lbAlert = (m) => { asked.push(String(m)); return Promise.resolve(); };
      window.lbConfirm = () => Promise.resolve(true);
      try {
        for (const key of keys) {
          const tpl = LB.data.presets[key];
          const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
          const before = new Set(Object.keys(LB.data.experiments));
          buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'D2B', title: 'INV D2B list', code: 'INV_B22B_' + key, setup: su, plate: true });
          const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); openExp(e.id); tick('B22');
          asked.length = 0;
          const per = plateCompoundSlots(e.plate).length;
          if (per < 2) { bad('B22', key, 'the D2B plate has ' + per + ' compound blocks, so a compound list has nowhere to go'); continue; }
          const dmso0 = Object.values(e.plate.wells).filter(w => w.typeId === 'dmso').length;
          echoImportText(e.id, csv, new File([csv], 'D2B_list.csv'), false); await sleep(500);
          const ex = LB.data.experiments[e.id], R = ex.echoRun;
          if (!R || !R.source) { bad('B22', key, 'nothing stored: ' + (asked[0] || 'no message').slice(0, 120)); continue; }
          const nP = Math.ceil(N / per);
          if (R.plates.length !== nP) bad('B22', key, `expected ${nP} plates of ${per}, got ${R.plates.length}`);
          if (R.compounds.length !== N) bad('B22', key, 'stored ' + R.compounds.length + ' compounds, the file has ' + N);
          // a compound fills its whole column (every dose and replicate), the next compound the next column
          const cols = plateCompoundSlots(ex.plate);
          cols.forEach((sl, j) => sl.ids.forEach(id => { if (ex.plate.wells[id].compound !== R.compounds[j]) bad('B22', key, id + ' holds ' + ex.plate.wells[id].compound + ', column ' + (j + 1) + ' is ' + R.compounds[j]); }));
          // the DMSO columns are on every assay plate, not only the first (they are typed, never named)
          R.plates.forEach((pl, k) => { const d = Object.values(pl.wells).filter(w => w.dmsoOnly).length; if (d !== dmso0) bad('B22', key, `plate ${k + 1} has ${d} DMSO wells, the map has ${dmso0}`); });
        }
      } finally { window.lbAlert = a0; window.lbConfirm = c0; }
    });


    // B25 — the Echo square belongs to an experiment that uses an Echo.
    if (run('B25')) await guard('B25', 'echo square', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_SPARK_SCREEN96', tpl = LB.data.presets[key];
      if (!tpl) { bad('B25', 'setup', 'the SPARK screen preset is not in the notebook'); return; }
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup)));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV no echo', code: 'INV_B25', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); openExp(e.id); tick('B25');
      const sq = () => document.querySelector('.echo-drop[data-exp="' + e.id + '"]');   // this experiment's, not one left on screen by an earlier check
      if (!e.plate || !plateCompoundSlots(e.plate).length) { bad('B25', 'setup', 'the experiment has no named conditions to test with'); return; }
      if (sq()) bad('B25', 'square', 'a plate with named conditions and no Echo step got the Echo picklist square');
      openPlateEditor('exp:' + e.id); plSetMode('plate'); await sleep(60);
      if (document.getElementById('pl-side').querySelector('[onclick*="plImportEcho"]')) bad('B25', 'import', 'the plate editor offers Import Echo picklist to an experiment without an Echo');
      closePlateEditor();
      // added on purpose, put away again, and the button to bring it back is there
      if (![...document.querySelectorAll('.bench-top .lean-tog')].some(b => /Echo picklist/.test(b.textContent))) bad('B25', 'add', 'no "+ Echo picklist" on an experiment without one');
      echoSetUse(e.id, true); await sleep(60);
      if (!sq()) { bad('B25', 'added', 'adding the Echo picklist showed no square'); return; }
      if (!sq().querySelector('.ed-x')) bad('B25', 'dismiss', 'the empty square has no way to put it away');
      openPlateEditor('exp:' + e.id); plSetMode('plate'); await sleep(60);
      if (!document.getElementById('pl-side').querySelector('[onclick*="plImportEcho"]')) bad('B25', 'import', 'an experiment with the Echo added is not offered Import Echo picklist');
      closePlateEditor();
      sq().querySelector('.ed-x').click(); await sleep(60);
      if (sq() || !LB.data.experiments[e.id].noEcho) bad('B25', 'dismissed', 'the square came back after it was put away');
    });

    // B26 — the plate editor draws the plate to its column, with tabs that are always there.
    if (run('B26')) await guard('B26', 'plate editor', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_SPARK_SCREEN96', tpl = LB.data.presets[key];
      if (!tpl) { bad('B26', 'setup', 'the SPARK screen preset is not in the notebook'); return; }
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup)));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV editor', code: 'INV_B26', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); openExp(e.id); tick('B26');
      openPlateEditor('exp:' + e.id); await sleep(80);
      const tabs = () => [...document.querySelectorAll('#pl-side .pl-tabs button')].map(b => b.textContent);
      const on = () => (document.querySelector('#pl-side .pl-tabs button.on') || {}).textContent;
      if (on() !== 'Plasmids') bad('B26', 'opens on', 'a drawn NanoBRET map opened on ' + on() + ', not Plasmids');
      if (!tabs().includes('Compounds')) bad('B26', 'compounds', 'a SPARK screen (doses compounds) has no Compounds tab');
      if (tabs().length < 3 || tabs()[0] !== 'Plate' || tabs().includes('Data')) bad('B26', 'tabs', 'the steps are not Plate first, with the data on it: ' + tabs().join(','));
      const w = document.querySelector('#pl-grid .pl-w').getBoundingClientRect().width, left = document.querySelector('.pl-left').getBoundingClientRect(), g = document.getElementById('pl-grid').getBoundingClientRect();
      if (w < 28) bad('B26', 'fills', 'a 96-well plate is drawn at ' + Math.round(w) + ' px a well in a ' + Math.round(left.width) + ' px column');
      if (g.right > left.right + 1) bad('B26', 'inside', 'the plate runs ' + Math.round(g.right - left.right) + ' px past its column');
      plSetMode('plate'); await sleep(40);
      if (!document.querySelector('#pl-side select[onchange*="plSetFormat"]')) bad('B26', 'plate tab', 'the Plate tab has no format');
      PL.sel = { A1: 1, A2: 1 }; plRender();
      if (on() !== 'Plate') bad('B26', 'selecting', 'selecting wells moved the editor off the Plate step to ' + on());
      closePlateEditor();
      // a blank map opens on the Plate tab
      const ex = LB.data.experiments[e.id]; ex.plate.wells = {}; save();
      openPlateEditor('exp:' + e.id); await sleep(60);
      if (on() !== 'Plate') bad('B26', 'blank', 'a blank map opened on ' + on());
      closePlateEditor();
    });

    // B27 — the plate editor is content-aware: it reads what the experiment is made of.
    if (run('B27')) await guard('B27', 'content aware', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_SPARK_SCREEN96', tpl = LB.data.presets[key];
      if (!tpl) { bad('B27', 'setup', 'the SPARK screen preset is not in the notebook'); return; }
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup)));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV aware', code: 'INV_B27', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); openExp(e.id); tick('B27');
      const ctx = () => document.querySelector('#pl-side .pl-ctx');
      const pls = () => document.querySelector('#pl-side .pl-sec-pls');
      openPlateEditor('exp:' + e.id); await sleep(60);
      const roles = [...document.querySelectorAll('#pl-side .pl-prole')].map(x => x.value);
      if (!pls() || !roles.includes('donor') || !roles.includes('acceptor')) bad('B27', 'roles', 'a NanoBRET plate does not list its donor and acceptor: ' + (pls() && pls().textContent));
      e.plate.types = e.plate.types.slice(1); plRender();
      if (!ctx() || !ctx().classList.contains('warn') || !ctx().querySelector('[onclick*="plUseExpTypes"]')) bad('B27', 'drift', 'a palette missing a condition of the setup is not flagged');
      // a reverse transfection with no plasmid named says what it is waiting for, and with one it has a condition
      const keep = [e.type, e.setup.donors, e.setup.acceptors, e.plasmids]; e.type = 'RTX'; e.setup.donors = ''; e.setup.acceptors = ''; e.plasmids = ''; plRender();
      if (!pls() || !/No plasmids/.test(pls().textContent)) bad('B27', 'no plasmids', 'a plasmid experiment with no plasmid named does not say so');
      e.plasmids = 'pINV-1'; if (!expPlateTypes(e).some(t => t.name === 'pINV-1')) bad('B27', 'rtx', 'a reverse-transfection plasmid is not a condition of the plate');
      // a type with no plasmids shows none of it
      e.type = 'WB'; plRender();
      if (ctx() || pls() || [...document.querySelectorAll('#pl-side .pl-tabs button')].some(b => b.textContent === 'Plasmids')) bad('B27', 'other type', 'a Western blot plate shows a plasmid tab or panel');
      e.setup.doseSeries = false; plRender();
      if ([...document.querySelectorAll('#pl-side .pl-tabs button')].some(b => /Compounds|Dilution/.test(b.textContent))) bad('B27', 'no doses', 'an experiment that doses nothing still has Compounds and Dilution tabs');
      delete e.setup.doseSeries;
      [e.type, e.setup.donors, e.setup.acceptors, e.plasmids] = keep; closePlateEditor();
    });

    // B36 — an experiment can have more than one plate, plasmids are added where the plate is painted,
    // and the steps of the editor never move by themselves.
    if (run('B36')) await guard('B36', 'plates and steps', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_SPARK_SCREEN96', tpl = LB.data.presets[key];
      if (!tpl) { bad('B36', 'setup', 'the SPARK screen preset is not in the notebook'); return; }
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup)));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV plates', code: 'INV_B36', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); openExp(e.id); tick('B36');
      const tabs = () => [...document.querySelectorAll('#pl-side .pl-tabs button')].map(b => b.textContent);
      const on = () => (document.querySelector('#pl-side .pl-tabs button.on') || {}).textContent;
      const chips = () => [...document.querySelectorAll('#pl-plates .pl-pchip')].map(b => b.textContent);
      // --- more than one plate
      if (![...document.querySelectorAll('.bench-top .lean-tog')].some(b => /Add plate/.test(b.textContent))) bad('B36', 'add button', 'an experiment with a plate has no "+ Add plate" on its steps');
      const t0 = (plateTidCounts(e) || {}), n0 = Object.values(t0).reduce((a, b) => a + b, 0);
      addMorePlate(e.id); await sleep(80);
      if (!e.morePlates || e.morePlates.length !== 1 || expPlateList(e).length !== 2) { bad('B36', 'added', 'Add plate did not make a second plate'); return; }
      if (PL.key !== 'exp:' + e.id + ':2') bad('B36', 'opens', 'the new plate did not open for editing (key ' + PL.key + ')');
      if (chips().length !== 4) bad('B36', 'chips', 'the editor does not show the two plates and the two ways to add (plate, cell line): ' + chips().join(' | '));
      if (Object.keys(e.morePlates[0].wells).length) bad('B36', 'blank', 'the new plate is not empty');
      if (JSON.stringify(e.morePlates[0].types.map(t => t.id)) !== JSON.stringify(e.plate.types.map(t => t.id))) bad('B36', 'conditions', 'the new plate does not carry the first one\'s conditions');
      if (on() !== 'Plate') bad('B36', 'first step', 'a new plate did not start on the Plate step: ' + on());
      // wells painted on plate 2 count for the experiment (the mix table is made for all of them)
      const tid = e.morePlates[0].types.find(t => !/^(mock|untr|blank)$/.test(t.id)).id;
      PL.sel = { A1: 1, A2: 1, A3: 1 }; plSetMode('contents'); plSetType(tid); await sleep(40);
      const n1 = Object.values(plateTidCounts(e) || {}).reduce((a, b) => a + b, 0);
      if (n1 !== n0 + 3) bad('B36', 'counted', 'three wells painted on plate 2 changed the experiment\'s count from ' + n0 + ' to ' + n1);
      // switching plate keeps the step and drops the selection
      plSwitchPlate('exp:' + e.id); await sleep(30);
      if (on() !== 'Plasmids') bad('B36', 'switch', 'switching plate moved the editor off its step to ' + on());   // 'contents' is Plasmids on a plasmid plate (B42)
      if (plSelIds().length) bad('B36', 'switch sel', 'the selection followed the editor to another plate');
      closePlateEditor(); await sleep(60);
      const cards = [...document.querySelectorAll('.blk-plate[data-plate]')].map(c => c.getAttribute('data-plate')).filter((k, i, a) => k.indexOf('exp:' + e.id) === 0 && a.indexOf(k) === i);
      if (cards.length !== 2) bad('B36', 'cards', 'the steps show ' + cards.length + ' plate card(s): ' + cards.join(', ') + ' (tab ' + EXP_TAB + ')');
      if (expPlateList(e).map(x => plateLabel(x.key, x.p)).join('|') === '') bad('B36', 'labels', 'plates have no label');
      // --- the steps are sequential, and nothing moves them
      openPlateEditor('exp:' + e.id); await sleep(60);
      plSetMode('plate'); await sleep(20);
      const order = tabs(), seen = [on()];
      for (let i = 0; i < order.length - 1; i++) { plStep(1); await sleep(15); seen.push(on()); }
      if (seen.join('>') !== order.join('>')) bad('B36', 'sequence', 'Next walked ' + seen.join('>') + ', the tabs are ' + order.join('>'));
      if (!document.querySelector('#pl-side .pl-nav')) bad('B36', 'nav', 'no Back / Next on the last step');
      plStep(-1); plStep(-1); await sleep(15);
      if (on() !== order[order.length - 3]) bad('B36', 'back', 'Back twice from the last step is ' + on());
      const stay = on(); e.setup.doseSeries = true; plRender();
      for (const sel of [{ A1: 1 }, { A1: 1, A2: 1, A3: 1, B1: 1, B2: 1, B3: 1 }, {}]) { PL.sel = sel; plRender(); if (on() !== stay) bad('B36', 'selection', 'selecting ' + Object.keys(sel).length + ' wells moved the step from ' + stay + ' to ' + on()); }
      plSetMode('dil'); PL.sel = { C1: 1, C2: 1, C3: 1, C4: 1 }; plRender(); plApplySeries(); await sleep(30);
      if (on() !== 'Compounds') bad('B36', 'applied', 'applying a series moved the step to ' + on());
      plSetMode('contents'); plUseExpTypes(); await sleep(60);
      if (on() !== 'Plasmids') bad('B36', 'conditions', 'Use this experiment\'s conditions moved the step to ' + on());
      // the panel keeps its scroll on the same step
      const side = document.getElementById('pl-side'); side.style.maxHeight = '120px'; side.style.overflowY = 'auto'; plRender(); side.scrollTop = 60; const st = side.scrollTop;
      PL.sel = { D1: 1 }; plRender();
      if (st > 0 && side.scrollTop !== st) bad('B36', 'scroll', 'a redraw on the same step sent the panel from ' + st + ' to ' + side.scrollTop);
      side.style.maxHeight = ''; side.style.overflowY = '';
      // --- plasmids are added in the editor, once, for every plate
      PL.sel = {}; plSetMode('plasmids'); await sleep(20);
      const nameIn = document.getElementById('pl-pls-new');
      if (!nameIn || !document.getElementById('pl-pls-role')) { bad('B36', 'plasmid form', 'the Plasmids step has no way to add a plasmid'); closePlateEditor(); return; }
      const accBefore = e.setup.acceptors;
      nameIn.value = 'pINV-ACC'; document.getElementById('pl-pls-role').value = 'acceptor'; plAddPlasmid(); await sleep(60);
      if (!String(e.setup.acceptors).includes('pINV-ACC')) bad('B36', 'added', 'the new acceptor is not in the setup: ' + e.setup.acceptors);
      if (!expConstructs(e).some(c => c.name === 'pINV-ACC' && c.role === 'acceptor')) bad('B36', 'construct', 'the new plasmid is not one of the experiment\'s constructs');
      const nbBlock = (e.blocks || []).find(b => b.calc && b.calc.kind === 'nbtx');
      if (nbBlock && !String(nbBlock.calc.inputs.acceptorNames).includes('pINV-ACC')) bad('B36', 'mix table', 'the mix table does not know the new acceptor');
      for (const [i, x] of expPlateList(e).entries()) if (!(x.p.types || []).some(t => /pINV-ACC/.test(t.name))) bad('B36', 'palette ' + (i + 1), 'plate ' + (i + 1) + ' has no condition with the new plasmid in its palette');
      if (![...document.querySelectorAll('#pl-side .pl-pn')].some(i => i.value === 'pINV-ACC')) bad('B36', 'listed', 'the Plasmids step does not list the plasmid just added');
      if (on() !== 'Plasmids') bad('B36', 'stay', 'adding a plasmid moved the step to ' + on());
      // a plasmid already there is refused rather than doubled
      nameIn.value = 'pinv-acc'; const nNames = expConstructs(e).length; plAddPlasmid();
      if (expConstructs(e).length !== nNames) bad('B36', 'duplicate', 'the same plasmid was added twice');
      // and taken out again
      const idx = expConstructs(e).findIndex(c => c.name === 'pINV-ACC'); plRemovePlasmid(idx); await sleep(60);
      if (expConstructs(e).some(c => c.name === 'pINV-ACC')) bad('B36', 'removed', 'removing the plasmid left it in the experiment');
      if (e.setup.acceptors !== accBefore) bad('B36', 'restored', 'the setup is not what it was before the plasmid came and went: ' + e.setup.acceptors);
      // the second plate can go; the first becomes plate 1 again
      removePlateFrom('exp:' + e.id + ':2', true); await sleep(60);
      if (e.morePlates || expPlateList(e).length !== 1) bad('B36', 'removing', 'removing the second plate left ' + expPlateList(e).length);
      if (PL.key !== 'exp:' + e.id) bad('B36', 'after remove', 'the editor is on ' + PL.key + ' after the second plate went');
      closePlateEditor();
    });

    // B37 — the plate editor gives its room to the steps: a smaller plate, a larger panel, and a dialog that does not move.
    if (run('B37')) await guard('B37', 'tabs get the room', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_SPARK_SCREEN96', tpl = LB.data.presets[key];
      if (!tpl) { bad('B37', 'setup', 'the SPARK screen preset is not in the notebook'); return; }
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup)));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV room', code: 'INV_B37', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); openExp(e.id); tick('B37');
      openPlateEditor('exp:' + e.id); await sleep(80);
      const tabs = () => [...document.querySelectorAll('#pl-side .pl-tabs button')].map(b => b.textContent);
      const on = () => (document.querySelector('#pl-side .pl-tabs button.on') || {}).textContent;
      if (tabs().join(',') !== 'Plate,Plasmids,Compounds') bad('B37', 'steps', 'the steps are ' + tabs().join(',') + ', not Plate,Plasmids,Compounds');
      plSetMode('data'); if (on() !== 'Plate') bad('B37', 'alias data', "plSetMode('data') is " + on());
      if (!document.querySelector('#pl-side [onclick*="plPasteValues"]') || !document.querySelector('#pl-side [onclick*="exportPlateCSV"]') || !document.querySelector('#pl-side [onclick*="exportPlatePNG"]') || !document.querySelector('#pl-side select[onchange*="plSetFormat"]')) bad('B37', 'plate step', 'the Plate step does not hold both the plate settings and the reader values / CSV / PNG');
      plSetMode('dil'); if (on() !== 'Compounds') bad('B37', 'alias dil', "plSetMode('dil') is " + on());
      plSetMode('cpd'); if (on() !== 'Compounds') bad('B37', 'alias cpd', "plSetMode('cpd') is " + on());
      plSetMode('label'); if (on() !== 'Plasmids') bad('B37', 'alias label', "plSetMode('label') is " + on());
      const rect = q => { const r = document.querySelector(q).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
      const left = rect('.pl-left'), side = rect('#pl-side');
      if (side[2] < left[2] * 1.15) bad('B37', 'proportion', 'the steps panel is ' + side[2] + ' px beside a ' + left[2] + ' px plate column');
      // the dialog and the plate stand still across every step, with and without a selection
      const first = {}; let moved = null;
      for (const st of ['plate', 'plasmids', 'contents', 'dose']) for (const sel of [{}, { C1: 1, C2: 1, D1: 1, D2: 1 }]) {
        PL.sel = sel; plSetMode(st); await sleep(25);
        const sig = [rect('.modal.plate-modal'), rect('#pl-grid'), rect('#pl-side')].flat();
        if (first.sig === undefined) first.sig = sig; else if (sig.some((v, i) => Math.abs(v - first.sig[i]) > 2) && !moved) moved = st + (Object.keys(sel).length ? ' with a selection' : '') + ': ' + sig.join(',') + ' vs ' + first.sig.join(',');
      }
      if (moved) bad('B37', 'still', 'the dialog or the plate moved between steps — ' + moved);
      // every compound name is visible: the list is not a short box with its own scrollbar
      PL.sel = {}; plSetMode('dose'); await sleep(30);
      const nm = document.querySelector('#pl-side .pl-names');
      if (nm && nm.scrollHeight > nm.clientHeight + 1) bad('B37', 'names', 'the compound names scroll inside a ' + nm.clientHeight + ' px box (' + nm.scrollHeight + ' px of names)');
      closePlateEditor();
    });

    // B38 — the plate cards of an experiment are one size, and they fill the card instead of leaving it empty.
    if (run('B38')) await guard('B38', 'plate cards', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_SPARK_SCREEN96', tpl = LB.data.presets[key];
      if (!tpl) { bad('B38', 'setup', 'the SPARK screen preset is not in the notebook'); return; }
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup)));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV cards', code: 'INV_B38', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); tick('B38');
      // plate 2: the same conditions, painted without a single concentration
      addMorePlate(e.id, false); closePlateEditor();
      const L = expPlateList(e), p1 = L[0].p, p2 = L[1].p;
      p2.wells = JSON.parse(JSON.stringify(p1.wells)); Object.keys(p2.wells).forEach(k => { delete p2.wells[k].conc; delete p2.wells[k].sid; });
      p2.colLabels = {}; save(); openExp(e.id); await sleep(150);
      const seen = new Set(), cards = [...document.querySelectorAll('.blk-plate[data-plate]')].filter(c => { const k = c.getAttribute('data-plate'); if (k.indexOf('exp:' + e.id) !== 0 || seen.has(k) || !c.querySelector('.pp-grid')) return false; seen.add(k); return true; });
      if (cards.length !== 2) { bad('B38', 'cards', 'expected two plate cards, found ' + cards.length); return; }
      const wells = cards.map(c => Math.round(c.querySelector('.pp-w').getBoundingClientRect().width));
      if (Math.abs(wells[0] - wells[1]) > 1) bad('B38', 'same size', 'two plates of one experiment are drawn at ' + wells.join(' px and ') + ' px a well');
      cards.forEach((c, i) => {
        const g = c.querySelector('.pp-grid').getBoundingClientRect(), box = c.getBoundingClientRect(), want = Math.min(box.width, 12 * PLATE_CARD_WPX_MAX['96'] + 12);
        if (g.width < want * 0.85) bad('B38', 'fills ' + (i + 1), 'plate ' + (i + 1) + ' is ' + Math.round(g.width) + ' px wide in a ' + Math.round(box.width) + ' px card (it should reach about ' + Math.round(want) + ')');
        const hd = c.querySelector('.cc-hd'), chip = hd.querySelector('.cc-src').getBoundingClientRect(), title = hd.querySelector('.cc-tag').getBoundingClientRect();
        if (chip.left - title.right > 24) bad('B38', 'header ' + (i + 1), 'the "96-well" chip is ' + Math.round(chip.left - title.right) + ' px from the plate title');
      });
    });

    // B39 — the steps follow the layout: the wells an addition goes into come from the map, never over a typed number or a ticked step.
    if (run('B39')) await guard('B39', 'layout feeds the steps', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_BIO_RTX96', tpl = LB.data.presets[key];
      if (!tpl) { bad('B39', 'setup', 'the biosensor preset is not in the notebook'); return; }
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup)));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV feeds', code: 'INV_B39', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); openExp(e.id); tick('B39');
      const spikes = (e.blocks || []).filter(b => b.calc && b.calc.kind === 'spike'), rtx = (e.blocks || []).find(b => b.calc && b.calc.kind === 'rtxmix');
      const all = spikes.find(b => !b.calc.inputs.series), dosed = spikes.find(b => b.calc.inputs.series);
      if (!all || !dosed || !rtx) { bad('B39', 'blocks', 'the biosensor run has no transfection mix, spike over every well and spike over the dosed wells'); return; }
      all.calc.inputs.nWells = 192; all.calcSeed.nWells = 192;   // what a preset's default says, which is not the plate
      rtx.calc.inputs.nWells = 200; rtx.calcSeed.nWells = 200;
      openPlateEditor('exp:' + e.id); await sleep(60);
      const tag = n => 'devs=' + expDeviations(e).filter(d => /^(nWells|nPlus|nMinus)$/.test(d.key)).map(d => d.key + ':' + d.from + '→' + d.to).join(',') + ' ' + n;
      if (!/says 192 · map says \d+/.test((document.getElementById('pl-feeds') || {}).textContent || '')) bad('B39', 'stale offer', 'a step that still says 192 wells is not offered the map\'s count: ' + ((document.getElementById('pl-feeds') || {}).textContent || '').slice(0, 160));
      PL.sel = { A1: 1 }; plEraseSel(); await sleep(30);   // any painting makes the map the plan
      const used = () => plateDosedWells(e, true), dosedN = () => plateDosedWells(e, false);
      if (+all.calc.inputs.nWells !== used()) bad('B39', 'all wells', 'the spike over every well says ' + all.calc.inputs.nWells + ' and the map has ' + used());
      const transfected = () => plateConditionCounts(e).transfected;
      if (+rtx.calc.inputs.nWells !== transfected()) bad('B39', 'transfection mix', 'the master mix says ' + rtx.calc.inputs.nWells + ' wells and the map has ' + transfected() + ' transfected');
      if (+dosed.calc.inputs.nWells !== dosedN()) bad('B39', 'dosed wells', 'the compound addition says ' + dosed.calc.inputs.nWells + ' and the map has ' + dosedN() + ' dosed wells');
      if (expDeviations(e).some(d => /^(nWells|nPlus|nMinus)$/.test(d.key))) bad('B39', 'not a deviation', 'following the map is reported as a deviation from the plan: ' + tag(''));
      const feeds = document.getElementById('pl-feeds');
      if (!feeds || !/follows the map/.test(feeds.textContent) || !/ wells? on 1 plate/.test(feeds.textContent)) bad('B39', 'feeds panel', 'the editor does not say what the layout feeds: ' + (feeds && feeds.textContent.slice(0, 80)));
      // a second plate counts too
      addMorePlate(e.id, true); await sleep(40);
      const p2 = expPlateList(e)[1].p, w0 = used();
      p2.wells = { A1: { typeId: expPlateList(e)[0].p.types[0].id, conc: '1 µM' }, A2: { typeId: expPlateList(e)[0].p.types[0].id, conc: '1 µM' } }; platePersist('exp:' + e.id + ':2');
      if (+all.calc.inputs.nWells !== w0 + 2 || used() !== w0 + 2) bad('B39', 'second plate', 'two wells on plate 2 gave ' + all.calc.inputs.nWells + ', expected ' + (w0 + 2));
      // typed over: stays
      all.calc.inputs.nWells = 50; all.calc.own = Object.assign({}, all.calc.own, { nWells: 1 });
      PL.sel = { B1: 1 }; plSwitchPlate('exp:' + e.id); PL.sel = { H1: 1, H2: 1 }; plEraseSel(); await sleep(30);
      if (+all.calc.inputs.nWells !== 50) bad('B39', 'typed', 'a number typed over the map was rewritten to ' + all.calc.inputs.nWells);
      // a ticked step: what was pipetted is what it says
      dosed.done = true; const keep = dosed.calc.inputs.nWells; PL.sel = { H3: 1, H4: 1 }; plEraseSel(); await sleep(30);
      if (+dosed.calc.inputs.nWells !== +keep) bad('B39', 'done', 'a ticked step had its number rewritten: ' + keep + ' → ' + dosed.calc.inputs.nWells);
      dosed.done = false;
      // and the way back
      closePlateEditor(); openExp(e.id); await sleep(60);
      calcRelinkPlate(all.id, 'nWells');
      if (+all.calc.inputs.nWells !== used() || (all.calc.own && all.calc.own.nWells)) bad('B39', 'relink', 'use the map left ' + all.calc.inputs.nWells + ' (map ' + used() + ', own ' + JSON.stringify(all.calc.own) + ')');
    });

    // B40 — the concentrations are the colours: no shading to apply, headers from the series.
    if (run('B40')) await guard('B40', 'series colours', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_SPARK_SCREEN96', tpl = LB.data.presets[key];
      if (!tpl) { bad('B40', 'setup', 'the SPARK screen preset is not in the notebook'); return; }
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup)));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV colours', code: 'INV_B40', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); openExp(e.id); tick('B40');
      addMorePlate(e.id, true); await sleep(50);
      const p = expPlateList(e)[1].p, k2 = 'exp:' + e.id + ':2';
      const tid = p.types[0].id;
      const lum = c => { const n = parseInt(String(c).replace('#', ''), 16); return 0.3 * ((n >> 16) & 255) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255); };
      const ids = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6'];
      ids.forEach(id => { p.wells[id] = { typeId: tid }; });
      PL.sel = {}; ids.forEach(id => PL.sel[id] = 1); PL.doseTop = '1000'; PL.doseFold = '10'; PL.doseUnit = 'nM'; PL.dir = 'left'; plSetMode('dose'); await sleep(30);
      plApplySeries(); await sleep(50);
      const v = plateView(p), colors = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'].map(id => plateWellColor(v, p.wells[id]));
      if (!(lum(colors[0]) < lum(colors[1]) && lum(colors[1]) < lum(colors[2]) && lum(colors[4]) < lum(colors[5]))) bad('B40', 'shading', 'a 6-point series is not drawn dark to light: ' + colors.join(' '));
      if (plateWellColor(v, p.wells.B1) !== plateWellColor(v, p.wells.C1)) bad('B40', 'replicates', 'two replicates of one point are different colours');
      if (plateWellColor(v, p.wells.B1) !== (p.types.find(t => t.id === tid) || {}).color) bad('B40', 'top', 'the top of the series is not the condition\'s own colour');
      const hdr = plateColLabelsOf(p);
      if (Object.keys(hdr).length !== 6 || !/1 µM/.test(hdr[0]) || !/10 pM|0\.01 nM/.test(hdr[5])) bad('B40', 'headers', 'the six columns are not headed by their concentrations: ' + JSON.stringify(hdr));
      // the editor's own grid and the card
      plSwitchPlate(k2); plSetMode('contents'); await sleep(40);
      const gridBg = id => getComputedStyle(document.querySelector('#pl-grid .pl-w[data-w="' + id + '"]')).backgroundColor;
      if (gridBg('B1') === gridBg('B6')) bad('B40', 'editor grid', 'the editor draws the first and last point of the series the same colour: ' + gridBg('B1'));
      if (!document.querySelector('#pl-grid .pl-cl') || !/1/.test(document.querySelector('#pl-grid .pl-cl').textContent)) bad('B40', 'editor headers', 'the editor shows no column header over the series');
      // nothing to apply by hand, and the fields live with what they are about
      PL.sel = { B1: 1 }; plRender();
      const side = document.getElementById('pl-side'), html = () => side.innerHTML;
      if (/plApplyShade|Shading|plDoseToCols|Also as column headers/.test(html())) bad('B40', 'manual tools', 'a shading or write-the-headers control is still offered on Contents');
      if (!side.querySelector('[data-pf="label"]') || side.querySelector('[data-pf="conc"]') || side.querySelector('[data-pf="compound"]')) bad('B40', 'contents', 'Contents should hold the text in the wells and not the compound and concentration');
      plSetMode('dose'); PL.sel = { B1: 1 }; plRender();
      if (/plApplyShade|plDoseToCols|Also as column headers/.test(html())) bad('B40', 'manual tools (compounds)', 'a shading or write-the-headers control is on Compounds');
      if (!side.querySelector('[data-pf="conc"]') || !side.querySelector('[data-pf="compound"]')) bad('B40', 'compounds', 'the Compounds step has no compound / concentration for the wells');
      closePlateEditor(); await sleep(60); openExp(e.id); await sleep(80);
      const card = [...document.querySelectorAll('.blk-plate[data-plate="' + k2 + '"]')].find(c => c.querySelector('.pp-grid'));
      if (!card) bad('B40', 'card', 'plate 2 has no card on the page');
      else {
        const wells = [...card.querySelectorAll('.pp-w')].map(x => getComputedStyle(x).backgroundColor), uniq = new Set(wells.filter(Boolean));
        if (uniq.size < 6) bad('B40', 'card colours', 'the card shows ' + uniq.size + ' colours for a 6-point series');
        if (!card.querySelector('.pp-cl')) bad('B40', 'card headers', 'the card has no column headers over the series');
      }
      // a typed header wins; one concentration needs no header; a well with no concentration keeps its own shade
      p.colLabels = { 0: 'Mock' }; if (plateColLabelsOf(p)[0] !== 'Mock') bad('B40', 'typed', 'a typed header did not win over the concentration'); delete p.colLabels;
      const flat = { format: '96', types: p.types, wells: { A1: { typeId: tid, conc: '10 µM' }, B1: { typeId: tid, conc: '10 µM' }, A2: { typeId: tid, conc: '10 µM' }, B2: { typeId: tid, conc: '10 µM' } } };
      if (Object.keys(plateColLabelsOf(flat)).length) bad('B40', 'one concentration', 'a plate of one concentration is given column headers');
      const echo = { format: '96', types: p.types, wells: { A1: { typeId: tid, shade: 0.6 } } };
      if (plateWellColor(plateView(echo), echo.wells.A1) === p.types.find(t => t.id === tid).color) bad('B40', 'explicit shade', 'a well with no concentration lost the shade it was given');
    });

    // B41 — duplicate the layout to the next plate.
    if (run('B41')) await guard('B41', 'duplicate layout', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_SPARK_SCREEN96', tpl = LB.data.presets[key];
      if (!tpl) { bad('B41', 'setup', 'the SPARK screen preset is not in the notebook'); return; }
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup)));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV dup', code: 'INV_B41', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); openExp(e.id); tick('B41');
      const p1 = e.plate;
      openPlateEditor('exp:' + e.id); await sleep(60);
      PL.sel = {}; Object.keys(p1.wells).forEach(id => { if (p1.wells[id].conc) PL.sel[id] = 1; }); PL.reps = 2; plSetMode('dose'); plRender(); plMakeCompounds(); await sleep(40); PL.sel = {};
      const n1 = Object.keys(p1.wells).length, concs1 = Object.values(p1.wells).filter(w => w.conc).length;
      p1.values = { data: { A1: 1, A2: 2 }, min: 1, max: 2 };
      const cpdGroups = Object.keys(p1.groups || {}).filter(g => p1.groups[g].cpd);
      if (!cpdGroups.length) { bad('B41', 'compounds', 'the SPARK plate has no compound blocks to carry'); return; }
      cpdGroups.forEach(g => { p1.groups[g].named = true; p1.groups[g].label = 'MyCpd ' + g; });
      const snap1 = JSON.stringify(p1);
      plSetMode('plate'); await sleep(60);
      if (!/Duplicate layout to a new plate/.test(document.getElementById('pl-side').textContent)) bad('B41', 'button', 'the Plate step has no "Duplicate layout to a new plate"');
      const t0 = Object.values(plateTidCounts(e) || {}).reduce((a, b) => a + b, 0);
      plDuplicateToNext(); await sleep(80);
      if (!e.morePlates || e.morePlates.length !== 1) { bad('B41', 'new plate', 'duplicating from the last plate did not make a new one'); return; }
      const p2 = e.morePlates[0];
      if (PL.key !== 'exp:' + e.id + ':2') bad('B41', 'opens', 'the editor did not move to the copy (key ' + PL.key + ')');
      if (JSON.stringify(p1) !== snap1) bad('B41', 'source', 'the source plate changed when it was copied');
      if (Object.keys(p2.wells).length !== n1 || Object.values(p2.wells).filter(w => w.conc).length !== concs1) bad('B41', 'wells', 'the copy has ' + Object.keys(p2.wells).length + ' wells / ' + Object.values(p2.wells).filter(w => w.conc).length + ' concentrations, the source ' + n1 + ' / ' + concs1);
      if (JSON.stringify(p2.types.map(t => t.id)) !== JSON.stringify(p1.types.map(t => t.id))) bad('B41', 'conditions', 'the copy has other conditions');
      if (p2.values) bad('B41', 'values', 'reader values were copied to the other plate');
      if (Object.values(p2.groups || {}).some(g => g.cpd && /MyCpd/.test(g.label || ''))) bad('B41', 'names', 'compound names were carried to the other plate');
      if (!/Compound \d/.test(Object.values(p2.groups || {}).filter(g => g.cpd).map(g => g.label).join(' '))) bad('B41', 'placeholders', 'the copied blocks are not "Compound n" placeholders');
      if (p2.title !== 'Plate 2') bad('B41', 'title', 'the copy is titled ' + JSON.stringify(p2.title));
      const k = Object.keys(p2.wells)[0]; p2.wells[k].conc = 'CHANGED'; if (p1.wells[k].conc === 'CHANGED') bad('B41', 'shared', 'the two plates share their wells');
      p2.wells[k].conc = p1.wells[k].conc;
      const t1 = Object.values(plateTidCounts(e) || {}).reduce((a, b) => a + b, 0);
      if (t1 !== t0 * 2) bad('B41', 'counted', 'the experiment counts ' + t1 + ' wells after the copy, expected ' + t0 * 2);
      // a next plate with wells asks first
      plSwitchPlate('exp:' + e.id); p1.wells.A1 = Object.assign({}, p1.wells.A1, { note: 'ONLY-ON-1' }); p2.wells = { H12: { typeId: p2.types[0].id } };
      const orig = window.lbConfirm; let asked = 0, say = false;
      try {
        window.lbConfirm = () => { asked++; return Promise.resolve(say); };
        if (!/Copy layout to Plate 2/.test(document.getElementById('pl-side').textContent)) { plRender(); }
        plDuplicateToNext(); await sleep(60);
        if (asked !== 1) bad('B41', 'asks', 'a next plate with wells was overwritten without asking (' + asked + ' questions)');
        if (Object.keys(p2.wells).join() !== 'H12') bad('B41', 'refused', 'refusing the question still changed the next plate');
        say = true; plDuplicateToNext(); await sleep(80);
        if (Object.keys(p2.wells).length !== n1 || !p2.wells.A1 || p2.wells.H12 && !p1.wells.H12) bad('B41', 'replaced', 'agreeing did not replace the next plate\'s layout');
        if (e.morePlates.length !== 1) bad('B41', 'no third', 'copying onto an existing next plate made another plate');
        lbUndo(); await sleep(60);
        const back = LB.data.experiments[e.id]; if (!back.morePlates || Object.keys(back.morePlates[0].wells).join() !== 'H12') bad('B41', 'undo', 'undo did not put the next plate back');   // undo restores the record, so read it again
      } finally { window.lbConfirm = orig; }
      closePlateEditor();
    });

    // B42 — a step the setup says no to is not in the plan; a plasmid plate has no Contents tab.
    if (run('B42')) await guard('B42', 'setup gates, no Contents', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_BIO_RTX96', tpl = LB.data.presets[key];
      if (!tpl) { bad('B42', 'setup', 'the biosensor preset is not in the notebook'); return; }
      const mk = (code, over) => {
        const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})), over);
        const before = new Set(Object.keys(LB.data.experiments));
        buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV gate', code, setup: su, plate: true });
        const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); return e; };
      const mg = e => e.blocks.find(b => /^MG132 pre-treatment/.test(b.title)), titles = e => e.blocks.map(b => b.title).join(' > ');
      const wellVol = e => e.blocks.find(b => /^Test compounds/.test(b.title)).calc.inputs.wellVolUL;
      const edit = (e, v) => { const prev = e.setup, next = JSON.parse(JSON.stringify(prev)); next.mg132 = v; e.blocks = applySetupToBlocks(e.type, next, e.blocks, prev, e.presetKey); e.setup = next; };
      const yes = mk('INV_B42A', { mg132: true }), no = mk('INV_B42B', { mg132: false }); tick('B42');
      if (!mg(yes)) bad('B42', 'yes', 'MG132 pre-treatment: yes has no MG132 step');
      if (mg(no)) bad('B42', 'created no', 'an experiment created with MG132 pre-treatment: no still has the step: ' + titles(no));
      if (wellVol(no) !== 100) bad('B42', 'volume', 'without the MG132 spike the compounds go onto ' + wellVol(no) + ' µL, not 100');
      edit(yes, false);
      if (mg(yes)) bad('B42', 'answer no', 'answering no in the setup left the MG132 step in the plan: ' + titles(yes));
      if (wellVol(yes) !== 100) bad('B42', 'volume after no', 'after answering no the compounds go onto ' + wellVol(yes) + ' µL, not 100');
      edit(yes, true);
      const order = titles(yes);
      if (!mg(yes) || !/Seed onto the transfection mix > MG132 pre-treatment > Test compounds/.test(order)) bad('B42', 'answer yes', 'answering yes did not put the step back where it was: ' + order);
      else if (!mg(yes).calc || mg(yes).calc.inputs.name !== 'MG132' || !mg(yes).tpl) bad('B42', 'back whole', 'the step that came back has no calculator or template');
      // a run made from an older preset (suspension and seed in one step, no "Seed onto the transfection mix") has no step to
      // come after: the step went to the end of the plan, after the read, when Jon answered yes again (NB20261014)
      const old = mk('INV_B42F', { mg132: true });
      old.blocks = old.blocks.filter(b => !/^Seed onto the transfection mix/.test(b.title)); edit(old, false); edit(old, true);
      if (!/MG132 pre-treatment > Test compounds > NanoBRET substrate/.test(titles(old))) bad('B42', 'old structure', 'MG132 came back out of order in a run without the seed step: ' + titles(old));
      mg(yes).done = true; edit(yes, false);
      if (!mg(yes)) bad('B42', 'ticked', 'a ticked MG132 step was taken out of the record');
      const typed = mk('INV_B42C', { mg132: true }); mg(typed).calc.inputs.finalUM = 25; edit(typed, false);
      if (!mg(typed)) bad('B42', 'typed', 'an MG132 step with its numbers typed over was taken out');
      const late = mk('INV_B42D', { mg132: true }); late.setup.mg132 = false; _gatesFromSetup();
      if (mg(late)) bad('B42', 'load pass', 'an experiment whose setup says no kept the step through the load pass');
      const fin = mk('INV_B42E', { mg132: true }); fin.setup.mg132 = false; fin.status = 'done'; _gatesFromSetup();
      if (!mg(fin)) bad('B42', 'finished', 'the load pass edited a finished experiment');
      // the editor: what it feeds does not list the step, and there is no Contents tab on a plasmid plate
      openExp(no.id); openPlateEditor('exp:' + no.id); await sleep(80);
      if (/MG132/.test(_plFeedsHtml())) bad('B42', 'feeds', 'the plate editor still says MG132 feeds from the map');
      const tabs = () => [...document.querySelectorAll('#pl-side .pl-tabs button')].map(b => b.textContent);
      if (tabs().includes('Contents')) bad('B42', 'tab', 'a plate of plasmids still has a Contents step: ' + tabs().join(','));
      plSetMode('contents'); PL.sel = { C1: 1, C2: 1 }; plRender(); await sleep(20);
      if (!/Plasmids/.test((document.querySelector('#pl-side .pl-tabs button.on') || {}).textContent || '')) bad('B42', 'alias', "plSetMode('contents') did not land on Plasmids");
      const fold = document.querySelector('#pl-side details.pl-det-name');
      if (!fold || !fold.querySelector('[data-pf="label"]') || !fold.querySelector('[data-pf="note"]') || !fold.querySelector('#pl-grp')) bad('B42', 'names', 'naming wells, a note and a block is not offered under the selection');
      if (fold && fold.open) bad('B42', 'closed', 'the naming fold is open before anyone asked for it');
      closePlateEditor();
    });

    // B43 — the plate cards of a run share the row.
    if (run('B43')) await guard('B43', 'plates side by side', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_BIO_RTX96', tpl = LB.data.presets[key];
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV cards', code: 'INV_B43', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); tick('B43');
      addMorePlate(e.id); closePlateEditor(); addMorePlate(e.id); closePlateEditor(); openExp(e.id); await sleep(120);
      const row = document.querySelector('.exp-plates'), cards = row ? [...row.querySelectorAll('.xp-track > .blk-plate')] : [];
      if (cards.length !== 3) { bad('B43', 'row', 'the three plates are not in one .xp-track row (' + cards.length + ')'); return; }
      const r = cards.map(c => c.getBoundingClientRect()), rowR = row.getBoundingClientRect();
      if (r.some(x => Math.abs(x.top - r[0].top) > 2)) bad('B43', 'one line', 'the plates wrapped onto more than one line (the next card grows to fill the free row)');
      if (r.some(x => Math.abs(x.width - r[0].width) > 1)) bad('B43', 'equal', 'plate cards of one run are not one size: ' + r.map(x => Math.round(x.width)).join(' / '));
      const w0 = cards[0].querySelector('.pp-w').getBoundingClientRect().width;
      if (w0 > 36) bad('B43', 'size', 'a well of the first plate is ' + Math.round(w0) + ' px; a plate is an overview, not a poster (36 at most)');
      if (r[0].width > 440) bad('B43', 'width', 'the first plate card is ' + Math.round(r[0].width) + ' px wide (440 at most)');
      if (rowR.width >= 600 && r[0].width < 230) bad('B43', 'narrow', 'the plate card is ' + Math.round(r[0].width) + ' px in a ' + Math.round(rowR.width) + ' px row; the Edit button leaves the card below 230');
      // one plate alone is not stretched across the page either (it was 56 px a well, a 680 px card, with the right of the page empty)
      const b1 = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV card one', code: 'INV_B43B', setup: su, plate: true });
      const e1 = Object.values(LB.data.experiments).find(x => !b1.has(x.id)); clean.push(e1); openExp(e1.id); await sleep(120);
      const one = document.querySelector('.exp-plates .xp-track > .blk-plate'), ow = one && one.querySelector('.pp-w');
      if (!one || !ow) bad('B43', 'one', 'a single plate has no card');
      else if (ow.getBoundingClientRect().width > 36 || one.getBoundingClientRect().width > 440) bad('B43', 'one plate', 'a single plate is a ' + Math.round(one.getBoundingClientRect().width) + ' px card with ' + Math.round(ow.getBoundingClientRect().width) + ' px wells; a plate is an overview, not a poster');
    });

    // B44 — no explanatory footnote in any shipped step.
    if (run('B44')) await guard('B44', 'no footnotes', async () => {
      const KEEP = /^(Typical dilutions|Variations)/, found = [];
      const scan = (where, html) => { const d = document.createElement('div'); d.innerHTML = String(html || '');
        d.querySelectorAll('.lb-fn').forEach(n => { if (!KEEP.test(n.textContent.trim())) found.push(where + ': ' + n.textContent.trim().slice(0, 60)); }); };
      Object.keys(LB.data.presets).forEach(k => ((LB.data.presets[k] || {}).blocks || []).forEach(b => scan('preset ' + k + ' / ' + b.title, b.html)));
      Object.keys(EXTRA_PRESET_SEED).forEach(k => (EXTRA_PRESET_SEED[k].blocks || []).forEach(b => scan('curated ' + k + ' / ' + b.title, b.html)));
      (STEP_LIBRARY || []).forEach(l => scan('library ' + l.id, l.html)); tick('B44');
      if (found.length) bad('B44', 'footnote', found.length + ' explanatory footnote(s) in shipped steps: ' + found.slice(0, 3).join(' | '));
    });


    // B45 — every number of a NanoBRET step follows the place it comes from.
    if (run('B45')) await guard('B45', 'numbers follow inputs', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const KEYS = ['NB', 'NB_SPARK_RTX96', 'NB_SPARK_SCREEN96', 'NB_BIO_RTX96', 'KD', 'RTX', 'WB'];
      const strip = h => String(h || '').replace(/<[^>]+>/g, ' ');
      for (const key of KEYS) {
        const tpl = LB.data.presets[key]; if (!tpl) { bad('B45', key, 'preset missing'); continue; }
        const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
        if (key === 'RTX') Object.assign(su, { dnaNg: 1234, fugeneRatio: 2, nWells: 24 });   // not the preset's own numbers
        const before = new Set(Object.keys(LB.data.experiments));
        buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV nums', code: 'INV_B45_' + key, setup: su, plate: true });
        const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e);
        if (!e.plate) { if (key !== 'NB') bad('B45', key, 'no plate was made'); }
        const check = (when) => {
          tick('B45');
          const run = blocksInRunOrder(e);
          run.forEach((b, i) => {
            const k = b.calc && b.calc.kind, I = b.calc && b.calc.inputs;
            // 1. the wells are the plate's
            if (e.plate && PLATE_FED[k] && !b.done) {
              const n = plateWellsFor(e, b);
              if (n != null && +I.nWells !== n) bad('B45', key + ' ' + when, '"' + b.title + '" is made for ' + I.nWells + ' wells; the plate has ' + n);
            }
            // 2. no number the step cannot answer
            const un = _unansweredTokens((b.tpl && b.tpl.html) || b.html, b, e);
            if (un.length) bad('B45', key + ' ' + when, '"' + b.title + '" quotes ' + un.join(', ') + ' and nothing answers it');
            if (b.pub && b.tpl && b.tpl.pub) { const up = _unansweredTokens(b.tpl.pub, b, e); if (up.length) bad('B45', key + ' ' + when, 'the Methods sentence of "' + b.title + '" quotes ' + up.join(', ') + ' and nothing answers it'); }
            // 3. the volume a step starts from is what the steps above left
            if (CHAINED_INPUTS[k] && CHAINED_INPUTS[k].includes('wellVolUL') && I && !(b.calc.own && b.calc.own.wellVolUL) && (k !== 'reagent' || +I.perWellUL > 0)) {
              let v = 0; for (let j = 0; j < i; j++) { const x = run[j], kk = x.calc && x.calc.kind; if (!kk) { v += _blkAdds(x, v); continue; } v = _chainStart(x, v); if (!VOL_TERMINAL[kk]) v += _blkAdds(x, v); }
              if (v > 0 && Math.abs(+I.wellVolUL - _wellVolRound(v)) > 0.051) bad('B45', key + ' ' + when, '"' + b.title + '" starts from ' + I.wellVolUL + ' µL; the steps above leave ' + _wellVolRound(v));
            }
          });
          // 4. the seeding step says what the well holds after it
          const seed = e.blocks.find(b => /^Seed (onto|into)/.test(b.title));
          if (seed) {
            const txt = fillCalcText(seed.html, seed, e), cv = _chainVols(e, blocksInRunOrder(e), blocksInRunOrder(e).indexOf(seed));
            if (!cv || !(cv.after > 0)) bad('B45', key + ' ' + when, 'the seeding step has no well volume after it');
            else if (txt.indexOf(nfmt(_wellVolRound(cv.after)) + ' µL per well') < 0) bad('B45', key + ' ' + when, 'the seeding step does not say the well holds ' + nfmt(_wellVolRound(cv.after)) + ' µL: ' + strip(txt).slice(0, 160));
          }
          // 5. a reagent made per well is for the wells that get it
          const rg = e.blocks.find(b => b.calc && b.calc.kind === 'reagent');
          if (rg && !(+rg.calc.inputs.perWellUL > 0)) bad('B45', key + ' ' + when, 'the substrate is a typed total (' + rg.calc.inputs.totalVol + ' µL), not a volume per well');
          else if (rg) {
            const want = (+rg.calc.inputs.perWellUL) * (+rg.calc.inputs.nWells) * (+rg.calc.inputs.excess || 1), got = _reagentTotal(rg.calc.inputs).tot;
            if (Math.abs(want - got) > 0.01) bad('B45', key + ' ' + when, 'the substrate total ' + got + ' is not wells × per well × overage ' + want);
          }
        };
        check('as made');
        if (key === 'KD') {
          // the medium is replaced twice: what the compounds go into is what the Endurazine medium left, not what was there before it
          const cmp = e.blocks.find(b => b.calc && b.calc.kind === 'spike');
          if (cmp.calc.inputs.wellVolUL !== 90) bad('B45', 'KD replace', 'the compounds go onto ' + cmp.calc.inputs.wellVolUL + ' µL; the Endurazine medium leaves 90');
          const tx = e.blocks.find(b => b.calc && b.calc.kind === 'mixparts'); tx.calc.inputs.replace = false; syncChainedInputs(e);
          if (e.blocks.find(b => b.calc && b.calc.kind === 'spike').calc.inputs.wellVolUL !== 90) bad('B45', 'KD replace', 'a step that replaces the medium adds to what was there instead of setting it');
          tx.calc.inputs.replace = true; syncChainedInputs(e);
        }
        if (key === 'WB') {
          const sp = e.blocks.find(b => b.calc && b.calc.kind === 'spike'), seed = e.blocks.find(b => b.calc && b.calc.kind === 'seed');
          const mp = e.blocks.filter(b => b.calc && (b.calc.kind === 'mixparts' || b.calc.kind === 'lds'));   // the lysis buffer and the sample prep
          if (sp.calc.inputs.wellVolUL !== seed.calc.inputs.volPerWell) bad('B45', 'WB', 'the compounds go into ' + sp.calc.inputs.wellVolUL + ' µL; the cells were seeded in ' + seed.calc.inputs.volPerWell);
          if (mp.length !== 2) bad('B45', 'WB', 'the lysis buffer and the sample buffer are not both calculators (' + mp.length + ')');
          // the setup asks how many samples; the compounds, the lysis buffer and the sample buffer are made for them
          if ([sp, ...mp].some(b => b.calc.inputs.nWells !== +e.setup.nSamples)) bad('B45', 'WB', 'the steps are made for ' + [sp, ...mp].map(b => b.calc.inputs.nWells).join('/') + ' wells; the setup says ' + e.setup.nSamples + ' samples');
          if (!/^\d+/.test(String(e.setup.nSamples))) bad('B45', 'WB', 'the setup does not ask how many samples');
          // 20 µL of lysate a sample: LDS and DTT at 1× make 30.77 µL, so 10.77 µL of mix a sample, x 1.1
          const sb = mp.find(b => b.calc.kind === 'lds'), tot = n => (20 / (1 - 1 / 4 - 1 / 10) - 20) * n * 1.1;
          const vals = sb && calcValuesOf(sb, e); if (!vals || String(vals.mixTot).indexOf(nfmt(tot(+e.setup.nSamples))) !== 0) bad('B45', 'WB', 'the sample buffer mix is ' + (vals && vals.mixTot) + ', not ' + nfmt(tot(+e.setup.nSamples)) + ' µL for ' + e.setup.nSamples + ' samples');
          // Setup > Edit with another sample count reaches the steps
          { const prev = e.setup, next = JSON.parse(JSON.stringify(prev)); next.nSamples = 50; e.blocks = applySetupToBlocks(e.type, next, e.blocks, prev, e.presetKey); e.setup = next;
            const nn = e.blocks.filter(b => b.calc && (b.calc.kind === 'spike' || b.calc.kind === 'mixparts' || b.calc.kind === 'lds')).map(b => b.calc.inputs.nWells);
            if (nn.some(n => n !== 50)) bad('B45', 'WB edit', 'Setup > Edit to 50 samples left the steps at ' + nn.join('/'));
            const back = JSON.parse(JSON.stringify(e.setup)); back.nSamples = 96; e.blocks = applySetupToBlocks(e.type, back, e.blocks, e.setup, e.presetKey); e.setup = back; }
          // the plate map decides which wells: paint 40 wells and everything follows; a number typed over stays
          if (e.plate) { e.plate.wells = {}; ['A', 'B', 'C', 'D'].forEach(r => { for (let c = 1; c <= 10; c++) e.plate.wells[r + c] = { typeId: 'dose', conc: '1 µM' }; });
            if (!(e.plate.types || []).some(t => t.id === 'dose')) (e.plate.types = e.plate.types || []).push({ id: 'dose', name: 'Dose', color: '#cfe2f3' });
            platePersist('exp:' + e.id);
            if ([sp, ...mp].some(b => b.calc.inputs.nWells !== 40)) bad('B45', 'WB plate', 'with 40 wells painted the steps are made for ' + [sp, ...mp].map(b => b.calc.inputs.nWells).join('/'));
            mp[0].calc.inputs.nWells = 33; delete e.plate.wells.D10; platePersist('exp:' + e.id);
            if (mp[0].calc.inputs.nWells !== 33) bad('B45', 'WB typed', 'a sample count typed on the lysis step was taken back by the plate (' + mp[0].calc.inputs.nWells + ')');
            if (mp[1].calc.inputs.nWells !== 39) bad('B45', 'WB plate', 'the sample buffer did not follow the plate to 39 wells (' + mp[1].calc.inputs.nWells + ')');
            e.plate.wells.D10 = { typeId: 'dose', conc: '1 µM' }; mp[0].calc.inputs.nWells = 40; mp[0].calcSeed.nWells = 40; platePersist('exp:' + e.id); }
        }
        if (key === 'RTX') {
          const mx = e.blocks.find(b => b.calc && b.calc.kind === 'rtxmix');
          if (mx.calc.inputs.ngPerWell !== +e.setup.dnaNg || mx.calc.inputs.fugeneRatio !== +e.setup.fugeneRatio || mx.calc.inputs.nWells !== +e.setup.nWells) bad('B45', 'RTX', 'the master mix does not take the DNA per well, the FuGENE ratio and the wells the setup gives');
        }
        if (e.plate) {
          // repaint: blank the last ten wells of the first plate, then add a second plate
          const ids = Object.keys(e.plate.wells || {}).slice(-10); ids.forEach(id => { delete e.plate.wells[id]; });
          platePersist('exp:' + e.id); check('ten wells blanked');
          e.morePlates = [JSON.parse(JSON.stringify(e.plate))]; platePersist('exp:' + e.id); check('second plate');
          const rg = e.blocks.find(b => b.calc && b.calc.kind === 'reagent'), one = plateReagentWells({ plate: e.plate, blocks: [] });
          if (rg && one > 0 && +rg.calc.inputs.nWells !== 2 * one) bad('B45', key + ' two plates', 'the substrate is made for ' + rg.calc.inputs.nWells + ' wells; two plates of ' + one + ' hold ' + 2 * one);
          // a finished step is what was done: a plate edited afterwards does not rewrite it
          const spike = e.blocks.find(b => b.calc && PLATE_FED[b.calc.kind] && b.calc.kind !== 'reagent') || rg;
          if (spike) { const n0 = spike.calc.inputs.nWells; spike.done = true; delete e.morePlates; platePersist('exp:' + e.id);
            if (spike.calc.inputs.nWells !== n0) bad('B45', key + ' done', 'a finished step ("' + spike.title + '") was re-counted from the plate: ' + n0 + ' → ' + spike.calc.inputs.nWells); }
        }
      }
    });

    // B46 — the shared NanoBRET steps carry no typed amount.
    if (run('B46')) await guard('B46', 'no typed amounts', async () => {
      const AMT = /\d[\d.,]*\s*(µL|mL|ng|µg|µM|nM|mM|cells?\b|wells?\b)/;
      const found = [];
      const scan = (where, html) => { const t = String(html || '').replace(/\{\{[^}]*\}\}/g, '§').replace(/<[^>]+>/g, ' ').replace(/&micro;/g, 'µ').replace(/&times;/g, '×').replace(/&[a-z#0-9]+;/g, ' ');
        const m = AMT.exec(t); if (m) found.push(where + ': "' + t.slice(Math.max(0, m.index - 24), m.index + 22).replace(/\s+/g, ' ').trim() + '"'); };
      const nbBlocks = [];
      Object.keys(LB.data.presets).forEach(k => { const p = LB.data.presets[k]; if (p && (p.baseType === 'NB' || k === 'NB') && /^NB/.test(k)) (p.blocks || []).forEach(b => nbBlocks.push(['preset ' + k + ' / ' + b.title, b])); });
      Object.keys(EXTRA_PRESET_SEED).forEach(k => { if (/^NB_/.test(k)) EXTRA_PRESET_SEED[k].blocks.forEach(b => nbBlocks.push(['curated ' + k + ' / ' + b.title, b])); });
      // the generic type's own 6-well seed and its FuGENE recipe are per-6-well amounts of that plate, with no calculator to take them from
      const OWN = /^(Seed|Transfection \(FuGENE HD\))$/;
      // the other presets that have calculators: what a calculator can say is not typed again in the prose
      const EXEMPT = {};
      ['KD', 'RTX', 'WB'].forEach(k => ((LB.data.presets[k] || {}).blocks || []).forEach(b => { if (!EXEMPT[k + ' / ' + b.title]) nbBlocks.push(['preset ' + k + ' / ' + b.title, b]); }));
      nbBlocks.forEach(([w, b]) => { if (/ NB \/ /.test(w) && OWN.test(b.title)) return; scan(w, b.html); scan(w + ' (Methods)', b.pub); });
      ['lib:nbsusp', 'lib:nbseed', 'lib:nbsub', 'lib:compound-manual'].forEach(id => { const l = (STEP_LIBRARY || []).find(x => x.id === id); if (!l) bad('B46', id, 'library step missing'); else { scan('library ' + id, l.html); scan('library ' + id + ' (Methods)', l.pub); } });
      tick('B46');
      if (found.length) bad('B46', 'amount', found.length + ' typed amount(s) in shared NanoBRET steps: ' + found.slice(0, 4).join(' | '));
      // and they are the same words everywhere
      const same = (a, b, what) => { if (a !== b) bad('B46', what, 'the ' + what + ' step is worded differently in two places'); };
      ['NB_SPARK_RTX96', 'NB_SPARK_SCREEN96', 'NB_BIO_RTX96'].forEach(k => {
        const bs = EXTRA_PRESET_SEED[k].blocks, find = t => bs.find(b => b.title === t);
        same(find(NB_COMMON.susp.title).html, NB_COMMON.susp.html, k + ' suspension'); same(find(NB_COMMON.seed.title).html, NB_COMMON.seed.html, k + ' seeding'); same(find(NB_COMMON.read.title).html, NB_COMMON.read.html, k + ' read'); });
      const nbp = LB.data.presets.NB; if (nbp) same((nbp.blocks.find(b => b.title === NB_COMMON.susp.title) || {}).html, NB_COMMON.susp.html, 'NanoBRET suspension');
    });

    // B47 — a run that has not started takes the preset's steps as they are now.
    if (run('B47')) await guard('B47', 'unstarted run follows the preset', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_BIO_RTX96', tpl = LB.data.presets[key];
      const mk = (code, status) => {
        const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
        const before = new Set(Object.keys(LB.data.experiments));
        buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV stale', code, setup: su, plate: true });
        const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e);
        // the shape the preset had in August: suspension and seed in one step, a substrate typed as a total, a compound step with no dose series
        const i = e.blocks.findIndex(b => b.title === 'Cell suspension ± HaloTag ligand'), sus = e.blocks[i], old = 'Cell suspension ± HaloTag ligand + seed';
        const html = '<p>Trypsinize and resuspend. Two suspensions, one without ligand for the four no-ligand control wells. Seed <b>90 µL per well</b> onto the complexes → 100 µL/well.</p>';
        sus.title = old; sus.html = html; sus.tpl = { title: old, html: html, pub: '' }; delete sus.pub; e.blocks.splice(i + 1, 1);
        const rg = e.blocks.find(b => b.calc && b.calc.kind === 'reagent'); rg.calc.inputs = { name: 'NanoBRET Nano-Glo substrate', diluent: 'Opti-MEM', totalVol: 2520, dilution: 100 }; rg.calcSeed = JSON.parse(JSON.stringify(rg.calc.inputs));
        rg.tpl.html = rg.html = '<ol><li>Prepare the substrate: {{c.reagentUL}} + {{c.diluentUL}} = {{c.total}}.</li><li>Add 25 µL per well (final volume 148 µL).</li><li>Read at 460 nm (donor) and 610 nm (acceptor).</li></ol>';
        const sp = e.blocks.find(b => /^Test compounds/.test(b.title)); delete sp.calc.inputs.series; delete sp.calcSeed.series;
        e.status = status || 'planned'; return e; };
      const split = e => e.blocks.filter(b => /^(Cell suspension ± HaloTag ligand|Seed onto the transfection mix)/.test(b.title)).map(b => b.title);
      const fresh = mk('INV_B47A'); tick('B47');
      if (split(fresh).length !== 1) bad('B47', 'fixture', 'the stale fixture is not stale: ' + split(fresh).join(' | '));
      seedPresets();   // the load pass, as a notebook meets it when it opens
      if (split(fresh).length === 1) bad('B47', 'ran', 'the load pass did not touch an unstarted run');
      if (split(fresh).length !== 2) bad('B47', 'split', 'the suspension-and-seed step was not split into two: ' + split(fresh).join(' | '));
      const rg = fresh.blocks.find(b => b.calc && b.calc.kind === 'reagent'), sp = fresh.blocks.find(b => /^Test compounds/.test(b.title));
      if (!(+rg.calc.inputs.perWellUL > 0) || !(+rg.calc.inputs.nWells > 0)) bad('B47', 'substrate', 'the substrate was not made per well: ' + JSON.stringify(rg.calc.inputs));
      if (!sp.calc.inputs.series) bad('B47', 'series', 'the compound step is still not a dose series');
      if (fresh.blocks.findIndex(b => /^Seed onto/.test(b.title)) !== fresh.blocks.findIndex(b => /^Cell suspension/.test(b.title)) + 1) bad('B47', 'order', 'the seeding step does not follow the suspension');
      // the numbers of the run stay the run's
      const keep = mk('INV_B47B'); const k0 = keep.blocks.find(b => /^Cell suspension/.test(b.title)); k0.calc.inputs.cellsPerWell = 33333; k0.calcSeed.cellsPerWell = 20000;
      _stepSplits(); const k1 = keep.blocks.find(b => /^Cell suspension/.test(b.title));
      if (!k1 || k1.calc.inputs.cellsPerWell !== 33333) bad('B47', 'typed', 'the cells per well typed on the step did not survive the split');
      // records are never touched
      const ticked = mk('INV_B47C'); ticked.blocks.find(b => /^Cell suspension/.test(b.title)).stepDone = { 0: true }; _stepSplits();
      if (split(ticked).length !== 1) bad('B47', 'ticked', 'a step with a tick on it was restructured');
      const noted = mk('INV_B47D'); noted.blocks.find(b => /^Cell suspension/.test(b.title)).note = 'seeded 5 min late'; _stepSplits();
      if (split(noted).length !== 1) bad('B47', 'noted', 'a step with a note on it was restructured');
      const typed = mk('INV_B47E'); typed.blocks.find(b => /^Cell suspension/.test(b.title)).html += '<p>I used 10 cm dishes.</p>'; _stepSplits();
      if (split(typed).length !== 1) bad('B47', 'words', 'a step with the lab\'s own words was restructured');
      const done = mk('INV_B47F', 'done'); done.blocks.forEach(b => { b.done = true; }); const j0 = JSON.stringify(canon(done.blocks)); _stepSplits(); _calcKeysFromPresets();
      if (JSON.stringify(canon(done.blocks)) !== j0) bad('B47', 'finished', 'the load pass edited a finished run');
      const part = mk('INV_B47G'); part.blocks.find(b => b.calc && b.calc.kind === 'reagent').done = true; _calcKeysFromPresets();
      if (+part.blocks.find(b => b.calc && b.calc.kind === 'reagent').calc.inputs.perWellUL > 0) bad('B47', 'done step', 'a finished substrate step was rewritten');
    });

    // B57 — the old suspension-and-seed step reads from its calculator, in every run and in the preset the next run comes from.
    if (run('B57')) await guard('B57', 'old words, new words', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_BIO_RTX96', tpl = LB.data.presets[key];
      const OLD = '<p>Trypsinize and resuspend in <b>phenol-red-free Opti-MEM + 4% FBS</b>. Two suspensions: one <b>with</b> the HaloTag 618 ligand at 100 nM and one <b>without</b>, for the four no-ligand control wells. The ligand goes into the medium, not into each well.</p><p>Seed <b>90 µL per well</b> straight onto the complexes → <b>100 µL/well, 20,000 cells/well</b>.</p><p><i>The labelling is covalent, so the later additions diluting the well to 148 µL do not unlabel anything.</i></p><ol class="pub-skip"><li>+ ligand suspension made</li><li>− ligand suspension made</li></ol>';
      const old = 'Cell suspension ± HaloTag ligand + seed';
      const mk = (code, status) => {
        const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
        const before = new Set(Object.keys(LB.data.experiments));
        buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV old words', code, setup: su, plate: true });
        const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e);
        const i = e.blocks.findIndex(b => b.title === 'Cell suspension ± HaloTag ligand'), sus = e.blocks[i];
        sus.title = old; sus.html = OLD; sus.tpl = { title: old, html: OLD, pub: '' }; delete sus.pub; e.blocks.splice(i + 1, 1);
        sus.calc.inputs.volPerWell = 80; if (sus.calcSeed) sus.calcSeed.volPerWell = 80;   // the number the table shows; the old prose said 90
        e.status = status || 'planned'; return e; };
      const sus = e => e.blocks.find(b => /^Cell suspension/.test(b.title));
      const text = (e, b) => String(fillCalcText(b.html, b, e)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      // the words that were the problem
      const OLDWORDS = /covalent|Two suspensions|pub-skip|suspension made|Seed 90 µL/;
      // a run that is done keeps its one step, with its calculator's numbers in the words
      const fin = mk('INV_B57A', 'done'); fin.blocks.forEach(b => { b.done = true; b.completedAt = Date.now(); }); tick('B57');
      const calc0 = J(sus(fin).calc), n0 = fin.blocks.length, done0 = fin.blocks.map(b => !!b.done).join();
      seedPresets();
      const fb = sus(fin), ft = text(fin, fb);
      if (fin.blocks.length !== n0 || !/^Cell suspension/.test(fb.title)) bad('B57', 'done shape', 'a finished run was re-shaped: ' + fin.blocks.map(b => b.title).join(' | '));
      if (OLDWORDS.test(fb.html) || OLDWORDS.test(ft)) bad('B57', 'done words', 'the finished run still carries the old words: ' + ft.slice(0, 160));
      if (!/80 µL/.test(ft) || !/90 µL per well/.test(ft)) bad('B57', 'done numbers', 'the step does not say what its calculator says (80 µL onto the 10 µL → 90 µL per well): ' + ft.slice(0, 260));
      if (!/\{\{c\.volPerWell\}\}/.test(fb.html)) bad('B57', 'done tokens', 'the words quote no calculator token, so the next edit of the calculator would not reach them');
      if (J(sus(fin).calc) !== calc0) bad('B57', 'done calc', 'the finished run\'s calculator was touched');
      if (fin.blocks.map(b => !!b.done).join() !== done0) bad('B57', 'done ticks', 'the load pass changed a tick');
      const h1 = fb.html; seedPresets(); _legacyWords(); if (fb.html !== h1) bad('B57', 'idempotent', 'a second pass changed the step again');
      // the calculator moves, the sentence follows
      fb.calc.inputs.volPerWell = 60; if (!/Add 60 µL of the suspension/.test(text(fin, fb))) bad('B57', 'follows', 'the text did not follow the calculator: ' + text(fin, fb).slice(0, 200));
      // a run not started is split, as before
      const plan = mk('INV_B57B'); seedPresets();
      if (plan.blocks.filter(b => /^(Cell suspension ± HaloTag ligand|Seed onto the transfection mix)$/.test(b.title)).length !== 2) bad('B57', 'planned', 'an unstarted run was not split into suspension and seed');
      // the lab's own words, a note, a tick: left exactly as written
      const own = mk('INV_B57C', 'done'); sus(own).html += '<p>I used 10 cm dishes.</p>'; const own0 = sus(own).html;
      const noted = mk('INV_B57D', 'done'); sus(noted).note = 'seeded 5 min late'; sus(noted).done = true;   // a note is a record: this step is not touched when it was the one with records? (the words are still the preset's)
      seedPresets();
      if (sus(own).html !== own0) bad('B57', 'own words', 'a step with the lab\'s own words was rewritten');
      // a copy of a finished run: the next run made from the old one has today's steps at once
      const src = mk('INV_B57E', 'done'); src.blocks.forEach(b => { b.done = true; });
      const lbp = window.lbPrompt; window.lbPrompt = (m, v) => Promise.resolve(v);
      try { const before = new Set(Object.keys(LB.data.experiments)); dupExperiment(src.id); await sleep(150);
        const c = Object.keys(LB.data.experiments).filter(id => !before.has(id)).map(id => LB.data.experiments[id])[0];
        if (!c) bad('B57', 'copy', 'no copy was made'); else { clean.push(c);
          if (c.blocks.filter(b => /^(Cell suspension ± HaloTag ligand|Seed onto the transfection mix)$/.test(b.title)).length !== 2 || c.blocks.some(b => OLDWORDS.test(b.html))) bad('B57', 'copy', 'a copy of a finished run still has the old step: ' + c.blocks.map(b => b.title).join(' | ')); }
      } finally { window.lbPrompt = lbp; }
      // the old read: its aside and its list of controls go, its sentence and its numbers stay
      const rd = mk('INV_B57F', 'done'); const rb = rd.blocks.find(b => /^NanoBRET substrate \+ read$/.test(b.title));
      const OLDREAD = '<p>Read per the established NanoBRET protocol: add substrate, equilibrate, then read donor (~460 nm) and acceptor (~618 nm) channels. <i class="pub-skip">The 1:100 substrate dilution here is a placeholder from the existing NanoBRET preset — set it to whatever your kit lot says.</i></p><p><b>Controls to include</b></p><ul><li>NanoLuc + HaloTag <b>+ ligand 618</b></li><li>Mock (carrier DNA only)</li></ul><p>The corrected BRET ratio is the acceptor/donor ratio.</p><p><b>Results</b></p><p></p>';
      rb.title = 'NanoBRET read'; rb.html = OLDREAD; rb.tpl = { title: 'NanoBRET read', html: OLDREAD, pub: '' };
      rb.calc = { kind: 'reagent', inputs: { name: 'NanoBRET Nano-Glo substrate', diluent: 'assay medium', totalVol: 2520, dilution: 100 } };
      _legacyWords();
      if (/Controls to include|placeholder/.test(rb.html)) bad('B57', 'read', 'the old read still lists the controls to include');
      if (!/~460 nm/.test(rb.html) || !/corrected BRET ratio/.test(rb.html) || !/Results/.test(rb.html)) bad('B57', 'read kept', 'the read lost words that were not the problem: ' + rb.html.slice(0, 200));
      // the preset the next run is made from: stamped, then rewritten by the app itself (tick lists flattened, entities decoded), never by a person
      const K = 'NB_SPARK_RTX96', keep = LB.data.presets[K];
      try {
        const oldP = { name: keep.name, baseType: 'NB', title: keep.title, setup: JSON.parse(JSON.stringify(keep.setup || {})), blocks: [
          { dayOffset: 0, title: 'Transfection mixes (FuGENE HD)', html: '<p>Add the DNA &micro;g to the Opti-MEM.</p><ul class="lb-check"><li>Mixes made per condition</li></ul>', calc: { kind: 'nbtx', inputs: { donorNames: 'A', acceptorNames: 'B', ratios: '10, 50' } } },
          { dayOffset: 0, title: 'Cell suspension ± ligand 618 + seed', html: '<p>Two suspensions of {{cellLine}}.</p><ul class="lb-check"><li>+ ligand suspension made</li></ul>' },
          { dayOffset: 1, title: 'NanoBRET read', html: '<p>Read.</p>' }] };
        oldP._seedSig = _presetSig(oldP);
        // what the app did to it afterwards: flatten the lists, decode the entities, move a calculator default
        oldP.blocks.forEach(b => { const f = _flattenTickHtml(b.html, false); if (f != null) b.html = f; b.html = normHtml(b.html); }); oldP.blocks[0].calc.inputs.ratios = '10';
        LB.data.presets[K] = JSON.parse(JSON.stringify(oldP)); seedPresets();
        if (LB.data.presets[K].blocks.length < 4) bad('B57', 'preset', 'a stored preset the app itself rewrote stayed on its first wording: ' + LB.data.presets[K].blocks.map(b => b.title).join(' | '));
        // the same preset, but a person changed a word: theirs
        const mine = JSON.parse(JSON.stringify(oldP)); mine.blocks[2].html = '<p>Read, my way.</p>'; LB.data.presets[K] = mine; seedPresets();
        if (LB.data.presets[K].blocks.length !== 3) bad('B57', 'preset edited', 'a preset whose words a person changed was overwritten by the seed');
      } finally { LB.data.presets[K] = keep; }
    });

    // B48 — the plasmid named in the header is the master mix's plasmid.
    if (run('B48')) await guard('B48', 'header plasmid', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_BIO_RTX96', tpl = LB.data.presets[key];
      const mk = code => { const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
        const before = new Set(Object.keys(LB.data.experiments));
        buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV plasmid', code, setup: su, plate: true });
        const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); return e; };
      const mix = e => e.blocks.find(b => b.calc && b.calc.kind === 'rtxmix');
      const e = mk('INV_B48A'); tick('B48'); openExp(e.id);
      setField('plasmids', 'NL-TEST-HT'); await sleep(40);
      if (mix(e).calc.inputs.plasmid !== 'NL-TEST-HT') bad('B48', 'header', 'the master mix is made of "' + mix(e).calc.inputs.plasmid + '", the header says NL-TEST-HT');
      if (!/NL-TEST-HT/.test(fillCalcText(mix(e).html, mix(e), e))) bad('B48', 'text', 'the step does not name the plasmid in the header');
      setField('plasmids', 'NL-OTHER-HT, HT-PARTNER'); await sleep(40);
      if (mix(e).calc.inputs.plasmid !== 'NL-OTHER-HT + HT-PARTNER') bad('B48', 'two', 'two plasmids in the header: the mix says "' + mix(e).calc.inputs.plasmid + '"');
      // a header edited anywhere but the field (an import, another device) reaches the mix when the run is drawn
      const late = mk('INV_B48D'); late.plasmids = 'NL-DRAWN-HT'; openExp(late.id); await sleep(60);
      if (mix(late).calc.inputs.plasmid !== 'NL-DRAWN-HT') bad('B48', 'drawn', 'a run opened with a different plasmid in its header still makes the mix of "' + mix(late).calc.inputs.plasmid + '"');
      const typed = mk('INV_B48B'); openExp(typed.id); mix(typed).calc.inputs.plasmid = 'my own prep'; setField('plasmids', 'NL-TEST-HT'); await sleep(40);
      if (mix(typed).calc.inputs.plasmid !== 'my own prep') bad('B48', 'typed', 'the plasmid typed on the step was overwritten by the header');
      const fin = mk('INV_B48C'); const was = mix(fin).calc.inputs.plasmid; fin.status = 'done'; fin.plasmids = 'NL-LATE'; syncExpDerived(fin);
      if (mix(fin).calc.inputs.plasmid !== was) bad('B48', 'finished', 'a finished run was renamed from its header: ' + was + ' → ' + mix(fin).calc.inputs.plasmid);
    });

    // B49 — an Archive calculator added to a step opens on what the experiment says, and follows it.
    if (run('B49') && archive) await guard('B49', 'archive calculator fed', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'HB', tpl = LB.data.presets[key];
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})), { format: '96', cellLine: 'U2OS', cellsPerWell: 12345, nPlates: 3 });
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'HB', title: 'INV archive', code: 'INV_B49', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e);
      const host = e.blocks[0]; addArchiveCalcToBlock(host.id, 'seeding'); openExp(e.id); SEL.page = e.id; renderEditor(); await sleep(400); tick('B49');
      const I = () => host.calc.inputs, want = { 'sd-format': '96', 'sd-plates': '3', 'sd-cpw': '12345', 'sd-line': 'U2OS' };
      Object.keys(want).forEach(k => { if (String(I()[k]) !== want[k]) bad('B49', 'opens', 'the seeding calculator opened with ' + k + ' = ' + I()[k] + '; the experiment says ' + want[k]); });
      if (!/288/.test(_plain(expCalcRecipe(host)))) bad('B49', 'recipe', 'the recipe does not count 3 plates of 96 wells: ' + _plain(expCalcRecipe(host)).slice(0, 140));
      e.setup.nPlates = 5; e.setup.cellsPerWell = 20000; syncExpDerived(e);
      if (String(I()['sd-plates']) !== '5' || String(I()['sd-cpw']) !== '20000') bad('B49', 'follows', 'the calculator did not follow the setup: plates ' + I()['sd-plates'] + ', cells ' + I()['sd-cpw']);
      I()['sd-cpw'] = '999'; e.setup.cellsPerWell = 30000; syncExpDerived(e);
      if (String(I()['sd-cpw']) !== '999') bad('B49', 'typed', 'a number typed on the calculator was taken back by the setup (' + I()['sd-cpw'] + ')');
      host.done = true; e.setup.nPlates = 9; syncExpDerived(e);
      if (String(I()['sd-plates']) !== '5') bad('B49', 'finished', 'a finished step was changed by the setup');
    });

    // B50 — no tick list inside a step: shipped, or left in older data.
    if (run('B50')) await guard('B50', 'no tick lists', async () => {
      const found = [], scan = (where, html) => { const d = document.createElement('div'); d.innerHTML = String(html || '');
        if (d.querySelector('ul.lb-check, li.done, s, del, strike')) found.push(where); };
      Object.keys(LB.data.presets).forEach(k => ((LB.data.presets[k] || {}).blocks || []).forEach(b => scan('preset ' + k + ' / ' + b.title, b.html)));
      Object.keys(EXTRA_PRESET_SEED).forEach(k => (EXTRA_PRESET_SEED[k].blocks || []).forEach(b => scan('curated ' + k + ' / ' + b.title, b.html)));
      (STEP_LIBRARY || []).forEach(l => scan('library ' + l.id, l.html)); tick('B50');
      if (found.length) bad('B50', 'shipped', found.length + ' shipped step(s) with a tick list or a struck item: ' + found.slice(0, 3).join(' | '));
      // Old data: the CTG readout exactly as the 2026-09 presets wrote it, under a title with other hours, undone but with its box ticked.
      const P = (LB.data.projects || []).find(p => (p.sections || []).length), id = 'inv_b50', pid = 'INV_B50_PRESET';
      const old = h => '<p>Equilibrate to RT, add CTG, shake, read luminescence. Data analysis (' + h + ' h).</p><ul class="lb-check"><li>Plate read + data saved</li></ul>';
      const mkBlk = (title, h, n) => ({ id: 'b50_' + n, title, date: '2026-10-19', dayOffset: 4, done: false, html: old(h).replace('<li>', '<li class="done">'), autoTicked: { checks: [0] },
        calc: { kind: 'ctg', inputs: { format: '96', nPlates: 2, volPerWell: 50, excess: 1.1 } }, pub: 'Viability was measured ' + h + ' h after compound addition.' });
      const note = '<p>Mixes made:</p><ul class="lb-check"><li class="done">DNA</li></ul>';
      LB.data.experiments[id] = { id, code: 'INV_B50', title: 'INV tick lists', type: 'CTG', status: 'ongoing', projectId: P.id, sectionId: P.sections[0].id, created: Date.now(), updated: 1,
        blocks: [mkBlk('CTG — 72 h readout', 24, 1), mkBlk('CTG — 144 h readout', 72, 2),
          { id: 'b50_3', title: 'Seed', date: '2026-10-19', dayOffset: 0, done: false, html: '<p>Seed.</p><ul class="lb-check"><li class="done">Cells counted</li><li>Seeded</li></ul>', autoTicked: { checks: [0] } }] };
      LB.data.presets[pid] = { name: 'INV b50', baseType: 'CTG', title: 'INV b50', blocks: [{ dayOffset: 0, title: 'CTG — 24 h readout', html: old(24) }] };
      LB.data.notebook['2031-01-03'] = { date: '2031-01-03', html: note };
      try {
        delete LB.data._tickListsV1; seedPresets(); tick('B50');   // the load path, not the function: a pass nobody calls fixes nothing
        const e = LB.data.experiments[id], hs = e.blocks.map(b => b.html).join('');
        if (/lb-check|class="done"/.test(hs)) bad('B50', 'run', 'a tick list or a ticked box is still in the run: ' + hs.match(/.{0,40}(lb-check|class="done").{0,20}/)[0]);
        if (e.blocks.some(b => b.autoTicked && b.autoTicked.checks)) bad('B50', 'autoTicked', 'a step nobody did still remembers a ticked box');
        const t = e.blocks.map(b => { const d = document.createElement('div'); d.innerHTML = b.html; return d.textContent; });
        if (!/72 h/.test(t[0]) || /24 h/.test(t[0]) || /24 h/.test(e.blocks[0].pub)) bad('B50', 'hours', 'the 72 h readout still says 24 h: "' + t[0].slice(0, 90) + '" / "' + e.blocks[0].pub + '"');
        if (!/144 h/.test(t[1]) || /\b72 h/.test(t[1])) bad('B50', 'hours 144', 'the 144 h readout does not follow its title: "' + t[1].slice(0, 90) + '"');
        if (!e.blocks[0].html.startsWith('<ol>')) bad('B50', 'numbered', 'a CTG readout is not a numbered list after the pass');
        if (!/<ol[^>]*>.*Cells counted.*Seeded/.test(e.blocks[2].html) || /done/.test(e.blocks[2].html)) bad('B50', 'other step', 'a hand-made tick list is not a plain numbered list after the pass: ' + e.blocks[2].html);
        if (/lb-check|\bdone\b/.test(LB.data.presets[pid].blocks[0].html)) bad('B50', 'preset', 'a stored preset still has the tick list');
        if (LB.data.notebook['2031-01-03'].html !== note) bad('B50', 'note', 'a checklist in a note was rewritten; only steps are');
        const once = JSON.stringify(e.blocks); delete LB.data._tickListsV1; seedPresets();
        if (JSON.stringify(e.blocks) !== once) bad('B50', 'again', 'running the pass twice changed the steps again');
        // The Steps tab shows no strike on any of them.
        openExp(id); await sleep(150);
        const struck = [...document.querySelectorAll('.bench li')].filter(li => getComputedStyle(li).textDecorationLine.includes('line-through'));
        if (struck.length) bad('B50', 'struck', struck.length + ' struck-through item(s) in the Steps tab of a run with undone steps: "' + struck[0].textContent.slice(0, 50) + '"');
      } finally { delete LB.data.experiments[id]; delete LB.data.presets[pid]; delete LB.data.notebook['2031-01-03']; try { selectNode('journal'); } catch (x) {} }
    });

    // B51 — more plates than the row holds: one equal row, an arrow, the dots, View all plates.
    if (run('B51')) await guard('B51', 'plate row', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_BIO_RTX96', tpl = LB.data.presets[key];
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV row', code: 'INV_B51', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); tick('B51');
      for (let i = 0; i < 4; i++) { addMorePlate(e.id); closePlateEditor(); }
      openExp(e.id); await sleep(150);
      const root = () => document.querySelector('.exp-plates'), rail = () => root().querySelector('.xp-rail');
      const cards = () => [...root().querySelectorAll('.xp-track > .blk-plate')], vis = () => cards().filter(c => { const a = c.getBoundingClientRect(), b = rail().getBoundingClientRect(); return a.left >= b.left - 2 && a.right <= b.right + 2; });
      if (cards().length !== 5) { bad('B51', 'plates', 'expected 5 plates, found ' + cards().length); return; }
      const W = rail().getBoundingClientRect().width, w = cards().map(c => Math.round(c.getBoundingClientRect().width));
      if (new Set(w).size !== 1) bad('B51', 'equal', 'five plates, five widths: ' + w.join(' / '));
      const per = vis().length;
      if (per >= 5) { bad('B51', 'room', 'the whole row of five fits in ' + Math.round(W) + ' px; this window is too wide to test the arrow'); }
      else {
        const L = root().querySelector('.xp-arr.l'), R = root().querySelector('.xp-arr.r');
        if (!root().classList.contains('over')) bad('B51', 'over', 'five plates do not fit and the row does not say so');
        if (!R || R.classList.contains('off') || getComputedStyle(R).opacity === '0') bad('B51', 'next', 'no next arrow with plates hidden to the right');
        if (L && !L.classList.contains('off')) bad('B51', 'prev', 'a previous arrow at the first plate');
        if (getComputedStyle(root().querySelector('.xp-foot')).display === 'none') bad('B51', 'foot', 'the dots and View all plates are hidden although plates are');
        R.click(); await sleep(900);
        const first = vis()[0], rl = rail().getBoundingClientRect().left;
        if (!first || Math.abs(first.getBoundingClientRect().left - rl) > 2) bad('B51', 'aligned', 'after Next the first card is not at the left edge (off by ' + Math.round(first ? first.getBoundingClientRect().left - rl : 0) + ' px)');
        if (cards().indexOf(first) < 1) bad('B51', 'moved', 'Next did not move the row');
        const x = rail().scrollLeft;
        renderEditor(); await sleep(150);
        if (Math.abs(rail().scrollLeft - x) > 2) bad('B51', 'keeps place', 'a redraw put the row back from ' + Math.round(x) + ' to ' + Math.round(rail().scrollLeft));
        root().querySelectorAll('.xp-dot')[0].click(); await sleep(900);
        if (rail().scrollLeft > 2) bad('B51', 'dot', 'the first dot did not bring the first plate back');
      }
      xpAll(e.id); await sleep(450);
      const dlg = document.querySelector('#lb-dialog.open .modal.xpall');
      if (!dlg) bad('B51', 'all', 'View all plates opened nothing');
      else {
        if (dlg.querySelectorAll('.xpa-c').length !== 5) bad('B51', 'all count', dlg.querySelectorAll('.xpa-c').length + ' of 5 plates in the window');
        const done = [...dlg.querySelectorAll('.modal-act button')].find(b => /Done/.test(b.textContent)), br = done && done.getBoundingClientRect();
        if (!br || br.bottom > innerHeight + 0.5) bad('B51', 'done', 'Done is not in view');
        dlg.querySelector('.xpa-c').click(); await sleep(250);
        if (document.querySelector('#lb-dialog.open')) bad('B51', 'open', 'clicking a plate left the window open on top of the editor');
        if (!document.querySelector('#plate-modal.open')) bad('B51', 'edit', 'clicking a plate did not open it for editing');
        closePlateEditor();
      }
    });

    // B52 — one list of compounds, spread over the plates.
    if (run('B52')) await guard('B52', 'compound list', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const mk = (key, code, over) => {
        const tpl = LB.data.presets[key]; if (!tpl) return null;
        const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})), over || {});
        const before = new Set(Object.keys(LB.data.experiments));
        buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: presetBase(key), title: 'INV list', code, setup: su, plate: true });
        const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (e) clean.push(e); return e; };
      const names = (p) => _plSlots(p).map(s => s.name);
      const type = async (txt, commit) => { const ta = document.getElementById('pl-cpd-ta'); ta.value = txt; plCpdList(ta, commit); await sleep(40); };
      // 1 — compound blocks made by hand (the SPARK plate)
      const e = mk('NB_SPARK_SCREEN96', 'INV_B52', { nConc: 3, nReps: 2, topUM: 100, df: 3 });
      if (!e) { bad('B52', 'setup', 'the SPARK screen preset is not in the notebook'); return; }
      openExp(e.id); tick('B52');
      openPlateEditor('exp:' + e.id); await sleep(60);
      const p1 = e.plate; PL.sel = {}; Object.keys(p1.wells).forEach(id => { if (p1.wells[id].conc) PL.sel[id] = 1; }); PL.reps = 2; plSetMode('dose'); plRender(); plMakeCompounds(); await sleep(40); PL.sel = {}; plRender();
      const cap = _plSlots(p1).length; if (cap < 2) { bad('B52', 'blocks', 'the SPARK plate has ' + cap + ' compound blocks'); return; }
      if (!document.getElementById('pl-cpd-ta')) { bad('B52', 'box', 'the Compounds step has no list of compounds'); return; }
      const list = Array.from({ length: cap * 2 + 1 }, (_, i) => 'Cmp' + (i + 1));
      await type(list.join('\n'), false);
      if (names(e.plate).join() !== list.slice(0, cap).join()) bad('B52', 'typing', 'typing the list did not name plate 1\'s blocks in order: ' + names(e.plate).join());
      if (e.morePlates && e.morePlates.length) bad('B52', 'typing adds', 'plates were added while typing, before the list was committed');
      await type(list.join('\n'), true);
      if (!e.morePlates || e.morePlates.length !== 2) { bad('B52', 'plates', 'the list of ' + list.length + ' compounds at ' + cap + ' a plate made ' + (1 + (e.morePlates || []).length) + ' plates, expected 3'); return; }
      const [q2, q3] = e.morePlates;
      if (names(q2).join() !== list.slice(cap, cap * 2).join()) bad('B52', 'plate 2', 'plate 2 holds ' + names(q2).join());
      if (names(q3).filter(Boolean).join() !== list[cap * 2]) bad('B52', 'plate 3', 'plate 3 holds ' + names(q3).join() + ', expected only ' + list[cap * 2]);
      if (q2.wells && Object.keys(q2.wells).length !== Object.keys(e.plate.wells).length) bad('B52', 'layout', 'the added plate does not have the first plate\'s layout');
      if (expCpdText(e) !== list.join('\n')) bad('B52', 'stored', 'the list is not kept with the experiment');
      if (!/3 plates/.test(document.getElementById('pl-cpd-plan').textContent)) bad('B52', 'plan', 'the plan does not say 3 plates: ' + document.getElementById('pl-cpd-plan').textContent.slice(0, 120));
      // a name typed on a block goes back into the list
      const g0 = _plSlots(e.plate)[0].gid; plNameSet(g0, 'Renamed'); await sleep(30);
      if (_cpdNames(expCpdText(e))[0] !== 'Renamed') bad('B52', 'write back', 'a name typed on a block did not reach the list: ' + expCpdText(e).split('\n')[0]);
      await type(list.join('\n'), true);
      // replicate plates
      plCpdMode('same'); await sleep(40);
      if (names(e.morePlates[0]).join() !== names(e.plate).join()) bad('B52', 'same', '"the same on every plate" left plate 2 with other compounds');
      plCpdMode('order'); await sleep(40);
      if (names(e.morePlates[0]).join() !== list.slice(cap, cap * 2).join()) bad('B52', 'order again', 'going back to a different slice per plate did not refill plate 2');
      // several names on a line (commas, semicolons) are several compounds, and the box is tidied to a line each; 1,2-x stays whole
      await type('Cmp1, Cmp2; Cmp3,  Cmp4\n1,2-propanediol', true);
      if (_cpdNames(expCpdText(e)).join('|') !== 'Cmp1|Cmp2|Cmp3|Cmp4|1,2-propanediol') bad('B52', 'commas', 'a line of comma-separated names was not read as separate compounds: ' + _cpdNames(expCpdText(e)).join('|'));
      if (document.getElementById('pl-cpd-ta').value !== 'Cmp1\nCmp2\nCmp3\nCmp4\n1,2-propanediol') bad('B52', 'tidy', 'the box was not tidied to one compound per line: ' + JSON.stringify(document.getElementById('pl-cpd-ta').value));
      if (!/5 compounds/.test(document.getElementById('pl-cpd-plan').textContent)) bad('B52', 'count', 'the plan does not count 5 compounds: ' + document.getElementById('pl-cpd-plan').textContent.slice(0, 80));
      // one Done: the last step has no second one beside the dialog's own
      const dones = Array.from(document.querySelectorAll('#plate-modal button')).filter(b => b.textContent.trim() === 'Done' && b.offsetParent);
      if (dones.length !== 1) bad('B52', 'done', 'the plate window shows ' + dones.length + ' Done buttons, expected 1');
      await type(list.join('\n'), true);
      // undo takes the added plates away again
      lbUndo(); await sleep(60);
      closePlateEditor();
      // 2 — a layout that carries the compound on its wells and has no blocks (the viability layout)
      const e2 = mk('CTG', 'INV_B52V', {}); if (!e2) { bad('B52', 'ctg', 'the viability preset is not in the notebook'); return; }
      const lay = PLATE_LAYOUTS.find(L => /viab|dose resp|ctg/i.test(L.id + L.label)); if (!lay) { bad('B52', 'layout', 'no starting layout that carries its compounds on the wells'); return; }
      e2.plate = lay.build({ format: '96', nPoints: 11, nReps: 2, topConc: 1000, df: 3, compounds: '' }); e2.morePlates = []; delete e2.cpdList; if (e2.setup) e2.setup.compounds = '';
      openPlateEditor('exp:' + e2.id); await sleep(60); plSetMode('dose'); plRender();
      const cap2 = _plSlots(e2.plate).length; if (!cap2) { bad('B52', 'viability slots', 'a layout with the compounds on its wells shows no compound to name'); closePlateEditor(); return; }
      const l2 = Array.from({ length: cap2 + 2 }, (_, i) => 'Via' + (i + 1));
      await type(l2.join('\n'), true);
      if (!e2.morePlates || e2.morePlates.length !== 1) bad('B52', 'viability plates', 'the list of ' + l2.length + ' on a plate of ' + cap2 + ' did not add one plate');
      else {
        if (names(e2.plate).join() !== l2.slice(0, cap2).join()) bad('B52', 'viability 1', 'plate 1 holds ' + names(e2.plate).join());
        if (names(e2.morePlates[0]).filter(Boolean).join() !== l2.slice(cap2).join()) bad('B52', 'viability 2', 'the added plate holds ' + names(e2.morePlates[0]).join() + ', expected ' + l2.slice(cap2).join()); }
      closePlateEditor();
      // 3 — a plate with no compound blocks says so and places nothing
      const e3 = mk('NB_SPARK_SCREEN96', 'INV_B52N', { nConc: 3, nReps: 2, topUM: 100, df: 3 });
      e3.plate.wells = {}; e3.plate.groups = {}; openPlateEditor('exp:' + e3.id); await sleep(60); plSetMode('dose'); plRender();
      if (!/No compound blocks/.test((document.getElementById('pl-cpd-plan') || {}).textContent || '')) bad('B52', 'no blocks', 'a plate with no compound blocks does not say so');
      closePlateEditor();
    });

    // B53 — Time Course is Kinetic degradation with the compound left open.
    if (run('B53')) await guard('B53', 'time course', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'KD_TIMECOURSE', tpl = LB.data.presets[key], kd = LB.data.presets.KD;
      if (!tpl) { bad('B53', 'preset', 'the Time Course preset is not in the notebook'); return; }
      if (tpl.name !== 'Time Course (HiBiT reporter)' || presetBase(key) !== 'KD') bad('B53', 'identity', 'name ' + tpl.name + ', type ' + presetBase(key) + ' (want Time Course (HiBiT reporter) on KD, so Tempo still takes it)');
      if (presetCodeTag(key) !== 'TC' || presetCodeTag('KD') !== 'KD') bad('B53', 'code', 'code tags are ' + presetCodeTag(key) + ' / ' + presetCodeTag('KD') + ', expected TC / KD');
      if (!/presetCodeTag/.test(String(nmUpdateCode))) bad('B53', 'code', 'the New-experiment code does not use the preset\'s code tag');
      // the same plate, waits and calculators as the kinetic preset: only the words about the compound differ
      const a = tpl.blocks, b = kd.blocks;
      if (a.length !== b.length) bad('B53', 'steps', 'Time Course has ' + a.length + ' steps, Kinetic degradation ' + b.length);
      else a.forEach((x, i) => {
        const y = b[i], cx = x.calc || {}, cy = y.calc || {};
        if ((x.dayOffset || 0) !== (y.dayOffset || 0) || (x.waitMin || 0) !== (y.waitMin || 0)) bad('B53', 'timing ' + x.title, 'day ' + x.dayOffset + ' / wait ' + x.waitMin + ' differs from ' + y.dayOffset + ' / ' + y.waitMin);
        if (cx.kind !== cy.kind) bad('B53', 'calc ' + x.title, 'calculator ' + cx.kind + ' vs ' + cy.kind);
        const ix = Object.assign({}, cx.inputs), iy = Object.assign({}, cy.inputs); delete ix.name; delete iy.name; delete ix.minVolUL; delete iy.minVolUL;
        if (_canonJSON(ix) !== _canonJSON(iy)) bad('B53', 'measures ' + x.title, 'inputs ' + _canonJSON(ix) + ' differ from ' + _canonJSON(iy)); });
      // the kinetic assay medium is named in full, CO2-independent medium + 10% FBS, wherever a step uses it (not "assay medium")
      ['KD', 'KD_TIMECOURSE', 'KD_TC_SPARKNS'].forEach(k => { const p = LB.data.presets[k]; if (!p) return;
        const en = (p.blocks || []).find(x => /Endurazine/.test(x.title || '')); if (!en) { bad('B53', 'medium ' + k, 'no Endurazine step'); return; }
        if (!/\{\{c\.diluent\}\}/.test(en.html || '') || /assay medium/i.test(en.html || '') || !/independent medium containing 10% FBS/.test(en.pub || '')) bad('B53', 'medium ' + k, 'the Endurazine step does not take the medium from its calculator (CO2-independent medium + 10% FBS): ' + (en.html || '').slice(0, 90));
        (p.blocks || []).forEach(x => { const d = x.calc && x.calc.inputs && x.calc.inputs.diluent;
          if ((x.calc || {}).kind === 'reagent' || (x.calc || {}).kind === 'spike') if (!/^CO\u2082-independent medium \+ 10% FBS$/.test(d || '')) bad('B53', 'medium ' + k + ' / ' + x.title, 'the diluent reads "' + d + '", not the full medium name'); }); });
      // generic: no compound of the lab's own in the steps
      const text = a.map(x => [x.title, x.html, x.pub].join(' ')).join(' ') + ' ' + tpl.title;
      if (/\bOA\b|oligomycin|antimycin/i.test(text)) bad('B53', 'generic', 'the preset names a compound: ' + (text.match(/\bOA\b|oligomycin|antimycin/i) || [])[0]);
      if (!/compound/i.test(text)) bad('B53', 'wording', 'the preset does not say "compound"');
      // an experiment made from it keeps the setup questions of the kinetic type and its plate
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      if (su.runMin !== 900 || su.intervalMin !== 5) bad('B53', 'setup', 'run ' + su.runMin + ' min / interval ' + su.intervalMin + ' min, expected 900 / 5');
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: presetBase(key), title: 'INV time course', code: 'INV_B53', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (!e) { bad('B53', 'create', 'no experiment was made'); return; }
      clean.push(e); openExp(e.id); tick('B53');
      if (e.type !== 'KD') bad('B53', 'type', 'the experiment is type ' + e.type + ', not KD');
      if (!e.plate) bad('B53', 'plate', 'no plate map on a Time Course');
      const en = (e.blocks || []).find(x => /Endurazine/.test(x.title || '')); if (en && en.waitMin !== 150) bad('B53', 'wait', 'Endurazine equilibration is ' + en.waitMin + ' min, expected 150');
    });

    // B56 — a step names what it uses: no bare "medium" or "buffer", and the LgBiT transfection is the lab's own numbers.
    if (run('B56')) await guard('B56', 'named reagents', async () => {
      const GEN = /^\s*((assay|culture|cell)\s+)?(medium|media|buffer|diluent)\s*$/i;
      const BARE = [/\b(?:assay|transfection)\s+medium\b/i, /\b(?:in|into|to|of|with)\s+(?:the\s+|a\s+)?(?:medium|media|buffer|diluent)\b/i, /\b(?:µL|mL)\s+(?:of\s+)?(?:medium|media|buffer|diluent)\b/i];
      const plain = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&micro;/g, 'µ').replace(/&[a-z0-9#]+;/gi, ' ').replace(/\s+/g, ' ');
      let n = 0;
      Object.keys(LB.data.presets).forEach(k => { const p = LB.data.presets[k];
        (p.blocks || []).forEach(b => { n++;
          let vals = {}; if (b.calc) { try { vals = calcValuesOf({ calc: b.calc }) || {}; } catch (e) {} }
          [['html', b.html], ['pub', b.pub]].forEach(([w, src]) => {
            const t = plain(String(src || '').replace(/\{\{c\.(\w+)\}\}/g, (m, x) => vals[x] != null ? String(vals[x]) : 'X').replace(/\{\{(\w+)\}\}/g, 'X'));
            BARE.forEach(re => { const m = t.match(re); if (m) bad('B56', p.name + ' / ' + b.title + ' ' + w, 'says "' + m[0] + '" - name the medium or buffer it means (' + t.slice(Math.max(0, m.index - 30), m.index + 50) + ')'); }); });
          if (b.calc && /^(reagent|spike|mixparts)$/.test(b.calc.kind) && b.calc.inputs && GEN.test(b.calc.inputs.diluent || '') && !(b.calc.kind === 'mixparts' && b.calc.inputs.cellLine))
            bad('B56', p.name + ' / ' + b.title, 'the diluent reads "' + b.calc.inputs.diluent + '", which names nothing'); }); });
      if (n < 20) bad('B56', 'scan', 'only ' + n + ' steps were looked at');
      // the LgBiT transfection, for the plates there are: mRNA + ViaScript in 4x their volume of ViaScript buffer, topped up to a tenth of the total, into the line's medium
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'KD_TIMECOURSE', tpl = LB.data.presets[key];
      const before = new Set(Object.keys(LB.data.experiments));
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: presetBase(key), title: 'INV transfection', code: 'INV_B56', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (!e) { bad('B56', 'create', 'no experiment was made'); return; }
      clean.push(e); openExp(e.id); tick('B56');
      const tx = (e.blocks || []).find(x => /LgBiT transfection/.test(x.title || '')); if (!tx) { bad('B56', 'step', 'no LgBiT transfection step'); return; }
      const say = b => plain(fillSetup(b.html, e.setup).replace(/\{\{c\.(\w+)\}\}/g, (m, x) => { const v = (calcValuesChained(b, e) || {})[x]; return v == null ? '??' + x : v; }));
      tx.calc.inputs.nPlates = 2; const two = say(tx);
      if (!(/Add 19\.97 µL LgBiT mRNA and 19\.97 µL ViaScript reagent to 160 µL of ViaScript buffer/.test(two) && /Dilute with 1,797 µL of ViaScript buffer and add to 17\.97 mL of DMEM \+ 10% FBS/.test(two) && /Aspirate the medium from the cells and add 100 µL of the mix per well/.test(two)))
        bad('B56', 'two plates', 'the two-plate step reads: ' + two);
      tx.calc.inputs.nPlates = 1; const one = say(tx);
      if (!(/9\.98 µL LgBiT mRNA/.test(one) && /to 79\.87 µL of ViaScript buffer/.test(one) && /8,986 µL of DMEM \+ 10% FBS/.test(one))) bad('B56', 'one plate', 'the one-plate step reads: ' + one);
      if (/\?\?/.test(one)) bad('B56', 'tokens', 'a value the step quotes was not answered: ' + one);
      // a run made before this wording keeps its numbers and takes the words
      tx.calc.inputs = { name: 'transfection medium', parts: 'LgBiT mRNA 1, ViaScript 1', diluent: 'medium', volPerWell: 100, format: '96', nPlates: 1, excess: 1.04, replace: true };
      const oldHtml = '<ol><li>Make {{c.total}} of {{c.name}} for {{c.wells}}: {{c.partsText}} in {{c.diluent}}.</li><li>Aspirate the wells; add {{c.perWell}} per well.</li></ol>';
      tx.html = oldHtml; tx.tpl = { title: tx.title, html: oldHtml, pub: '' }; tx.done = false;
      const en = (e.blocks || []).find(x => /Endurazine/.test(x.title || '')); if (en && en.calc) en.calc.inputs.diluent = 'assay medium';
      _calcKeysFromPresets(); _rewordFromPresets({});
      if (tx.calc.inputs.nPlates !== 1 || tx.calc.inputs.volPerWell !== 100 || tx.calc.inputs.excess !== 1.04) bad('B56', 'numbers', 'the run\'s own numbers changed: ' + JSON.stringify(tx.calc.inputs));
      if (!tx.calc.inputs.preBuffer || tx.calc.inputs.name === 'transfection medium') bad('B56', 'migration', 'a run made with the old labels did not take the new ones: ' + JSON.stringify(tx.calc.inputs));
      if (!/to 79\.87 µL of ViaScript buffer/.test(say(tx))) bad('B56', 'wording', 'a run made with the old wording was not brought up: ' + say(tx).slice(0, 120));
      if (en && en.calc && !/^CO₂-independent medium \+ 10% FBS$/.test(en.calc.inputs.diluent)) bad('B56', 'diluent', 'a run whose diluent read "assay medium" now reads "' + en.calc.inputs.diluent + '"');
      // a finished step in a finished run is a record, and still gets the words (Jon: "experimentos ya hechos y en marcha"), never the numbers
      tx.calc.inputs = { name: 'transfection medium', parts: 'LgBiT mRNA 1, ViaScript 1', diluent: 'medium', volPerWell: 100, format: '96', nPlates: 3, excess: 1.04, replace: true };
      tx.html = oldHtml; tx.tpl = { title: tx.title, html: oldHtml, pub: '' }; tx.done = true; e.status = 'done';
      if (en && en.calc) en.calc.inputs.diluent = 'assay medium';
      _calcKeysFromPresets(); _rewordFromPresets({});
      if (tx.calc.inputs.nPlates !== 3 || tx.calc.inputs.volPerWell !== 100 || tx.calc.inputs.excess !== 1.04) bad('B56', 'finished numbers', 'a finished run\'s numbers changed: ' + JSON.stringify(tx.calc.inputs));
      if (!/to 240 µL of ViaScript buffer/.test(say(tx))) bad('B56', 'finished wording', 'a finished run was not brought up to the new wording: ' + say(tx).slice(0, 120));
      if (en && en.calc && /assay medium/i.test(en.calc.inputs.diluent)) bad('B56', 'finished diluent', 'a finished run still reads "assay medium"');
      e.status = 'ongoing';
    });

    // B55 — SPARK NS time course: OA at t = 0, a PROTAC series at 3 h, read to 18 h, on one 96-well plate.
    if (run('B55')) await guard('B55', 'spark ns time course', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'KD_TC_SPARKNS', tpl = LB.data.presets[key], gen = LB.data.presets.KD_TIMECOURSE;
      if (!tpl || !gen) { bad('B55', 'preset', 'the SPARK NS time course (or the generic one it follows) is not in the notebook'); return; }
      if (presetBase(key) !== 'KD' || presetCodeTag(key) !== 'TC' || tpl.layout !== 'tcoa96') bad('B55', 'identity', 'type ' + presetBase(key) + ', tag ' + presetCodeTag(key) + ', layout ' + tpl.layout);
      // the same first three steps as the generic Time Course, then OA, a read, the PROTAC, a read
      const T = tpl.blocks.map(b => b.title).join(' | ');
      if (!/^Seeding \| LgBiT.*\| Endurazine medium \| Pre-read \+ OA addition \| Kinetic read . OA alone \| PROTAC addition at 3 h \| Kinetic read . after the PROTAC$/.test(T)) bad('B55', 'steps', 'the steps read ' + T);
      for (let i = 0; i < 3; i++) { const b = tpl.blocks[i], g = gen.blocks[i];
        if (b && g && ((b.dayOffset || 0) !== (g.dayOffset || 0) || (b.waitMin || 0) !== (g.waitMin || 0))) bad('B55', 'timing ' + b.title, 'day ' + b.dayOffset + ' wait ' + b.waitMin + ' vs ' + g.dayOffset + ' / ' + g.waitMin); }
      const oa = tpl.blocks.find(b => /OA alone/.test(b.title)); if (!oa || oa.waitMin !== 180) bad('B55', 'three hours', 'the read before the PROTAC waits ' + (oa && oa.waitMin) + ' min, expected 180');
      const su0 = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      if (su0.runMin !== 1080 || su0.intervalMin !== 5 || String(su0.format) !== '96' || +su0.nPlates !== 1) bad('B55', 'setup', 'run ' + su0.runMin + ' / ' + su0.intervalMin + ' min, format ' + su0.format + ', plates ' + su0.nPlates + ' (want 1080 = 3 h + 15 h, 5, 96, 1)');
      // the map, drawn from the setup
      const L = PLATE_LAYOUTS.find(x => x.id === 'tcoa96'); if (!L) { bad('B55', 'layout', 'no tcoa96 layout'); return; }
      const col = (id) => +id.slice(1), row = (id) => id.charCodeAt(0) - 65, pair = (id) => Math.floor((col(id) - 1) / 2);
      let p = L.build(su0);
      if (Object.keys(p.wells).length !== 96) bad('B55', 'wells', Object.keys(p.wells).length + ' wells, expected 96');
      if (p.types.length !== 6) bad('B55', 'types', p.types.length + ' well types, expected 6');
      const want = ['a0', 'a1', 'a2', 'p1', 'p2', 'p0'];   // none, high, low | high + PROTAC, low + PROTAC, none + PROTAC
      Object.entries(p.wells).forEach(([id, w]) => {
        if (w.typeId !== want[pair(id)]) bad('B55', 'pairs ' + id, 'well ' + id + ' is ' + w.typeId + ', expected ' + want[pair(id)]);
        const prot = col(id) >= 7;
        if (!prot && (w.compound || w.conc)) bad('B55', 'no protac ' + id, 'a well that takes the vehicle at 3 h carries ' + (w.compound || w.conc));
        if (prot && row(id) < 7 && !w.conc) bad('B55', 'series ' + id, 'a PROTAC well has no concentration'); });
      const A7 = p.wells.A7, G11 = p.wells.G11, H9 = p.wells.H9;
      if (!A7 || A7.conc !== '10 \u00b5M' || !G11 || G11.conc !== '13.7 nM' || !H9 || H9.label !== 'DMSO') bad('B55', 'series', 'A7 ' + (A7 && A7.conc) + ', G11 ' + (G11 && G11.conc) + ', H9 ' + (H9 && H9.label) + ' (want 10 \u00b5M, 13.7 nM, DMSO)');
      const E = p.edges || [], has = (side, a, b, re) => E.some(n => n.side === side && n.a === a && n.b === b && re.test(n.text));
      if (!has('t', 0, 5, /^Vehicle at 3 h$/) || !has('t', 6, 11, /^PROTAC at 3 h$/) || !has('t', 0, 11, /from t = 0/)) bad('B55', 'time labels', 'the 3 h and t = 0 are not named over their columns: ' + E.filter(n => n.side === 't' && n.b - n.a > 1).map(n => n.a + '-' + n.b + ' ' + n.text).join(' | '));
      const labs = ['No OA', '1 / 10', '0.1 / 1', '1 / 10', '0.1 / 1', 'No OA'];
      labs.forEach((t, i) => { if (!has('t', i * 2, i * 2 + 1, new RegExp('^' + t.replace(/[/.]/g, '\\$&') + '$'))) bad('B55', 'pair labels', 'columns ' + (i * 2 + 1) + '\u2013' + (i * 2 + 2) + ' are not labelled "' + t + '"'); });
      if (E.filter(n => n.side === 'r' && n.a === n.b).length !== 8) bad('B55', 'row labels', 'expected a concentration (or DMSO) beside each of the 8 rows');
      // a different series, a named PROTAC and another OA follow the setup
      p = L.build(Object.assign({}, su0, { topUM: 5, df: 2, nConc: 5, compounds: 'SNS-1', oligoHi: 2 }));
      if (p.wells.A7.conc !== '5 \u00b5M' || p.wells.E7.conc !== '313 nM' || p.wells.F7.label !== 'DMSO' || p.wells.G7 || p.wells.H11) bad('B55', 'setup follows', 'A7 ' + p.wells.A7.conc + ', E7 ' + p.wells.E7.conc + ', F7 ' + (p.wells.F7 && p.wells.F7.label) + ', G7 ' + JSON.stringify(p.wells.G7));
      if (p.wells.A7.compound !== 'SNS-1') bad('B55', 'name', 'the PROTAC on the plate is ' + p.wells.A7.compound + ', not the one listed');
      if (!p.types.some(t => /2 \/ 10/.test(t.name)) || !(p.edges || []).some(n => /^2 \/ 10$/.test(n.text))) bad('B55', 'oa follows', 'oligomycin 2 did not reach the types and the labels');
      // an experiment made from it: one 96-well plate; every well takes the OA, only the PROTAC wells take the PROTAC
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: presetBase(key), title: 'INV spark ns tc', code: 'INV_B55', setup: su0, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (!e) { bad('B55', 'create', 'no experiment was made'); return; }
      clean.push(e); openExp(e.id); tick('B55');
      if (!e.plate || Object.keys(e.plate.wells).length !== 96 || !(e.plate.edges || []).length) bad('B55', 'plate', 'the experiment has no 96-well map with its labels');
      const nw = (re) => { const b = (e.blocks || []).find(x => re.test(x.title)); return b && b.calc && b.calc.inputs && b.calc.inputs.nWells; };
      if (nw(/OA addition/) !== 96) bad('B55', 'OA wells', 'the OA goes into ' + nw(/OA addition/) + ' wells, expected all 96');
      if (nw(/PROTAC addition/) !== 42) bad('B55', 'PROTAC wells', 'the PROTAC series is counted for ' + nw(/PROTAC addition/) + ' wells, expected 42 (7 rows \u00d7 6 columns)');
      if (nw(/Endurazine/) !== 96) bad('B55', 'wells', 'Endurazine is made for ' + nw(/Endurazine/) + ' wells, expected 96');
      const txt = document.body.innerText; if (/\{\{[^}]*\}\}/.test(txt)) bad('B55', 'tokens', 'an unfilled token on the page: ' + (txt.match(/\{\{[^}]*\}\}/) || [])[0]);
    });

    // B60 — SPARK NS, OA scenarios 1-6: DELE1-HiBiT by hand on 96-well plates, rows A and H empty, a multiplex read.
    if (run('B60')) await guard('B60', 'spark ns oa scenarios', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const day = (e, re) => { const b = e.blocks.find(x => re.test(x.title)); return b ? +b.date.slice(8) - +e.startDate.slice(8) : null; };
      const WANT = {   // [step titles in order, day of each, well volume the PROTAC goes onto]
        1: [['Cell seeding', 'PROTAC addition', 'AFC substrate|AFC viability reagent', 'HiBiT Lytic + read'], [0, 1, 1, 1], 90],
        2: [['Cell seeding', 'PROTAC addition', 'AFC viability reagent', 'HiBiT Lytic + read'], [0, 1, 2, 2], 90],
        3: [['Cell seeding', 'OA addition (3 h before the PROTAC)', 'PROTAC addition', 'AFC viability reagent', 'HiBiT Lytic + read'], [0, 1, 1, 1, 1], 100],
        4: [['Cell seeding', 'OA addition (straight after seeding)', 'PROTAC addition', 'AFC viability reagent', 'HiBiT Lytic + read'], [0, 0, 1, 1, 1], 100],
        5: [['Cell seeding', 'OA addition (straight after seeding)', 'PROTAC addition', 'AFC viability reagent', 'HiBiT Lytic + read'], [0, 0, 0, 1, 1], 100],
        6: [['Cell seeding', 'OA addition (straight after seeding)', 'Remove the OA', 'PROTAC addition', 'AFC viability reagent', 'HiBiT Lytic + read'], [0, 0, 1, 1, 1, 1], 90] };
      for (const n of [1, 2, 3, 4, 5, 6]) {
        const key = 'HB_SPARK_SC' + n, tpl = LB.data.presets[key];
        if (!tpl) { bad('B60', key, 'the preset is not in the notebook'); continue; }
        if (presetBase(key) !== 'HB' || tpl.layout !== 'drbands') bad('B60', key + ' identity', 'type ' + presetBase(key) + ', layout ' + tpl.layout);
        const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})), { compounds: 'G3\nG4\nG5\nG6\nG7\nG8' });
        const before = new Set(Object.keys(LB.data.experiments));
        buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'HB', title: 'INV sc' + n, code: 'INV_B60_' + n, setup: su, plate: true });
        const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (!e) { bad('B60', key, 'no experiment was made'); continue; }
        clean.push(e); tick('B60');
        const [titles, days, wv] = WANT[n];
        const got = e.blocks.map(b => b.title);
        titles.forEach((t, i) => { if (!new RegExp('^(' + t.replace(/[()+]/g, '\\$&') + ')$').test(got[i] || '')) bad('B60', key + ' steps', 'step ' + (i + 1) + ' is "' + got[i] + '", expected "' + t + '"'); });
        if (got.length !== titles.length) bad('B60', key + ' steps', got.length + ' steps, expected ' + titles.length + ': ' + got.join(' | '));
        e.blocks.forEach((b, i) => { const d = +b.date.slice(8) - +e.startDate.slice(8); if (d !== days[i]) bad('B60', key + ' days', '"' + b.title + '" is on day ' + d + ', expected ' + days[i]); });
        const pr = e.blocks.find(b => /PROTAC addition/.test(b.title)), I = pr && pr.calc.inputs;
        if (!I || +I.wellVolUL !== wv) bad('B60', key + ' volume', 'the PROTAC goes onto ' + (I && I.wellVolUL) + ' µL, expected ' + wv + ' (' + (wv === 100 ? '90 cells + 10 OA → 11.11 µL' : '90 µL → 10 µL') + ')');
        if (!I || pr.calc.kind !== 'spike' || !I.series || I.foldX !== 10) bad('B60', key + ' module', 'the PROTAC is not the usual manual addition from 10x: ' + (pr && pr.calc.kind) + ' ' + JSON.stringify(I));
        const st = pr && (calcValuesOf(pr, e) || {}).seriesText;
        if (!/11 concentrations, 3-fold from 20 µM/.test(st || '')) bad('B60', key + ' series', 'the step does not read the series off the plate: ' + st);
        // two plates of three compounds, rows A and H empty, DMSO in column 12
        const pl = [e.plate].concat(e.morePlates || []); if (pl.length !== 2) { bad('B60', key + ' plates', pl.length + ' plates, expected 2'); continue; }
        pl.forEach((p, k) => {
          const ids = Object.keys(p.wells), row = id => id.charCodeAt(0) - 65, col = id => +id.slice(1);
          if (ids.length !== 72) bad('B60', key + ' plate ' + (k + 1), ids.length + ' wells, expected 72 (rows B–G × 12)');
          if (ids.some(id => row(id) === 0 || row(id) === 7)) bad('B60', key + ' edge ' + (k + 1), 'rows A and H are not empty: ' + ids.filter(id => row(id) === 0 || row(id) === 7).slice(0, 3).join(', '));
          ids.forEach(id => { const w = p.wells[id]; if ((col(id) === 12) !== (w.typeId === 'dmso')) bad('B60', key + ' DMSO ' + id, 'column 12 must be the DMSO and nothing else is'); });
          const want = ['G3', 'G4', 'G5', 'G6', 'G7', 'G8'].slice(k * 3, k * 3 + 3);
          [['B1', want[0]], ['C11', want[0]], ['D1', want[1]], ['E12', want[1]], ['F1', want[2]], ['G11', want[2]]].forEach(([id, c]) => { if (!p.wells[id] || p.wells[id].compound !== c) bad('B60', key + ' compounds', 'plate ' + (k + 1) + ' ' + id + ' holds ' + (p.wells[id] && p.wells[id].compound) + ', expected ' + c); });
          if (!p.wells.B1 || p.wells.B1.conc !== '20 µM' || !p.wells.B11 || p.wells.B11.conc !== '339 pM') bad('B60', key + ' series on the plate', 'B1 ' + (p.wells.B1 && p.wells.B1.conc) + ', B11 ' + (p.wells.B11 && p.wells.B11.conc) + ' (want 20 µM, 339 pM)'); });
        const nw = re => { const b = e.blocks.find(x => re.test(x.title)); return b && b.calc && b.calc.inputs && b.calc.inputs.nWells; };
        if (nw(/Cell seeding/) !== 144 || nw(/AFC/) !== 144 || (n >= 3 && nw(/OA addition/) !== 144)) bad('B60', key + ' wells', 'seeding ' + nw(/Cell seeding/) + ', AFC ' + nw(/AFC/) + ', OA ' + nw(/OA addition/) + ' — expected the 144 wells of the two plates');
        openExp(e.id); await sleep(60);
        const txt = document.body.innerText; if (/\{\{[^}]*\}\}/.test(txt)) bad('B60', key + ' tokens', 'an unfilled token on the page: ' + (txt.match(/\{\{[^}]*\}\}/) || [])[0]);
      }
      // the other layouts are not touched: outer rows off keeps four bands from A and no extra plates
      const L = PLATE_LAYOUTS.find(x => x.id === 'drbands'), o = { format: '96', topConc: 20000, df: 3, nPoints: 11, nReps: 2, compounds: 'a\nb\nc\nd\ne' };
      const p0 = L.build(o); if (Object.keys(p0.wells).length !== 96 || !p0.wells.A1 || !p0.wells.H12) bad('B60', 'edge off', 'with the outer rows on, the bands no longer fill rows A–H');
      if ((L.more(o) || []).length) bad('B60', 'edge off', 'a plate without edgeRows drew more plates (CTG "# plates" is copies per readout)');
      if (compoundsPerPlate({ format: '96', nPoints: 11, nReps: 2 }) !== 4 || compoundsPerPlate({ format: '96', nPoints: 11, nReps: 2, edgeRows: 1 }) !== 3) bad('B60', 'per plate', 'a 96-well plate holds 4 compounds in duplicate, 3 with rows A and H empty');
    });

    // B70 — every compound addition a shipped design makes is the manual addition block (`spike`), never the serial-dilution
    // calculator (Jon, 2026-11-26: "todas las adiciones de compuesto son con el bloque de manual addition que usamos siempre").
    if (run('B70')) await guard('B70', 'manual addition only', async () => {
      const seeds = Object.assign({}, PRESET_SEED, EXTRA_PRESET_SEED);
      Object.keys(seeds).forEach(k => ((seeds[k] || {}).blocks || []).forEach(b => { tick('B70');
        if (b.calc && b.calc.kind === 'serial') bad('B70', k, '"' + b.title + '" uses the serial-dilution calculator'); }));
    });

    // B73 — a step's words say where its table is without a direction (the calculator's table is drawn ABOVE the step text, so "the table below"
    // sent the reader the wrong way), and a reagent's calculator name is the reagent: its 10x strength goes in the step, never in the name,
    // which the heading repeats as if it were the final concentration ("at 40 µM Digitonin 500 µg/mL").
    if (run('B73')) await guard('B73', 'table words', async () => {
      const seeds = Object.assign({}, PRESET_SEED, EXTRA_PRESET_SEED);
      Object.keys(seeds).forEach(k => ((seeds[k] || {}).blocks || []).forEach(b => { tick('B73');
        if (/in the table below/i.test(b.html || '')) bad('B73', k, '"' + b.title + '" says "the table below"; the table is above the step text');
        if (b.calc && b.calc.inputs && /\d\s*µg\/mL/.test(String(b.calc.inputs.name || ''))) bad('B73', k, '"' + b.title + '" names its reagent "' + b.calc.inputs.name + '": the strength belongs in the step text'); }));
    });

    // B74 — the explanatory paragraphs under a recipe ("Why these numbers") are gone: every calculator, in each mode that used to write one,
    // gives its table and its warnings only.
    if (run('B74')) await guard('B74', 'no why-notes', async () => {
      const BAD = /cc-note|cc-rule|cc-fold|cc-why|Why these numbers/;
      const one = (where, kind, over) => { tick('B74'); let h = ''; try { h = CALC_KINDS[kind].compute(Object.assign(calcDefaults(kind), over || {}), {}) || ''; } catch (e) { bad('B74', where, 'compute threw: ' + e.message); return; }
        if (BAD.test(h)) bad('B74', where, 'the recipe still carries an explanatory note'); };
      Object.keys(CALC_KINDS).forEach(k => one(k, k));
      one('spike series', 'spike', { wellVolUL: 100, foldX: 10, finalUM: 1, stockUM: 10000, nWells: 24, series: true });
      one('spike straight to the wells', 'spike', { wellVolUL: 100, foldX: 10, finalUM: 1, stockUM: 10, nWells: 24 });
      one('serial', 'serial', { topFinalNM: 1000, foldX: 10, df: 3, nPoints: 8, volPerPoint: 100, stockUM: 10000, nCompounds: 2, wellVolUL: 90 });
      one('nbtx into the cells', 'nbtx', { intoCells: true, ctlInWell: true });
      one('nbtx', 'nbtx', {});
      one('dilution per well', 'reagent', { perWellUL: 25, nWells: 24, excess: 1.1, wellVolUL: 75 });
      if (/cc-note|cc-rule|cc-why|cc-fold/.test(document.documentElement.outerHTML.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ''))) bad('B74', 'page', 'a note, rule or fold is on the page');
    });

    // B75 — a compound addition says the compounds are added from the 10x in the assay medium, and nothing about the tubes: Jon makes the
    // series in DMSO and the 10x from it himself (2026-12-12, after a NanoBRET step told him to make three tubes from the stock).
    if (run('B75')) await guard('B75', 'added from 10x', async () => {
      const TUBES = /Prepare each (?:concentration|condition|compound)|one tube per (?:compound|concentration)|\{\{c\.seriesText\}\}|10.? ?tubes|\btube [123]\b|3-fold each|DMSO medium/i;
      const plain = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&micro;/g, 'µ').replace(/&[a-z0-9#]+;/gi, ' ').replace(/\s+/g, ' ');
      let n = 0;
      Object.keys(LB.data.presets).forEach(k => { const p = LB.data.presets[k];
        (p.blocks || []).forEach(b => { if (!b.calc || b.calc.kind !== 'spike') return; n++; tick('B75');
          const m = String(b.html || '').match(TUBES); if (m) bad('B75', p.name + ' / ' + b.title, 'says how to make the 10x ("' + m[0] + '"): ' + plain(b.html).slice(Math.max(0, plain(b.html).indexOf(m[0]) - 20), 140));
          if (b.calc.inputs && b.calc.inputs.series && !(String(b.html || '').match(/<li>[\s\S]*?<\/li>/g) || []).some(li => /\{\{c\.addUL\}\}/.test(li) && /\{\{c\.fold\}\}/.test(li) && /\{\{c\.diluent\}\}/.test(li)))
            bad('B75', p.name + ' / ' + b.title, 'a series step does not say the compounds are added at {{c.fold}} in {{c.diluent}}: ' + plain(b.html).slice(0, 160)); }); });
      if (n < 10) bad('B75', 'scan', 'only ' + n + ' spike steps were looked at');
      // runs already made: the old words of each shape become the new ones, in a step still to be done, and only there
      const OLD = [
        '<ol><li>Prepare each concentration at {{c.fold}} in {{c.diluent}}, one tube per concentration, as on the plate map. {{c.seriesText}}</li><li>Add {{c.addUL}} of the {{c.fold}} to each treated well ({{c.wellVol}} already in the well &rarr; {{c.newVol}}); do not aspirate.</li></ol>',
        '<ol><li>Prepare each concentration at {{c.fold}} in {{c.diluent}}, as on the plate map. {{c.seriesText}}</li><li>Pre-read the plate (normalisation).</li><li>Add {{c.addUL}} of the {{c.fold}} to each well ({{c.wellVol}} already in the well &rarr; {{c.newVol}}); do not aspirate.</li></ol>',
        '<ol><li>Prepare each concentration at {{c.fold}} in {{c.diluent}}: 8 concentrations, 3-fold from 10 &micro;M, one tube per compound and concentration, as on the plate map.</li><li>Add {{c.addUL}} of the {{c.fold}} to each compound well ({{c.wellVol}} already in the well &rarr; {{c.newVol}}); do not aspirate.</li></ol>',
        '<ol><li>Serially dilute the compounds as {{c.stockFold}} stocks in DMSO.</li><li>Dilute each stock {{c.preDil}} in {{c.diluent}} to make the {{c.fold}}.</li><li>Add {{c.addUL}} of the {{c.fold}} to each of the {{c.nWells}} ({{c.wellVol}} already in the well &rarr; {{c.newVol}}); do not aspirate.</li></ol>',
        '<ol><li>Prepare each compound (G4, G7) at each final concentration (20, 10, 1 &micro;M) at {{c.fold}} in {{c.diluent}}, one tube per compound and concentration, as on the plate map.</li><li>Add {{c.addUL}} of the {{c.fold}} to each compound well ({{c.wellVol}} already in the well &rarr; {{c.newVol}}); do not aspirate.</li></ol>'];
      const mk = (html, over) => Object.assign({ id: 'x' + Math.random(), title: 'Compound addition', html, tpl: { title: 'Compound addition', html, pub: '' }, calc: { kind: 'spike', inputs: { series: true } } }, over || {});
      const e = { id: 'inv_b75', status: 'planned', setup: {}, blocks: [].concat(OLD.map(h => mk(h)), [mk(OLD[0], { stepDone: { 0: true } }), mk(OLD[0], { done: true }), mk(OLD[0], { tpl: { title: 'Compound addition', html: OLD[0], pub: '', own: true } })]) };
      LB.data.experiments.inv_b75 = e;
      try { _cmpdWords();
        e.blocks.slice(0, 5).forEach((b, i) => { tick('B75');
          if (/Prepare each|one tube|Serially dilute/.test(b.html) || /Prepare each|one tube|Serially dilute/.test(b.tpl.html)) bad('B75', 'old words ' + i, 'the step still says how to make the 10x: ' + plain(b.html));
          if (!/Add \{\{c\.addUL\}\} of the \{\{c\.fold\}\} compounds \([^)]*\{\{c\.diluent\}\}\) to each/.test(b.html)) bad('B75', 'new words ' + i, 'the step does not say the compounds come at {{c.fold}} in {{c.diluent}}: ' + b.html); });
        if (!/\(G4, G7 at 20, 10, 1 µM, in \{\{c\.diluent\}\}\)|\(G4, G7 at 20, 10, 1 &micro;M, in \{\{c\.diluent\}\}\)/.test(e.blocks[4].html)) bad('B75', 'pair step', 'the compounds and concentrations were lost: ' + e.blocks[4].html);
        e.blocks.slice(5).forEach((b, i) => { tick('B75'); if (b.html !== OLD[0]) bad('B75', 'kept ' + ['ticked', 'done', 'own'][i], 'a ' + ['ticked step', 'done step', 'step the person wrote'][i] + ' was reworded'); });
      } finally { delete LB.data.experiments.inv_b75; }
    });

    // B76 — the FuGENE HD step says "straight into the liquid" and nothing about the tube wall, in every preset and every run still to be done.
    if (run('B76')) await guard('B76', 'fugene one wording', async () => {
      const WALL = /tube wall/i;
      let n = 0;
      Object.keys(LB.data.presets).forEach(k => { const p = LB.data.presets[k];
        (p.blocks || []).forEach(b => { if (!/FuGENE HD/.test(String(b.html || ''))) return; n++; tick('B76');
          if (WALL.test(b.html)) bad('B76', p.name + ' / ' + b.title, 'still says "tube wall": ' + String(b.html).replace(/<[^>]+>/g, ' ').slice(0, 200)); }); });
      if (n < 5) bad('B76', 'scan', 'only ' + n + ' FuGENE steps were looked at');
      const OLD = '<ol><li>Add the FuGENE HD straight into the liquid, not down the tube wall &mdash; 3:1 on the DNA, 25.74 &micro;L in all. Mix gently; do not vortex.</li></ol>';
      const NEW = '<ol><li>Add the FuGENE HD straight into the liquid &mdash; 3:1 on the DNA, 25.74 &micro;L in all. Mix gently; do not vortex.</li></ol>';
      const mk = (over) => Object.assign({ id: 'x' + Math.random(), title: 'Transfection mix', html: OLD, tpl: { title: 'Transfection mix', html: OLD, pub: '' } }, over || {});
      const e = { id: 'inv_b76', status: 'planned', setup: {}, blocks: [mk(), mk({ stepDone: { 0: true } }), mk({ done: true }), mk({ tpl: { title: 'Transfection mix', html: OLD, pub: '', own: true } })] };
      const fin = { id: 'inv_b76_done', status: 'done', setup: {}, blocks: [mk()] };
      LB.data.experiments.inv_b76 = e; LB.data.experiments.inv_b76_done = fin;
      try { _fugeneWords(); tick('B76');
        if (e.blocks[0].html !== NEW || e.blocks[0].tpl.html !== NEW) bad('B76', 'to do', 'a step still to be done kept the clause: ' + e.blocks[0].html);
        ['ticked', 'done', 'own'].forEach((w, i) => { tick('B76'); if (e.blocks[i + 1].html !== OLD) bad('B76', 'kept ' + w, 'a ' + w + ' step was reworded'); });
        if (fin.blocks[0].html !== OLD) bad('B76', 'kept finished run', 'a finished run was reworded');
        _fugeneWords(); if (e.blocks[0].html !== NEW) bad('B76', 'idempotent', 'a second pass changed the step');
      } finally { delete LB.data.experiments.inv_b76; delete LB.data.experiments.inv_b76_done; }
    });

    // B77 — a sentence is text, not a chip; and the biosensor with the mix spiked into the cells reads every number off its calculators.
    if (run('B77')) await guard('B77', 'mix in the cells', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      // 1. a value that is a whole sentence is drawn without the chip's box and weight; a number keeps both
      const holder = document.createElement('div'); holder.className = 'rt'; document.body.appendChild(holder);
      const probe = k => { holder.innerHTML = '<span class="cv" contenteditable="false" data-c="' + k + '">x</span>'; const cs = getComputedStyle(holder.firstChild); return { bg: cs.backgroundColor, fw: +cs.fontWeight }; };
      const clear = bg => bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent';
      try {
        tick('B77'); const num = probe('dnaUL');
        if (clear(num.bg) || num.fw < 600) bad('B77', 'a number', 'a number is no longer a chip: ' + JSON.stringify(num));
        // every sentence a calculator hands over, over every preset the notebook has
        const sentences = {}; let built = 0;
        for (const key of Object.keys(LB.data.presets)) { const tpl = LB.data.presets[key]; if (!tpl || !(tpl.blocks || []).some(b => b.calc)) continue;
          const before = new Set(Object.keys(LB.data.experiments));
          try { const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
            buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: presetBase(key), title: 'INV b77', code: 'INV_B77', setup: su, plate: true }); } catch (e) { continue; }
          const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (!e) continue; clean.push(e); built++;
          (e.blocks || []).forEach(b => { const v = b.calc && calcValuesOf(b, e); if (!v) return;
            Object.keys(v).forEach(k => { const t = String(v[k] == null ? '' : v[k]).replace(/<[^>]*>/g, ' ').trim(); if (t.split(/\s+/).length >= 6 && /[.]$/.test(t) && !/^<(ul|table|img)/.test(String(v[k]))) sentences[k] = t.slice(0, 70); }); }); }
        if (built < 10) bad('B77', 'scan', 'only ' + built + ' presets were built');
        Object.keys(sentences).forEach(k => { tick('B77'); const c = probe(k); if (!clear(c.bg) || c.fw >= 600) bad('B77', 'sentence ' + k, '"' + sentences[k] + '" is drawn as a chip: ' + JSON.stringify(c)); });
        if (!sentences.untrNote) bad('B77', 'scan', 'the untransfected note was not found among the sentences');
      } finally { holder.remove(); }
      // 2. the biosensor with the mix in the cells
      const key = 'NB_BIO_CELLS96', tpl = LB.data.presets[key];
      if (!tpl) { bad('B77', key, 'the preset is not in the notebook'); return; }
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-12-14', type: 'NB', title: 'INV cells', code: 'INV_B77B', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (!e) { bad('B77', key, 'no experiment was made'); return; }
      clean.push(e); tick('B77');
      const mixB = e.blocks.find(b => b.calc && b.calc.kind === 'rtxmix'), susB = e.blocks.find(b => b.calc && b.calc.kind === 'nbsusp'), seedB = e.blocks.find(b => /^Seed/.test(b.title));
      if (!mixB || !susB || !seedB) { bad('B77', 'steps', e.blocks.map(b => b.title).join(' | ')); return; }
      if (e.blocks.indexOf(mixB) > e.blocks.indexOf(susB) || e.blocks.indexOf(susB) > e.blocks.indexOf(seedB)) bad('B77', 'order', 'mix, suspension, seeding: ' + e.blocks.map(b => b.title).join(' | '));
      if (!mixB.calc.inputs.intoCells || !susB.calc.inputs.withMix) bad('B77', 'flags', 'the mix is not spiked into the cells');
      const nu = plateConditionCounts(e).untr; if (!(nu > 0)) bad('B77', 'plate', 'the plate has no untransfected wells');
      const plain = b => String(fillCalcText(b.html, b, e)); const V = calcValuesChained(susB, e), W = calcValuesChained(seedB, e);
      [mixB, susB, seedB].forEach(b => { tick('B77'); const t = plain(b); if (/\{\{|—/.test(t)) bad('B77', b.title, 'a number did not resolve: ' + t.replace(/<[^>]+>/g, ' ').slice(0, 200)); });
      if (!/^750 µL/.test(V.untrUL)) bad('B77', 'untransfected cells', 'set aside ' + V.untrUL + ', expected 750 µL');
      const num = s => +String(s).replace(/[^\d.]/g, ' ').trim().split(/\s+/)[0].replace(/,/g, '');
      const mi = mixB.calc.inputs, si = susB.calc.inputs;
      const mix = (+mi.dispenseUL) * (+mi.nWells) * (+mi.excess), cellsT = (+mi.nWells) * (+si.volPerWell) * (+si.excess);
      if (Math.abs(num(V.mixUL.replace(/,/g, '')) - mix) > 0.5) bad('B77', 'mix', 'the mix added is ' + V.mixUL + ', the master mix is ' + mix + ' µL');
      if (Math.abs(num(V.cellsT.replace(/,/g, '')) - cellsT) > 0.5) bad('B77', 'cells', 'the cells for the mix are ' + V.cellsT + ', expected ' + cellsT + ' µL');
      const perWell = (+mi.dispenseUL) + (+si.volPerWell);
      const plus = mix + cellsT - (+si.nMinus) * perWell, lig = plus * (+si.finalNM / 1000) / (+si.stockUM);
      if (Math.abs(num(V.volPlus.replace(/,/g, '')) - plus) > 0.5 && !/mL/.test(V.volPlus)) bad('B77', 'cells left', 'after the − ligand wells ' + V.volPlus + ' is left, expected ' + plus + ' µL');
      if (Math.abs(num(V.ligUL) - lig) > 0.01) bad('B77', 'ligand', 'ligand ' + V.ligUL + ', expected ' + lig.toFixed(2) + ' µL');
      if (!/^\d+ µL/.test(V.volWell) || num(V.volWell) !== perWell) bad('B77', 'per well', 'a well gets ' + V.volWell + ', expected ' + perWell + ' µL');
      // the no-ligand wells are seeded before the ligand goes in, and the untransfected after
      const st = plain(seedB).replace(/<[^>]+>/g, ' '), iM = st.search(/without ligand/), iL = st.search(/ligand \(/), iU = st.search(/untransfected cells into/);
      if (!(iM >= 0 && iL > iM && iU > iL)) bad('B77', 'order of seeding', 'the −ligand wells, then the ligand, then the untransfected: ' + st.slice(0, 300));
      // a tube too small for the untransfected wells says so in the recipe
      const rc = String(CALC_KINDS.nbsusp.compute(Object.assign({}, CALC_KINDS.nbsusp.defaults, si, { untrUL: 100 }), { exp: e, block: susB }));
      if (!/short by/.test(rc)) bad('B77', 'short tube', 'a tube of 100 µL for ' + nu + ' wells is not flagged');
    });

    // B78 — MG132 as a library step: the NanoBRET presets' own step (same calculator, same words), and the steps after it read the volume it leaves.
    if (run('B78')) await guard('B78', 'MG132 library step', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_BIO_CELLS96', tpl = LB.data.presets[key];
      if (!tpl) { bad('B78', key, 'the preset is not in the notebook'); return; }
      const lib = libSpec('lib:mg132'); tick('B78');
      if (!lib) { bad('B78', 'library', 'lib:mg132 is not in the step library'); return; }
      if (!modCats().some(c => c.ids.indexOf('lib:mg132') >= 0)) bad('B78', 'shelf', 'lib:mg132 is on no shelf of the step picker');
      const own = tpl.blocks.find(b => /^MG132 pre-treatment/.test(b.title));
      if (!own) { bad('B78', 'preset', 'the preset has no MG132 step to compare with'); return; }
      const keep = ['name', 'foldX', 'finalUM', 'stockUM', 'excess', 'diluent'];
      keep.forEach(k => { if (JSON.stringify(lib.inputs[k]) !== JSON.stringify(own.calc.inputs[k])) bad('B78', 'inputs ' + k, 'library ' + JSON.stringify(lib.inputs[k]) + ' vs preset ' + JSON.stringify(own.calc.inputs[k])); });
      if (lib.html !== own.html || lib.calc !== 'spike' || (+lib.w) !== (+(own.waitMin != null ? own.waitMin : own.w))) bad('B78', 'same step', 'the library step is not the preset step (words, calculator or the hour)');
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})), { mg132: false });
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-12-14', type: 'NB', title: 'INV mg132', code: 'INV_B78', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (!e) { bad('B78', key, 'no experiment was made'); return; }
      clean.push(e); SEL.page = e.id;
      const at = e.blocks.findIndex(b => /^Test compounds/.test(b.title)); if (at < 0) { bad('B78', 'compounds', 'no compound step'); return; }
      const v0 = +e.blocks[at].calc.inputs.wellVolUL, r0 = e.blocks.find(b => b.calc && b.calc.kind === 'reagent' && /substrate/i.test(b.calc.inputs.name || '')), r0v = r0 ? +r0.calc.inputs.wellVolUL : 0;
      _libInsert('lib:mg132', at);
      const m = e.blocks[at]; tick('B78');
      if (!/^MG132 pre-treatment/.test(m.title) || !m.calc || m.calc.kind !== 'spike' || m.calc.inputs.name !== 'MG132') { bad('B78', 'inserted', 'inserted as ' + m.title + ' / ' + JSON.stringify(m.calc && m.calc.kind)); return; }
      if (+m.calc.inputs.wellVolUL !== v0) bad('B78', 'starts from', 'MG132 goes onto ' + m.calc.inputs.wellVolUL + ' µL, the compounds were going onto ' + v0);
      const V = calcValuesChained(m, e), add = v0 / 9;
      if (Math.abs(parseFloat(V.addUL) - add) > 0.06 || !/10 µM/.test(V.finalConc) || !/10 mM/.test(V.stockConc)) bad('B78', 'numbers', 'add ' + V.addUL + ' (expected ' + add.toFixed(1) + ' µL), final ' + V.finalConc + ', stock ' + V.stockConc);
      if (!(+m.waitMin >= 60)) bad('B78', 'hour', 'no hour on the cells before the compounds');
      const c = e.blocks[at + 1], newV = v0 + add;
      if (Math.abs(+c.calc.inputs.wellVolUL - newV) > 0.2) bad('B78', 'compounds follow', 'the compounds go onto ' + c.calc.inputs.wellVolUL + ' µL, expected ' + newV.toFixed(1));
      const r1 = e.blocks.find(b => b.calc && b.calc.kind === 'reagent' && /substrate/i.test(b.calc.inputs.name || ''));
      if (r0 && r1 && !(+r1.calc.inputs.wellVolUL > r0v)) bad('B78', 'read follows', 'the read still starts from ' + r1.calc.inputs.wellVolUL + ' µL (was ' + r0v + ')');
      // a step the user added is not the preset's: the setup saying no does not take it out at the next load
      _gatesFromSetup();
      if (!e.blocks.some(b => b === m)) bad('B78', 'load pass', 'the load pass took a hand-added MG132 step out because the setup says no');
    });

    // B61 — SC3 + ISRIB: the same screen with the series running down the rows, two plates carrying the same compounds, ISRIB on one of them.
    if (run('B61')) await guard('B61', 'spark isrib', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'HB_SPARK_SC3_ISRIB', tpl = LB.data.presets[key];
      if (!tpl) { bad('B61', key, 'the preset is not in the notebook'); return; }
      if (presetBase(key) !== 'HB' || tpl.layout !== 'drcols') bad('B61', 'identity', 'type ' + presetBase(key) + ', layout ' + tpl.layout);
      const CMP = ['G3', 'G4', 'G5', 'G6', 'G7', 'G8'];
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})), { compounds: CMP.join('\n') });
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-11-15', type: 'HB', title: 'INV isrib', code: 'INV_B61', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (!e) { bad('B61', key, 'no experiment was made'); return; }
      clean.push(e); tick('B61');
      // the steps, their days and the two waits
      const WANT = [['Cell seeding', 0], ['ISRIB addition (plate 2 only)', 0], ['OA medium for plate 1', 1], ['ISRIB + OA medium for plate 2', 1], ['Fresh medium with OA (2 h before the PROTAC)', 1], ['PROTAC addition', 1], ['AFC viability reagent', 1], ['HiBiT Lytic + read', 1]];
      if (e.blocks.length !== WANT.length) bad('B61', 'steps', e.blocks.length + ' steps: ' + e.blocks.map(b => b.title).join(' | '));
      WANT.forEach(([t, d], i) => { const b = e.blocks[i]; if (!b) return;
        if (b.title !== t) bad('B61', 'step ' + (i + 1), '"' + b.title + '", expected "' + t + '"');
        else if (+b.date.slice(8) - +e.startDate.slice(8) !== d) bad('B61', 'day', '"' + t + '" is on day ' + (+b.date.slice(8) - +e.startDate.slice(8)) + ', expected ' + d); });
      const by = re => e.blocks.find(b => re.test(b.title));
      if ((by(/Fresh medium/) || {}).waitMin !== 120) bad('B61', 'OA wait', 'OA alone for ' + (by(/Fresh medium/) || {}).waitMin + ' min, expected 120 (Jon: 2 h of OA)');
      if ((by(/^PROTAC/) || {}).waitMin !== 360) bad('B61', 'PROTAC wait', 'the PROTAC is on for ' + (by(/^PROTAC/) || {}).waitMin + ' min, expected 360');
      // ISRIB: plate 2 only (96 wells, not the 192 the map has), 10x, 0.3 uM final from the 10 mM stock, and the number is the run's own
      const ib = by(/ISRIB/), Ii = ib && ib.calc.inputs;
      if (!Ii || Ii.nWells !== 96 || !(ib.calc.own && ib.calc.own.nWells)) bad('B61', 'ISRIB wells', 'ISRIB goes into ' + (Ii && Ii.nWells) + ' wells, expected plate 2 alone (96)');
      if (!Ii || Ii.foldX !== 10 || Math.abs(Ii.finalUM - 0.3) > 1e-9 || Ii.stockUM !== 10000 || Ii.wellVolUL !== 90) bad('B61', 'ISRIB', JSON.stringify(Ii));
      // the OA medium (Jon, 2026-11-16: oligomycin 6.3 mM, antimycin A 50 mM, finals 1 and 10 uM): one tube a plate, 96 x 90 x 1.1 = 9,504 uL,
      // the uL worked out from stock and final (1:6300 and 1:5000), plate 2's tube carrying the ISRIB too (10 mM -> 0.3 uM, taken as a dilution)
      const m1 = by(/^OA medium for plate 1/), m2 = by(/^ISRIB \+ OA medium/);
      const ulOf = (b, name) => { const M = _mixParts(Object.assign({}, CALC_KINDS.mixparts.defaults, b.calc.inputs)); const q = M.parts.find(x => x.name === name); return { M, q }; };
      if (!m1 || !m2) bad('B61', 'OA media', 'the two media steps are missing');
      else {
        const a = ulOf(m1, 'Oligomycin'), c = ulOf(m1, 'Antimycin A'), d = ulOf(m2, 'ISRIB');
        if (Math.abs(a.M.totUL - 9504) > 1e-6 || a.M.wells !== 96) bad('B61', 'OA tube', 'plate 1 tube is ' + a.M.totUL + ' uL for ' + a.M.wells + ' wells, expected 9504 for 96 (90 uL x 1.1)');
        if (!a.q || Math.abs(a.q.ul - 9504 / 6300) > 1e-6) bad('B61', 'oligomycin', 'oligomycin is ' + (a.q && a.q.ul) + ' uL, expected ' + 9504 / 6300 + ' (6.3 mM to 1 uM = 1:6300)');
        if (!c.q || Math.abs(c.q.ul - 9504 / 5000) > 1e-6) bad('B61', 'antimycin', 'antimycin A is ' + (c.q && c.q.ul) + ' uL, expected ' + 9504 / 5000 + ' (50 mM to 10 uM = 1:5000)');
        if (m1.calc.inputs.parts.indexOf('ISRIB') >= 0 || a.M.parts.length !== 2) bad('B61', 'plate 1 medium', 'plate 1 must get OA and nothing else: ' + m1.calc.inputs.parts);
        if (!d.q || Math.abs(d.q.ul - 9504 / 33333.33333) > 1e-6 || !d.q.ph || d.q.ph.f !== 100) bad('B61', 'ISRIB in the medium', 'ISRIB is ' + (d.q && d.q.ul) + ' uL (' + (d.q && d.q.ph && d.q.ph.txt) + '), expected 0.285 uL taken as 1:100');
        if (d.M.parts.length !== 3) bad('B61', 'plate 2 medium', 'plate 2 must get OA and ISRIB: ' + m2.calc.inputs.parts);
        if (!m1.calc.own || !m1.calc.own.nWells || !m2.calc.own || !m2.calc.own.nWells || m1.calc.inputs.nWells !== 96 || m2.calc.inputs.nWells !== 96) bad('B61', 'tube wells', 'each tube is one plate (96), not the 192 the map has');
        // the stocks are the setup's: change one and the amount follows; a list retyped by hand is left alone
        const st = e.setup, was = st.oligoStockMM; st.oligoStockMM = 12.6;
        applySetupToBlocks('HB', st, e.blocks, Object.assign({}, st, { oligoStockMM: was }), key);
        const a2 = ulOf(m1, 'Oligomycin'); st.oligoStockMM = was; applySetupToBlocks('HB', st, e.blocks, Object.assign({}, st, { oligoStockMM: 12.6 }), key);
        if (!a2.q || Math.abs(a2.q.ul - 9504 / 12600) > 1e-6) bad('B61', 'stock follows', 'oligomycin stock 12.6 mM gave ' + (a2.q && a2.q.ul) + ' uL, expected ' + 9504 / 12600);
        if (!(st.oligoStockMM === 6.3 && st.antiStockMM === 50 && st.isribStockMM === 10)) bad('B61', 'stocks', 'oligomycin ' + st.oligoStockMM + ', antimycin A ' + st.antiStockMM + ', ISRIB ' + st.isribStockMM + ' mM, expected 6.3, 50, 10');
        if (ib && ib.calc.inputs.stockUM !== 10000) bad('B61', 'ISRIB stock', 'the day-0 ISRIB step starts from ' + ib.calc.inputs.stockUM + ' uM, expected the setup\'s 10 mM');
      }
      // the PROTAC: the usual manual addition from 10x (the spike calculator, not a custom serial-dilution step), the series read off the plate map,
      // onto the 90 uL the fresh medium leaves (Jon, 2026-11-16: "manual addition from 10x as we already have")
      const pbk = by(/^PROTAC/) || { calc: {} }, Ip = pbk.calc.inputs;
      if (pbk.calc.kind !== 'spike' || !Ip || Ip.series !== true || Ip.wellVolUL !== 90 || Ip.foldX !== 10) bad('B61', 'PROTAC addition', 'expected the manual-addition (spike) calculator, series on, 10x onto 90 uL: ' + JSON.stringify(pbk.calc));
      // the medium swap says the volume the PROTAC goes onto
      if (!/90 (µL|&micro;L)/.test((by(/Fresh medium/) || {}).html || '')) bad('B61', 'medium volume', 'the medium step does not say 90 µL, which is what the PROTAC calculator assumes');
      // two plates, the same six compounds on both, the series down the rows A-G and the vehicle in H
      const pl = [e.plate].concat(e.morePlates || []);
      if (pl.length !== 2) { bad('B61', 'plates', pl.length + ' plates, expected 2'); return; }
      if (!/Plate 1/.test(pl[0].title) || !/ISRIB/.test(pl[1].title) || /ISRIB/.test(pl[0].title)) bad('B61', 'plate names', pl.map(p => p.title).join(' | '));
      pl.forEach((p, k) => {
        const ids = Object.keys(p.wells);
        if (ids.length !== 96) bad('B61', 'plate ' + (k + 1), ids.length + ' wells, expected all 96');
        CMP.forEach((c, i) => { for (const col of [2 * i + 1, 2 * i + 2]) for (let r = 0; r < 8; r++) { const w = p.wells[String.fromCharCode(65 + r) + col];
          if (!w || w.compound !== c) bad('B61', 'compound ' + (k + 1), String.fromCharCode(65 + r) + col + ' holds ' + (w && w.compound) + ', expected ' + c);
          else if ((r === 7) !== (w.typeId === 'dmso')) bad('B61', 'vehicle ' + (k + 1), String.fromCharCode(65 + r) + col + ' is ' + w.typeId + ' (the vehicle is row H and only row H)');
          else if (r < 7 && w.conc !== _fmtConc(20000 / Math.pow(3, r))) bad('B61', 'series ' + (k + 1), String.fromCharCode(65 + r) + col + ' is ' + w.conc + ', expected ' + _fmtConc(20000 / Math.pow(3, r))); } });
      });
      if (JSON.stringify(pl[0].wells) !== JSON.stringify(pl[1].wells)) bad('B61', 'same layout', 'the two plates do not carry the same wells');
      // the plate feeds what is made for both plates
      const nw = re => { const b = by(re); return b && b.calc && b.calc.inputs && (b.calc.inputs.nWells || b.calc.inputs.nPlates); };
      const lyI = (by(/HiBiT Lytic/) || { calc: { inputs: {} } }).calc.inputs, lyWells = +lyI.nWells > 0 ? +lyI.nWells : 96 * (+lyI.nPlates || 1);   // the read reagent counts the wells the map has (L48)
      if (nw(/Cell seeding/) !== 192 || nw(/AFC/) !== 192 || lyWells !== 192) bad('B61', 'wells', 'seeding ' + nw(/Cell seeding/) + ', AFC ' + nw(/AFC/) + ', lytic ' + lyWells + ' wells — expected 192 wells in each');
      // a screen drawn the old way is untouched, and the geometry says 6 compounds a plate
      if (compoundsPerPlate({ format: '96', nPoints: 7, nReps: 2, seriesDown: 1 }) !== 6 || compoundsPerPlate({ format: '96', nPoints: 7, nReps: 2 }) !== 4) bad('B61', 'per plate', 'series down holds 12/replicates compounds, the bands 4');
      if (_autoLayout('HB', { format: '96', dosing: 'Manual (serial dilution)', seriesDown: true }).id !== 'drcols' || _autoLayout('HB', { format: '96', dosing: 'Manual (serial dilution)' }).id !== 'drbands') bad('B61', 'auto layout', 'seriesDown must pick drcols, and only it');
      const L = PLATE_LAYOUTS.find(x => x.id === 'drcols');
      const q = L.more({ format: '96', topConc: 20000, df: 3, nPoints: 7, nReps: 2, compounds: 'a\nb\nc\nd\ne\nf\ng' });
      if (q.length !== 1 || Object.keys(q[0].wells).length !== 16) bad('B61', 'spill', 'a seventh compound should go on a second plate with its own two columns, got ' + q.length + ' extra plate(s)');
      openExp(e.id); await sleep(60);
      const txt = document.body.innerText; if (/\{\{[^}]*\}\}/.test(txt)) bad('B61', 'tokens', 'an unfilled token on the page: ' + (txt.match(/\{\{[^}]*\}\}/) || [])[0]);
    });

    // B62 — SPARK NanoBRET screen with several pairs: pairs across, compounds down, a typed list of concentrations, MG132 first.
    if (run('B62')) await guard('B62', 'spark nb pairs', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_SPARK_PAIRS96', tpl = LB.data.presets[key];
      if (!tpl) { bad('B62', key, 'the preset is not in the notebook'); return; }
      if (presetBase(key) !== 'NB' || tpl.layout !== 'nbscreenpairs96') bad('B62', 'identity', 'type ' + presetBase(key) + ', layout ' + tpl.layout);
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      const mk = (code, setup) => { const before = new Set(Object.keys(LB.data.experiments));
        buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-11-15', type: 'NB', title: 'INV pairs', code, setup, plate: true });
        const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (e) clean.push(e); return e; };
      const e = mk('INV_B62', su); if (!e) { bad('B62', key, 'no experiment was made'); return; }
      tick('B62');
      const p = e.plate, W = (r, c) => p.wells[String.fromCharCode(65 + r) + (c + 1)];
      const D = ['NL-DELE1(CTD)', 'DELE1(CTD)-NL'], A = 'HT-CRBN';
      const PAIRS = D.map(d => 'p:' + d + '+' + A);
      if (su.ratios !== '50' || su.acceptors !== A) bad('B62', 'setup', 'ratio ' + su.ratios + ', acceptors ' + su.acceptors + ' (1:50 against HT-CRBN only)');
      // 2 pairs x 3 columns, 52 wells used, the rest unused: nothing is invented to fill the plate
      const ids = Object.keys(p.wells), used = ids.filter(i => p.wells[i].typeId !== 'blank');
      if (ids.length !== 96 || used.length !== 52) bad('B62', 'wells', used.length + ' wells used of ' + ids.length + ', expected 52 (2 pairs x 21 + 2 -substrate + 6 constructs + 2 mock)');
      PAIRS.forEach((t, k) => { for (let n = 0; n < 3; n++) { const w = W(0, 3 * k + n);
        if (!w || w.typeId !== t || !w.noLig) bad('B62', 'row A', 'A' + (3 * k + n + 1) + ' is ' + (w && w.typeId) + (w && w.noLig ? ' -ligand' : '') + ', expected ' + t + ' -ligand'); } });
      const WANT_B = ['d:' + D[0], 'd:' + D[0], 'd:' + D[1], 'd:' + D[1], 'a:' + A, 'a:' + A, 'mock', 'mock', PAIRS[0], PAIRS[0]];
      WANT_B.forEach((t, c) => { const w = W(1, c); if (!w || w.typeId !== t || (c >= 8) !== !!w.noSub) bad('B62', 'row B', 'B' + (c + 1) + ' is ' + (w && w.typeId) + (w && w.noSub ? ' -substrate' : '') + ', expected ' + t + (c >= 8 ? ' -substrate' : '')); });
      [['DMSO', 2], ['G4', 4], ['G7', 6]].forEach(([name, r1]) => PAIRS.forEach((t, k) => { for (let rr = 0; rr < 2; rr++) for (let cc = 0; cc < 3; cc++) {
        const w = W(r1 + rr, 3 * k + cc), id = String.fromCharCode(65 + r1 + rr) + (3 * k + cc + 1);
        if (!w || w.typeId !== t || w.compound !== name) bad('B62', 'compound ' + name, id + ' holds ' + (w && w.compound) + ' of ' + (w && w.typeId) + ', expected ' + name + ' of ' + t);
        else if (name === 'DMSO' ? !!w.conc : w.conc !== _fmtConc([20000, 10000, 1000][cc])) bad('B62', 'series ' + name, id + ' is ' + w.conc + ', expected ' + (name === 'DMSO' ? 'no concentration' : _fmtConc([20000, 10000, 1000][cc]))); } }));
      for (let r = 0; r < 8; r++) for (let c = 6; c < 12; c++) if (r > 1 || c >= 6) { const w = W(r, c); if (r >= 2 && (!w || w.typeId !== 'blank')) bad('B62', 'unused', String.fromCharCode(65 + r) + (c + 1) + ' should be unused'); }
      // the mix table counts the plate: pair 1 carries its -substrate wells too
      const cnt = {}; used.forEach(i => { cnt[p.wells[i].typeId] = (cnt[p.wells[i].typeId] || 0) + 1; });
      const WANT_N = { [PAIRS[0]]: 23, [PAIRS[1]]: 21, ['d:' + D[0]]: 2, ['d:' + D[1]]: 2, ['a:' + A]: 2, mock: 2 };
      Object.keys(WANT_N).forEach(t => { if (cnt[t] !== WANT_N[t]) bad('B62', 'counts', t + ' has ' + cnt[t] + ' wells, expected ' + WANT_N[t]); });
      // steps: MG132 an hour before the compounds on the day after seeding, the compounds onto the 111 uL it leaves
      const by = re => e.blocks.find(b => re.test(b.title));
      const mg = by(/^MG132/), sp = by(/^Compound addition/), i = t => e.blocks.indexOf(t);
      if (!mg || !sp || i(mg) + 1 !== i(sp)) bad('B62', 'MG132', 'MG132 must be the step right before the compound addition');
      else { if (mg.waitMin !== 60 || +mg.date.slice(8) - +e.startDate.slice(8) !== 1 || !mg.calc || mg.calc.inputs.finalUM !== 10 || mg.calc.inputs.wellVolUL !== 100) bad('B62', 'MG132', 'wait ' + mg.waitMin + ', day ' + (+mg.date.slice(8) - +e.startDate.slice(8)) + ', ' + JSON.stringify(mg.calc && mg.calc.inputs));
        if (Math.abs(sp.calc.inputs.wellVolUL - 111.11) > 0.2) bad('B62', 'chain', 'the compounds go onto ' + sp.calc.inputs.wellVolUL + ' uL, expected the 111.1 the MG132 leaves'); }
      const off = mk('INV_B62_NOMG', Object.assign({}, su, { mg132: false }));
      if (off && off.blocks.some(b => /^MG132/.test(b.title))) bad('B62', 'MG132 off', 'the setup says no MG132 and the step is still in the plan');
      if (!sp || /-fold/.test(sp.pub || '') || !/G4, G7/.test(sp.pub) || !/20, 10, 1/.test(sp.pub) || !/G4, G7/.test(sp.html) || !/20, 10, 1/.test(sp.html)) bad('B62', 'compound step', 'the compound step must quote the compounds and the typed concentrations and no fold: ' + (sp && sp.pub));
      if (e.plasmids !== 'NL-DELE1(CTD), DELE1(CTD)-NL, HT-CRBN') bad('B62', 'plasmids', e.plasmids);
      // what does not fit is said, never quietly dropped
      const L = PLATE_LAYOUTS.find(x => x.id === 'nbscreenpairs96');
      const big = L.build(Object.assign({}, su, { cpds: 'G4, G7, G9', concs: '20, 10, 1, 0.1, 0.01, 0.001, 0.0001' }));
      if (!/Did not fit/.test(big.note) || !/G9/.test(big.note) || !/DELE1\(CTD\)-NL \+ HT-CRBN/.test(big.note)) bad('B62', 'overflow', 'a third compound and a second pair that do not fit are not named in the note: ' + big.note);
      const one = L.build({ donors: 'NL-DELE1(CTD)', acceptors: 'HT-HRI', ratios: '10', cpds: 'G4', concs: '10', nReps: 2 });
      if (Object.keys(one.wells).length !== 96 || one.wells.A1.typeId !== 'p:NL-DELE1(CTD)+HT-HRI' || !one.wells.A1.noLig) bad('B62', 'one pair', 'a single pair is not drawn');
      // the screen it came from is as it was
      const so = LB.data.presets.NB_SPARK_SCREEN96, sb = so.blocks.find(b => /^Compound addition/.test(b.title));
      if (so.layout !== 'nbscreen96' || !/-fold from/.test(sb.pub) || so.blocks.some(b => /^MG132/.test(b.title))) bad('B62', 'original', 'the compound screen must keep its layout, its fold wording and no MG132');
      openExp(e.id); await sleep(60);
      const txt = document.body.innerText; if (/\{\{[^}]*\}\}/.test(txt)) bad('B62', 'tokens', 'an unfilled token on the page: ' + (txt.match(/\{\{[^}]*\}\}/) || [])[0]);
    });

    // B63 — the same compounds in several cell lines: a plate says which line it is for, and "+ Add cell line" copies the plates.
    if (run('B63')) await guard('B63', 'cell lines', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_SPARK_SCREEN96', tpl = LB.data.presets[key];
      if (!tpl) { bad('B63', 'setup', 'the SPARK screen preset is not in the notebook'); return; }
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})), { nConc: 3, nReps: 2, topUM: 100, df: 3 });
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-11-17', type: presetBase(key), title: 'INV lines', code: 'INV_B63', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (!e) { bad('B63', 'setup', 'no experiment was made'); return; }
      clean.push(e); openExp(e.id); tick('B63');
      const names = (p) => _plSlots(p).map(s => s.name), L = () => expPlateList(LB.data.experiments[e.id]);
      const type = async (txt, commit) => { const ta = document.getElementById('pl-cpd-ta'); ta.value = txt; plCpdList(ta, commit); await sleep(40); };
      const ask = async (txt) => { await sleep(80); const i = document.getElementById('lb-dlg-input'); if (!i) { bad('B63', 'dialog', 'no question was asked'); return null; }
        const q = (document.querySelector('#lb-dialog-card label') || {}).textContent; i.value = txt; document.getElementById('lb-dlg-ok').click(); await sleep(120); return q; };
      openPlateEditor('exp:' + e.id); await sleep(60);
      const p1 = e.plate; PL.sel = {}; Object.keys(p1.wells).forEach(id => { if (p1.wells[id].conc) PL.sel[id] = 1; }); PL.reps = 2; plSetMode('dose'); plRender(); plMakeCompounds(); await sleep(40); PL.sel = {}; plRender();
      const cap = _plSlots(p1).length; if (cap < 2) { bad('B63', 'blocks', 'the plate has ' + cap + ' compound blocks'); return; }
      const list = Array.from({ length: cap * 2 + 1 }, (_, i) => 'Cmp' + (i + 1));
      await type(list.join('\n'), true);
      if (L().length !== 3) { bad('B63', 'plates', 'expected 3 plates before any cell line, got ' + L().length); return; }
      // no line named: nothing says one, nothing changed
      if (L().some(x => plateLine(x.p)) || /BRD/.test(plateLabel('exp:' + e.id, e.plate))) bad('B63', 'no line', 'a plate has a line before anyone named one');
      if (!document.querySelector('#pl-plates .pl-pchip.add + .pl-pchip.add, #pl-plates .pl-pchip.add') || !/Add cell line/.test(document.getElementById('pl-plates').textContent)) bad('B63', 'button', 'the plate chips have no + Add cell line');
      // the first time: which line are the plates you have, then the new one
      plAddCellLine(); const q1 = await ask('HEK293 BRD2-HB'); const q2 = await ask('HEK293 BRD3-HB');
      if (!/which cell line/i.test(q1 || '') || !/new cell line/i.test(q2 || '')) bad('B63', 'questions', 'the first time must ask about the plates you have, then the new line: ' + q1 + ' / ' + q2);
      if (L().length !== 6) { bad('B63', 'copies', 'three plates in a second line should make 6 plates, got ' + L().length); return; }
      const line = (i) => plateLine(L()[i].p);
      if ([0, 1, 2].some(i => line(i) !== 'HEK293 BRD2-HB') || [3, 4, 5].some(i => line(i) !== 'HEK293 BRD3-HB')) bad('B63', 'lines', 'the plates say ' + L().map(x => plateLine(x.p)).join(' | '));
      if (e.cellLines !== 'HEK293 BRD2-HB, HEK293 BRD3-HB') bad('B63', 'header', 'the experiment lists the cell lines as "' + e.cellLines + '"');
      [0, 1, 2].forEach(i => { if (names(L()[i].p).join() !== names(L()[i + 3].p).join()) bad('B63', 'names', 'plate ' + (i + 1) + ' and its copy hold different names'); if (L()[i + 3].p.values) bad('B63', 'values', 'a copy carries reader values'); if (Object.keys(L()[i].p.wells).length !== Object.keys(L()[i + 3].p.wells).length) bad('B63', 'layout', 'a copy has another layout'); });
      if (!/HEK293 BRD3-HB/.test(plateLabel('exp:' + e.id + ':4', L()[3].p))) bad('B63', 'label', 'the label of a copy does not say its line: ' + plateLabel('exp:' + e.id + ':4', L()[3].p));
      if (L()[3].p.title !== L()[0].p.title || L()[4].p.title !== 'Plate 2' || L()[5].p.title !== 'Plate 3') bad('B63', 'titles', 'plates are numbered within their line: ' + L().map(x => x.p.title).join(','));
      // a third line: one name asked, the design plates copied (not the copies)
      plAddCellLine(); const q3 = await ask('HEK293 BRD4-HB');
      if (/which cell line/i.test(q3 || '')) bad('B63', 'ask twice', 'the plates you have were asked about again');
      if (L().length !== 9 || e.cellLines !== 'HEK293 BRD2-HB, HEK293 BRD3-HB, HEK293 BRD4-HB') bad('B63', 'three lines', L().length + ' plates, header "' + e.cellLines + '"');
      // the same line twice is refused
      plAddCellLine(); await ask('hek293 brd3-hb'); if (L().length !== 9) bad('B63', 'duplicate', 'a line that is there already was added again (' + L().length + ' plates)');
      // the list belongs to the first line's plates: 3 plates, not 9
      plSwitchPlate('exp:' + e.id); await sleep(40); plSetMode('compounds'); await sleep(40);
      const plan = (document.getElementById('pl-cpd-plan') || {}).textContent || '';
      if (!/3 plates/.test(plan)) bad('B63', 'plan', 'the plan counts the copies: ' + plan.slice(0, 120));
      // a renamed compound reaches every line
      const l2 = list.slice(); l2[0] = 'Renamed'; await type(l2.join('\n'), true);
      [0, 3, 6].forEach(i => { if (names(L()[i].p)[0] !== 'Renamed') bad('B63', 'rename', 'line ' + (i / 3 + 1) + ' still says ' + names(L()[i].p)[0]); });
      // a longer list adds a plate to every line
      const l3 = list.concat(Array.from({ length: cap }, (_, i) => 'More' + (i + 1))); await type(l3.join('\n'), true);
      if (L().length !== 12) bad('B63', 'added plates', 'one more plate per line should make 12, got ' + L().length);
      else { const d4 = L().filter(x => /BRD2/.test(plateLine(x.p))), c4 = L().filter(x => /BRD4/.test(plateLine(x.p)));
        if (d4.length !== 4 || c4.length !== 4 || names(d4[3].p).join() !== names(c4[3].p).join()) bad('B63', 'added plates', 'the lines hold ' + d4.length + ' / ' + c4.length + ' plates, the new ones with different names'); }
      // a copy's names are not typed over
      const k = 'exp:' + e.id + ':5'; plSwitchPlate(k); await sleep(40); plSetMode('compounds'); await sleep(40);
      const inp = document.querySelector('#pl-side .pl-nm'); if (!inp) bad('B63', 'names box', 'a copy plate has no list of its compounds');
      else if (!inp.disabled) bad('B63', 'names read-only', 'the names of a copy plate can be typed over, and would be undone at once');
      // the plate map file says the line
      if (!/HEK293 BRD3-HB/.test(plateToCSV(plateOf(k)))) bad('B63', 'csv', 'the plate map file does not say which cell line');
      // Add cell line is one step back
      const n0 = L().length; plAddCellLine(); await ask('HEK293 BRD5-HB'); const n1 = L().length; lbUndo(); await sleep(80);
      if (n1 !== n0 + 4 || L().length !== n0) bad('B63', 'undo', 'a fourth line made ' + (n1 - n0) + ' plates and one undo left ' + (L().length - n0) + ' of them');
      closePlateEditor();
    });

    // B65 — one cell seeding per cell line: the suspension is made for a line, so the step is too.
    if (run('B65')) await guard('B65', 'seeding per line', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'D2B_SCREEN384', tpl = LB.data.presets[key];
      if (!tpl) { bad('B65', 'setup', 'the screen preset is not in the notebook'); return; }
      const mk = (code) => { const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
        const before = new Set(Object.keys(LB.data.experiments));
        buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-11-17', type: 'D2B', title: 'INV seed lines', code, setup: su, plate: true });
        const x = Object.values(LB.data.experiments).find(y => !before.has(y.id)); clean.push(x); return x; };
      const ask = async (txt) => { await sleep(80); const i = document.getElementById('lb-dlg-input'); if (!i) { bad('B65', 'dialog', 'no question was asked'); return; } i.value = txt; document.getElementById('lb-dlg-ok').click(); await sleep(120); };
      const E = (id) => LB.data.experiments[id];
      const seeds = (id) => E(id).blocks.filter(b => b.calc && b.calc.kind === 'seed');
      const lyt = (id) => E(id).blocks.find(b => b.calc && b.calc.kind === 'lytic');
      const plain = (b) => String(b.pub || '') + ' ' + String(b.html || '').replace(/<[^>]+>/g, ' ');
      const e = mk('INV_B65A'); tick('B65'); openExp(e.id); openPlateEditor('exp:' + e.id); await sleep(60);
      if (seeds(e.id).length !== 1 || seeds(e.id)[0].line) { bad('B65', 'one line', 'an experiment with no cell lines has ' + seeds(e.id).length + ' seeding steps, line "' + seeds(e.id)[0].line + '"'); return; }
      const t0 = seeds(e.id)[0].title, n0 = E(e.id).blocks.length;
      plAddCellLine(); await ask('HEK293 BRD2-HB'); await ask('HEK293 BRD3-HB');
      let S = seeds(e.id);
      if (S.length !== 2) { bad('B65', 'two lines', 'two lines should give 2 seeding steps, got ' + S.length); return; }
      if (S[0].title !== t0 + ' — HEK293 BRD2-HB' || S[1].title !== t0 + ' — HEK293 BRD3-HB') bad('B65', 'titles', 'the steps are called ' + S.map(b => b.title).join(' | '));
      if (E(e.id).blocks.indexOf(S[1]) !== E(e.id).blocks.indexOf(S[0]) + 1) bad('B65', 'order', 'the second seeding is not right after the first');
      if (!/HEK293 BRD2-HB cells were seeded/.test(plain(S[0])) || !/HEK293 BRD3-HB cells were seeded/.test(plain(S[1]))) bad('B65', 'words', 'the Methods sentence does not name the line: ' + plain(S[1]).slice(0, 120));
      if (/each reporter line/.test(plain(S[0]) + plain(S[1])) || !/resuspend HEK293 BRD3-HB in/.test(plain(S[1]))) bad('B65', 'suspension', 'the step still speaks of every line: ' + plain(S[1]).slice(0, 200));
      if (/Other \/ custom/.test(plain(S[0]) + plain(S[1]))) bad('B65', 'custom', 'a line that is not in the list reads "Other / custom"');
      if (S[0].calc.inputs.nPlates !== 16 || S[1].calc.inputs.nPlates !== 16) bad('B65', 'plates', 'each line should count the setup\'s plates (16): ' + S.map(b => b.calc.inputs.nPlates).join(','));
      const waits = (a) => a.map(b => +b.waitMin || 0).join(',');
      if (waits(S) !== '0,' + (S[1].waitMin || 0) || !(S[1].waitMin > 0)) bad('B65', 'wait', 'the incubation wait must sit on the last seeding only: ' + waits(S));
      if (lyt(e.id).calc.inputs.nPlates !== 32) bad('B65', 'lytic 2', 'the read prep for two lines should be 32 plates, got ' + lyt(e.id).calc.inputs.nPlates);
      // a third line
      plAddCellLine(); await ask('HEK293 BRD4-HB'); S = seeds(e.id);
      if (S.length !== 3 || S[2].line !== 'HEK293 BRD4-HB') { bad('B65', 'three lines', 'three lines should give 3 seeding steps, got ' + S.length); return; }
      if (waits(S).split(',').slice(0, 2).join() !== '0,0' || !(S[2].waitMin > 0)) bad('B65', 'wait 3', 'the wait must move to the new last seeding: ' + waits(S));
      if (lyt(e.id).calc.inputs.nPlates !== 48) bad('B65', 'lytic 3', 'the read prep for three lines should be 48 plates, got ' + lyt(e.id).calc.inputs.nPlates);
      // a setup saved again keeps the lines, the titles and the single wait
      const su2 = JSON.parse(JSON.stringify(E(e.id).setup)); su2.cellsPerWell = 2500;
      const prev = JSON.parse(JSON.stringify(E(e.id).setup)); E(e.id).setup = su2; E(e.id).blocks = applySetupToBlocks('D2B', su2, E(e.id).blocks, prev, key); S = seeds(e.id);
      if (S.map(b => b.line).join('|') !== 'HEK293 BRD2-HB|HEK293 BRD3-HB|HEK293 BRD4-HB' || S.some(b => b.calc.inputs.cellsPerWell !== 2500)) bad('B65', 'setup', 'saving the setup again lost the lines or missed a seeding: ' + S.map(b => b.line + ':' + b.calc.inputs.cellsPerWell).join(' | '));
      if (S.some(b => !new RegExp('— ' + b.line + '$').test(b.title))) bad('B65', 'setup titles', 'saving the setup again changed the titles: ' + S.map(b => b.title).join(' | '));
      if (S.some(b => !new RegExp('resuspend ' + b.line + ' in').test(plain(b)))) bad('B65', 'setup words', 'saving the setup again lost the line in the words');
      if (waits(S).split(',').slice(0, 2).join() !== '0,0') bad('B65', 'setup wait', 'saving the setup again put the wait back on every seeding: ' + waits(S));
      // a number typed over the read prep is theirs
      lyt(e.id).calc.inputs.nPlates = 20; lyt(e.id).calc.own = { nPlates: 1 };
      plAddCellLine(); await ask('HEK293 BRD5-HB');
      if (lyt(e.id).calc.inputs.nPlates !== 20) bad('B65', 'own', 'a number typed over the read prep was rewritten: ' + lyt(e.id).calc.inputs.nPlates);
      // a seeding counted from the plate map counts its own line's wells, not every line's
      const wl = plateWellsFor(E(e.id), { calc: { kind: 'seed', inputs: { nWells: 5 } }, line: 'HEK293 BRD2-HB' }), wa = plateWellsFor(E(e.id), { calc: { kind: 'seed', inputs: { nWells: 5 } } });
      if (!(wl > 0) || wa !== wl * 4) bad('B65', 'wells', 'a line\'s seeding counts ' + wl + ' wells and the whole experiment ' + wa + ' (4 lines expected to be 4x)');
      // one undo takes the line and its seeding back
      lbUndo(); await sleep(80);
      if (seeds(e.id).length !== 3 || E(e.id).blocks.length !== n0 + 2) bad('B65', 'undo', 'one undo left ' + seeds(e.id).length + ' seeding steps and ' + (E(e.id).blocks.length - n0) + ' extra blocks');
      closePlateEditor();
      // a seeding already ticked is not split after the fact
      const f = mk('INV_B65B'); openExp(f.id); openPlateEditor('exp:' + f.id); await sleep(60);
      seeds(f.id)[0].done = true; seeds(f.id)[0].completedAt = Date.now();
      plAddCellLine(); await ask('HEK293 BRD2-HB'); await ask('HEK293 BRD3-HB');
      if (seeds(f.id).length !== 1 || seeds(f.id)[0].line) bad('B65', 'done', 'a seeding that was ticked was split: ' + seeds(f.id).length + ' steps');
      closePlateEditor();
    });

    // B66 — a compound list is the plan, the transfer file is the truth.
    if (run('B66')) await guard('B66', 'plan then run', async () => {
      // the compound is named by Sample ID, the Sample Name only stands in when a row has no ID
      const nm = parseEchoPicklist(['Source Plate Name,Source Well,Destination Plate Name,Destination Well,Transfer Volume,Sample Name,Sample ID,Destination Concentration,Destination Concentration Units,Transfer Status',
        'S1,A1,P1,B2,25,well A1,BET_A1,1E-06,M,', 'S1,A2,P1,B3,25,named only,,1E-06,M,', 'S1,A3,P1,B4,25,,,1E-06,M,'].join('\r\n') + '\r\n');
      const w1 = nm.plates && nm.plates[0] && nm.plates[0].wells;
      if (!w1 || w1.B2.compound !== 'BET_A1') bad('B66', 'sample id', 'a row with Sample ID BET_A1 and Sample Name "well A1" was named ' + (w1 && w1.B2.compound));
      else if (w1.B3.compound !== 'named only') bad('B66', 'sample name', 'a row with no Sample ID did not fall back to its Sample Name: ' + w1.B3.compound);
      else if (!w1.B4.dmsoOnly) bad('B66', 'no name', 'a row with neither is not the vehicle');

      // plan, then run
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = Object.keys(LB.data.presets).find(k => /^D2B/.test(k));
      if (!key) { bad('B66', 'setup', 'no D2B preset in the notebook'); return; }
      const tpl = LB.data.presets[key];
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'D2B', title: 'INV plan', code: 'INV_B66', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); openExp(e.id); tick('B66');
      const a0 = window.lbAlert, c0 = window.lbConfirm; window.lbAlert = () => Promise.resolve(); window.lbConfirm = () => Promise.resolve(true);
      try {
        const rows = 'ABCDEFGH', L = ['Source plate Barcode,Source Well,Compound Code,Concentration (mM)'];
        for (let r = 0; r < 4; r++) for (let c = 1; c <= 12; c++) L.push(['SRC1', rows[r] + c, `X_${r * 12 + c}`, '10'].join(','));
        echoImportText(e.id, L.join('\r\n') + '\r\n', new File(['x'], 'list.csv'), false); await sleep(400);
        let ex = LB.data.experiments[e.id];
        if (!ex.echoRun || !ex.echoRun.source) { bad('B66', 'plan', 'the compound list was not stored as a plan'); return; }
        if (!/plan/.test(document.querySelector('.echo-drop')?.textContent || '')) bad('B66', 'plan label', 'the square does not say the list is a plan');
        const slots = plateCompoundSlots(ex.plate).map(s => ({ ids: s.ids.slice(), name: s.name }));
        if (slots.length < 4) { bad('B66', 'setup', 'the D2B plate has ' + slots.length + ' blocks'); return; }
        const planned = slots.map(s => s.name);
        // the run: block 1 as planned, block 2 holds what the plan put in block 3, block 3 and the rest were never dispensed
        const T = ['Source Plate Name,Source Well,Destination Plate Name,Destination Well,Transfer Volume,Actual Volume,Sample Name,Destination Concentration,Destination Concentration Units,Transfer Status'];
        const srcWell = n => { const i = +n.slice(2) - 1; return rows[Math.floor(i / 12)] + (i % 12 + 1); };
        slots[0].ids.forEach(id => T.push(['SRC1', srcWell(planned[0]), 'P1', id, 25, 25, planned[0], '1E-06', 'M', ''].join(',')));
        slots[1].ids.forEach(id => T.push(['SRC1', srcWell(planned[2]), 'P1', id, 25, 25, planned[2], '1E-06', 'M', ''].join(',')));
        echoImportText(e.id, T.join('\r\n') + '\r\n', new File(['y'], 'transfer.csv'), false); await sleep(400);
        ex = LB.data.experiments[e.id]; const R = ex.echoRun;
        if (!R || R.source || !R.confirmed) { bad('B66', 'confirmed', 'the transfer file did not replace the plan'); return; }
        if (!/confirmed/.test(document.querySelector('.echo-drop')?.textContent || '')) bad('B66', 'confirmed label', 'the square does not say the picklist is confirmed');
        slots[0].ids.forEach(id => { if (ex.plate.wells[id].compound !== planned[0]) bad('B66', 'kept', id + ' lost the compound the run confirmed'); });
        slots[1].ids.forEach(id => { if (ex.plate.wells[id].compound !== planned[2]) bad('B66', 'moved', id + ' holds ' + ex.plate.wells[id].compound + ', the run put ' + planned[2] + ' there'); });
        slots[2].ids.forEach(id => { if (ex.plate.wells[id].compound) bad('B66', 'cleared', id + ' still holds the planned ' + ex.plate.wells[id].compound + ', the run never dispensed it'); });
        if (!R.vsPlan || R.vsPlan.moved !== 1 || R.vsPlan.missing < 2) bad('B66', 'differs', 'the difference from the plan was counted as ' + JSON.stringify(R.vsPlan));
        if (!/differs from the plan/.test(document.querySelector('.echo-drop')?.textContent || '')) bad('B66', 'differs label', 'the square does not say what differs from the plan');
        const sw = (R.items || []).map(i => i.name + '@' + i.plate + ':' + i.well).sort().join('|');
        const want = [planned[0], planned[2]].map(n => n + '@SRC1:' + srcWell(n)).sort().join('|');
        if (sw !== want) bad('B66', 'source', 'the source wells kept are ' + sw + ', expected ' + want);
        const csv = echoPicklistCsv(ex), back = parseEchoPicklist(csv);
        if (!back.source || back.list.map(x => x.name + x.well).sort().join() !== (R.items || []).map(x => x.name + x.well).sort().join()) bad('B66', 'round trip', 'the picklist rebuilt from the run does not read back as the same list');
      } finally { window.lbAlert = a0; window.lbConfirm = c0; }
    });

    // B66b — the labels over the blocks follow the compounds the transfer file put there (they used to keep an old list's names).
    if (run('B66')) await guard('B66', 'block labels', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = Object.keys(LB.data.presets).find(k => /^D2B/.test(k));
      if (!key) return;
      const tpl = LB.data.presets[key], su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'D2B', title: 'INV labels', code: 'INV_B66B', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); openExp(e.id); tick('B66');
      // two blocks that carry the names of an earlier list
      const pl = e.plate, box = (r0, c0) => { const o = []; for (let r = r0; r < r0 + 2; r++) for (let c = c0; c < c0 + 3; c++) o.push(wellIdOf(r, c)); return o; };
      pl.wells = {}; pl.groups = {};
      [['g1', 'Sample 1', 1, 1], ['g2', 'Sample 2', 3, 1]].forEach(([g, lab, r, c]) => { pl.groups[g] = { label: lab, cpd: true, named: true }; box(r, c).forEach(id => { pl.wells[id] = { typeId: pl.types[0].id, groupId: g, compound: lab }; }); });
      const c0 = window.lbConfirm; window.lbConfirm = () => Promise.resolve(true);
      try {
        const T = ['Source Plate Name,Source Well,Destination Plate Name,Destination Well,Transfer Volume,Sample Name,Sample ID,Destination Concentration,Destination Concentration Units,Transfer Status'];
        box(1, 1).forEach(id => T.push(['S1', 'A1', 'P1', id, 25, 'Sample 1', 'BET_A1', '1E-06', 'M', ''].join(',')));
        box(3, 1).forEach(id => T.push(['S1', 'A2', 'P1', id, 25, 'Sample 2', 'BET_A2', '1E-06', 'M', ''].join(',')));
        echoImportText(e.id, T.join('\r\n') + '\r\n', new File(['z'], 't.csv'), false); await sleep(400);
        const g = LB.data.experiments[e.id].plate.groups;
        if (g.g1.label !== 'BET_A1' || g.g2.label !== 'BET_A2') bad('B66', 'labels', 'the blocks are labelled ' + g.g1.label + ' and ' + g.g2.label + ' over wells that hold BET_A1 and BET_A2');
      } finally { window.lbConfirm = c0; }
    });

    // B64 — the Echo compound step has inputs, its figures are those inputs, and it names no time or rule nobody recorded.
    if (run('B64')) await guard('B64', 'echo step', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const FORBID = /allow about|working window|first thing|backfill and the intermediates|Check the picklist|keep DMSO at or below|at or below \d|the cells go on when/i;
      const NUM = /\b\d+(\.\d+)?\s?(h|min)\b/;
      const strip = h => String(h || '').replace(/\{\{[^}]*\}\}/g, '');
      const steps = [];
      Object.keys(EXTRA_PRESET_SEED).forEach(k => EXTRA_PRESET_SEED[k].blocks.forEach(b => { if (/\(Echo\)$/.test(b.title)) steps.push([k, b]); }));
      steps.push(['library', STEP_LIBRARY.find(x => x.id === 'lib:compound')]);
      if (steps.length < 5) bad('B64', 'coverage', 'only ' + steps.length + ' Echo steps found (4 presets + the library expected)');
      steps.forEach(([k, b]) => {
        const kind = k === 'library' ? b.calc : (b.calc && b.calc.kind);
        if (kind !== 'echo') bad('B64', k, 'the Echo step has no echo calculator (' + kind + '): nothing to type in');
        if (!/\{\{c\.plates\}\}/.test(b.html) || !/\{\{c\.compounds\}\}/.test(b.html) || !/\{\{c\.dmso\}\}/.test(b.html)) bad('B64', k, 'the words do not quote the calculator\'s boxes');
        if (FORBID.test(b.html) || FORBID.test(b.pub || '') || NUM.test(strip(b.html))) bad('B64', k, 'a time or a rule nobody recorded is in the words: ' + strip(b.html).replace(/<[^>]+>/g, ' ').slice(0, 200));
        if (k !== 'library' && b.w && !/\{\{treatH\}\}/.test(b.html + (b.pub || '')) && !/OA/.test(b.html)) bad('B64', k, 'a wait of ' + b.w + ' min the words do not quote');
      });
      const key = 'D2B_SEED1', tpl = LB.data.presets[key];
      if (!tpl) { bad('B64', key, 'the preset is not in the notebook'); return; }
      const mk = (code, mut) => {
        const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
        const before = new Set(Object.keys(LB.data.experiments));
        buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-11-17', type: 'D2B', title: 'INV echo', code, setup: su, plate: true });
        const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); return e; };
      const echo = e => e.blocks.find(b => b.title === 'Compound addition (Echo)');
      const text = (e, b) => String(fillCalcText(b.html, b, e)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      const e = mk('INV_B64A'); tick('B64'); const b = echo(e);
      if (!b || !b.calc || b.calc.kind !== 'echo') { bad('B64', 'made', 'the experiment\'s Echo step carries no calculator'); return; }
      const t0 = text(e, b);
      if (!/16 assay plates/.test(t0) || !/20 compounds per plate/.test(t0) || !/7 concentrations/.test(t0) || !/2 technical replicates/.test(t0) || !/at most 0\.25%/.test(t0)) bad('B64', 'figures', 'the words do not say the setup\'s numbers: ' + t0.slice(0, 260));
      if (FORBID.test(t0) || NUM.test(t0.replace(new RegExp('\\b' + e.setup.treatH + ' h\\b'), ''))) bad('B64', 'invented', 'the step still names a time or a rule: ' + t0.slice(0, 260));
      b.calc.inputs.nPlates = 9; b.calc.inputs.nConc = 5; if (!/9 assay plates/.test(text(e, b)) || !/5 concentrations/.test(text(e, b))) bad('B64', 'follows', 'the words did not follow the boxes: ' + text(e, b).slice(0, 200));
      b.calc.inputs.nConc = ''; if (/7 concentrations|5 concentrations/.test(text(e, b)) || !/—/.test(text(e, b))) bad('B64', 'empty', 'an empty box stood in with a number: ' + text(e, b).slice(0, 200));
      // the setup feeds the boxes (and the wait the words quote)
      const e2 = mk('INV_B64B'); e2.setup.nConc = 11; e2.setup.treatH = 18; e2.blocks = applySetupToBlocks('D2B', e2.setup, e2.blocks, undefined, key);
      if (echo(e2).calc.inputs.nConc !== 11) bad('B64', 'setup', 'the setup\'s # concentrations did not reach the step: ' + echo(e2).calc.inputs.nConc);
      if (echo(e2).waitMin !== 1080) bad('B64', 'wait', 'the step quoting {{treatH}} has a wait of ' + echo(e2).waitMin + ' min, expected 1080');
      // a run made before: the words only, no calculator, the invented 3 h wait
      const OLD = '<ol><li>Check the picklist.</li><li>Load the backfill and the intermediates; keep DMSO at or below {{dmsoMax}}%.</li><li>Run the Echo onto the seeded plates, first thing &mdash; allow about 3 h.</li><li>Back to 37 &deg;C for {{treatH}} h &mdash; note the time (20&ndash;24 h is the working window).</li><li>Attach the run\'s CSV to this experiment on the Files tab.</li></ol>';
      const old = (code, status, mut) => { const x = mk(code), q = echo(x);
        q.tpl = { title: q.title, html: OLD, pub: '' }; q.html = fillSetup(OLD, x.setup); delete q.calc; delete q.calcSeed; q.waitMin = 180; x.status = status || 'planned'; if (mut) mut(x, q); return x; };
      const plan = old('INV_B64C'); seedPresets(); const pq = echo(plan);
      if (!pq.calc || pq.calc.kind !== 'echo' || FORBID.test(text(plan, pq))) bad('B64', 'old run', 'a run not started kept the old step: ' + text(plan, pq).slice(0, 200));
      if (pq.waitMin === 180) bad('B64', 'old wait', 'the invented 3 h wait stayed');
      const h1 = pq.html; seedPresets(); if (pq.html !== h1) bad('B64', 'idempotent', 'a second pass changed the step again');
      const ticked = old('INV_B64D', 'planned', (x, q) => { q.stepDone = { 0: true }; }); seedPresets();
      const noted = old('INV_B64E', 'planned', (x, q) => { q.notes = 'used the other picklist'; }); seedPresets();
      const typed = old('INV_B64F', 'planned', (x, q) => { q.waitOwn = true; q.waitMin = 200; }); seedPresets();
      const fin = old('INV_B64G', 'done'); seedPresets();
      [['ticked', ticked], ['noted', noted], ['typed wait', typed], ['finished run', fin]].forEach(([w, x]) => { if (echo(x).calc) bad('B64', 'kept ' + w, 'a step with records or a finished run was rewritten'); });
    });

    // B67 — the hours are the setup's, not words in the step, and the read follows them.
    if (run('B67')) await guard('B67', 'hours from setup', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const all = [];
      Object.keys(EXTRA_PRESET_SEED).forEach(k => EXTRA_PRESET_SEED[k].blocks.forEach(b => all.push([k + ' / ' + b.title, b])));
      STEP_LIBRARY.forEach(x => all.push(['library ' + x.id, x]));
      all.forEach(([k, b]) => { if (/note the time/i.test(String(b.html || '') + String(b.pub || ''))) bad('B67', k, 'the step says "note the time": the chip and the timer say when'); });
      const key = 'D2B_SEED1', tpl = LB.data.presets[key];
      if (!tpl) { bad('B67', key, 'the preset is not in the notebook'); return; }
      const mk = (code, h) => {
        const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})), { treatH: h });
        const before = new Set(Object.keys(LB.data.experiments));
        buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-11-17', type: 'D2B', title: 'INV hours', code, setup: su, plate: true });
        const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); return e; };
      const echo = e => e.blocks.find(b => b.title === 'Compound addition (Echo)');
      const read = e => e.blocks.find(b => b.title === 'HiBiT Lytic + read');
      const apply = (e, h) => { e.setup.treatH = h; e.blocks = applySetupToBlocks('D2B', e.setup, e.blocks, undefined, key); };
      const said = (e, b) => String(fillCalcText(b.html, b, e)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      const e = mk('INV_B67A', 6); tick('B67');
      if (!echo(e) || !read(e)) { bad('B67', 'made', 'no Echo or read step'); return; }
      if (read(e).dayOffset !== echo(e).dayOffset || read(e).date !== echo(e).date) bad('B67', 'same day', '6 h of treatment but the read is on day ' + read(e).dayOffset + ' (' + read(e).date + '), the compound on day ' + echo(e).dayOffset);
      if (echo(e).waitMin !== 360) bad('B67', 'wait', 'the compound step\'s wait is ' + echo(e).waitMin + ' min, not the setup\'s 6 h');
      if (/\b6 h\b|note the time/.test(said(e, echo(e)))) bad('B67', 'words', 'the Echo step still writes the hours or "note the time": ' + said(e, echo(e)).slice(0, 220));
      apply(e, 22);
      if (read(e).dayOffset !== echo(e).dayOffset + 1) bad('B67', 'next day', '22 h of treatment but the read is ' + (read(e).dayOffset - echo(e).dayOffset) + ' day(s) after the compound');
      apply(e, 6);
      if (read(e).dayOffset !== echo(e).dayOffset) bad('B67', 'back', 'the read did not come back to the same day with 6 h');
      // a read moved by hand stays where it was put
      const by = mk('INV_B67B', 22); const r = read(by); r.dayOffset += 2; r.date = addDays(r.date, 2); const at = r.dayOffset; apply(by, 6);
      if (read(by).dayOffset !== at) bad('B67', 'by hand', 'a read moved by hand was moved again by the setup');
      // a read with a tick is a record
      const tk = mk('INV_B67C', 22); read(tk).stepDone = { 0: true }; const tat = read(tk).dayOffset; apply(tk, 6);
      if (read(tk).dayOffset !== tat) bad('B67', 'ticked', 'a read with a tick moved');
      // a run made before: 6 h, the read the day after, "note the time" in the step
      const OLD = '<ol><li>Run the Echo picklist onto the seeded {{c.plates}}: {{c.compounds}} per plate at {{c.concs}}, {{c.reps}} each.</li><li>Final DMSO in the well: at most {{c.dmso}}.</li><li>Back to 37 &deg;C for {{treatH}} h &mdash; note the time.</li><li>Attach the run\'s CSV to this experiment on the Files tab.</li></ol>';
      const old = (code, status, mut) => { const x = mk(code, 22), q = echo(x); x.setup.treatH = 6; q.tpl = { title: q.title, html: OLD, pub: q.tpl && q.tpl.pub || '' }; q.html = fillSetup(OLD, x.setup); q.waitMin = 360; x.status = status || 'planned'; if (mut) mut(x, q); return x; };
      const pl = old('INV_B67D'); seedPresets();
      if (/note the time/.test(echo(pl).html) || /note the time/.test(echo(pl).tpl.html)) bad('B67', 'old words', 'a run not started kept "note the time"');
      if (read(pl).dayOffset !== echo(pl).dayOffset) bad('B67', 'old read', 'a run not started kept its read the day after a 6 h treatment');
      const h1 = echo(pl).html, d1 = read(pl).date; seedPresets(); if (echo(pl).html !== h1 || read(pl).date !== d1) bad('B67', 'idempotent', 'a second pass changed the run again');
      const fin = old('INV_B67F', 'done'); const fr = read(fin).dayOffset; seedPresets();
      if (read(fin).dayOffset !== fr) bad('B67', 'finished run', 'a finished run\'s read was moved: it is a record');
    });

    // B68 — TurboID proteomics (PR_TURBOID): the wells each step counts are the wells of the plate map, the timing is the design's, and the control line's biotin does not start from the bait line's.
    if (run('B68')) await guard('B68', 'turboid', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'PR_TURBOID', tpl = LB.data.presets[key];
      if (!tpl) { bad('B68', key, 'the preset is not in the notebook'); return; }
      if (presetBase(key) !== 'PR' || tpl.layout !== 'turboid6' || !tpl.plateOn) bad('B68', 'identity', 'type ' + presetBase(key) + ', layout ' + tpl.layout + ', plateOn ' + tpl.plateOn);
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-11-30', type: 'PR', title: 'INV turboid', code: 'INV_B68', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (!e) { bad('B68', 'create', 'no experiment was made'); return; }
      clean.push(e); tick('B68');
      // the plates: a replicate is a bait plate (6 conditions) and a control plate (4), 4 replicates
      const pl = [e.plate].concat(e.morePlates || []);
      if (pl.length !== 8) { bad('B68', 'plates', pl.length + ' plates, expected 8 (4 replicates x bait + control)'); return; }
      const typesOf = p => Object.keys(p.wells).map(k => p.wells[k].typeId).sort().join();
      pl.forEach((p, i) => { const bait = i % 2 === 0, want = bait ? 'b1,b2,b3,b4,b5,b6' : 'c1,c2,c3,c4';
        if (typesOf(p) !== want) bad('B68', 'plate ' + (i + 1), 'wells ' + typesOf(p) + ', expected ' + want);
        if (p.cellLine !== (bait ? 'mT-LRRC58' : 'mT-EGFP')) bad('B68', 'plate ' + (i + 1) + ' line', 'the plate is for "' + p.cellLine + '"');
        if (String(p.format) !== '6') bad('B68', 'plate ' + (i + 1) + ' format', p.format); });
      // the design: media, dox, biotin, MLN4924 of each condition (Jon's Proteomics List)
      const want = { b1: [0, 1, 0, 0], b2: [0, 1, 1, 0], b3: [0, 0, 1, 0], b4: [0, 1, 1, 1], b5: [1, 1, 1, 0], b6: [1, 1, 1, 1], c1: [0, 1, 1, 0], c2: [0, 1, 1, 1], c3: [1, 1, 1, 0], c4: [1, 1, 1, 1] };
      _TID_CONDS.forEach(c => { if (J([c.cf, c.dox, c.bio, c.mln]) !== J(want[c.id])) bad('B68', 'condition ' + c.id, 'cys-low/dox/biotin/MLN is ' + [c.cf, c.dox, c.bio, c.mln] + ', the list says ' + want[c.id]); });
      const wells = (pred) => { let n = 0; pl.forEach(p => Object.keys(p.wells).forEach(k => { if (pred(_TID_CONDS.find(c => c.id === p.wells[k].typeId))) n++; })); return n; };
      const blk = re => e.blocks.find(b => re.test(b.title)), nW = re => { const b = blk(re); return b && b.calc && b.calc.inputs && +b.calc.inputs.nWells; };
      const CNT = [[/Seeding, bait/, c => c.line === 'b', 24], [/Seeding, control/, c => c.line === 'c', 16], [/without dox, bait/, c => c.line === 'b' && !c.dox, 4],
        [/Dox medium, bait line, normal/, c => c.line === 'b' && c.dox && !c.cf, 12], [/Dox medium, bait line, Cys/, c => c.line === 'b' && c.dox && c.cf, 8],
        [/Dox medium, control line, normal/, c => c.line === 'c' && !c.cf, 8], [/Dox medium, control line, Cys/, c => c.line === 'c' && c.cf, 8],
        [/MLN4924/, c => c.mln, 16], [/Biotin pulse, bait/, c => c.line === 'b' && c.bio, 20], [/Biotin pulse, control/, c => c.line === 'c' && c.bio, 16], [/^Lysis/, c => true, 40]];
      CNT.forEach(([re, pred, n]) => { const got = nW(re), real = wells(pred);
        if (real !== n) bad('B68', String(re) + ' plate', 'the plate has ' + real + ' such wells, the check expects ' + n);
        if (got !== real) bad('B68', String(re) + ' wells', 'the step counts ' + got + ' wells, the plate map has ' + real); });
      // every well takes exactly one medium swap (the five steps together are the 40 wells)
      const swap = [/without dox, bait/, /Dox medium, bait line, normal/, /Dox medium, bait line, Cys/, /Dox medium, control line, normal/, /Dox medium, control line, Cys/].reduce((a, re) => a + (nW(re) || 0), 0);
      if (swap !== 40) bad('B68', 'medium swap', 'the five medium steps cover ' + swap + ' wells, not the 40 on the plates');
      // the days: seeding 0, the swap 1, MLN4924 / biotin / wash / lysis / BCA 2; the waits make T0 to lysis 20 h and sit once each
      const days = e.blocks.map(b => b.dayOffset).join();
      if (days !== '0,0,1,1,1,1,1,2,2,2,2,2,2') bad('B68', 'days', 'steps on days ' + days);
      const waits = e.blocks.map(b => b.waitMin || 0);
      const w = (re) => (blk(re) || {}).waitMin || 0;
      if (w(/Dox medium, control line, Cys/) !== 900 || w(/MLN4924/) !== 180 || w(/Biotin pulse, control/) !== 60) bad('B68', 'waits', 'overnight ' + w(/Dox medium, control line, Cys/) + ' min, MLN4924 ' + w(/MLN4924/) + ' min, biotin ' + w(/Biotin pulse, control/) + ' min (want 900, 180, 60)');
      if (waits.reduce((a, b) => a + b, 0) !== 1140) bad('B68', 'T0 to lysis', 'the waits add up to ' + waits.reduce((a, b) => a + b, 0) + ' min, not the 19 h of the design (15 h, MLN4924 3 h, biotin 1 h)');
      // the control line's biotin starts from the well as the MLN4924 / DMSO left it, not from the bait line's biotin
      const ct = blk(/Biotin pulse, control/), bt = blk(/Biotin pulse, bait/);
      if (!ct || +ct.calc.inputs.wellVolUL !== 2002 || !(ct.calc.own || {}).wellVolUL) bad('B68', 'control biotin', 'starts from ' + (ct && ct.calc.inputs.wellVolUL) + ' µL, own ' + J(ct && ct.calc.own) + ' (want 2,002 µL typed: the wells hold 2,000 + the 2 µL of MLN4924 or DMSO)');
      if (bt && Math.abs(+bt.calc.inputs.wellVolUL - 2002.002) > 0.01) bad('B68', 'bait biotin', 'starts from ' + bt.calc.inputs.wellVolUL + ' µL, not the 2,002 µL the MLN4924 step leaves');
      // the words: no unfilled token, no "the medium", the dox dilutions are the setup's ng/mL from a 1 mg/mL stock
      openExp(e.id); await sleep(80);
      const txt = document.body.innerText; if (/\{\{[^}]*\}\}/.test(txt)) bad('B68', 'tokens', 'an unfilled token on the page: ' + (txt.match(/\{\{[^}]*\}\}/) || [])[0]);
      [['Dox medium, bait line, normal', 'doxNg'], ['Dox medium, control line, normal', 'doxCtrlNg']].forEach(([t, f]) => { const b = blk(new RegExp(t)), d = b && b.calc.inputs.dilution, ng = 1e6 / d;
        if (!b || Math.abs(ng - +e.setup[f]) > 0.01) bad('B68', t, 'the dilution 1:' + Math.round(d) + ' from 1 mg/mL is ' + ng.toFixed(2) + ' ng/mL, the setup says ' + e.setup[f]); });
      // the plates follow the setup's replicates: 2 replicates is 4 plates
      const two = _tidPlates({ nReps: 2, baitLine: 'A', ctrlLine: 'B' }); if (two.length !== 4 || two[1].cellLine !== 'B') bad('B68', 'replicates', '2 replicates make ' + two.length + ' plates');
    });

    // B69 — NanoBRET SPARK screen on a 384-well plate drawn as Jon draws it, the mix spiked into the cells (live and permeabilised).
    // B71 — the D2B 384 map shows the PLAN, from the setup's inputs: top concentration and dilution factor on every well, the title
    // saying the setup's compounds, points and replicates (10 points in duplicate used to be cut to 7 and titled "7 pts"), a series that
    // does not fit down the rows drawn as a block per compound across the columns, compounds down the left half first. The Echo
    // transfer file fills what the map has not got and never writes over the plan; what it dispensed stays with the run.
    if (run('B71')) await guard('B71', 'd2b plan', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'D2B_SEED1', tpl = LB.data.presets[key];
      if (!tpl) { bad('B71', key, 'the preset is not in the notebook'); return; }
      const mk = (code, over) => {
        const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})), over || {});
        const before = new Set(Object.keys(LB.data.experiments));
        buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-12-09', type: 'D2B', title: 'INV plan', code, setup: su, plate: true });
        const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); return e; };
      const e = mk('INV_B71A', { nCompounds: 14, nConc: 10, nReps: 2, topConc: 1000, df: 3 }); tick('B71');
      const W = e.plate.wells, want = i => _fmtConc(1000 / Math.pow(3, i));
      if (e.plate.title !== 'D2B 384 — 14 compounds × 10 pts × 2 replicates') bad('B71', 'title', 'the map is titled "' + e.plate.title + '"');
      for (const [id, i] of [['B2', 0], ['B11', 9], ['B13', 0], ['O22', 9], ['N2', 0]]) if (!W[id] || W[id].conc !== want(i)) bad('B71', 'plan ' + id, id + ' holds ' + (W[id] && W[id].conc) + ', the plan says ' + want(i));
      if (!W.B12 || W.B12.typeId !== 'dmso' || !W.O23 || W.O23.typeId !== 'dmso') bad('B71', 'DMSO', 'DMSO does not close each half (B12, O23)');
      const cl = _plSlots(e.plate).map(s => s.ids[0]).join();
      if (cl !== 'B2,D2,F2,H2,J2,L2,N2,B13,D13,F13,H13,J13,L13,N13') bad('B71', 'order', 'compounds go to blocks ' + cl);
      const heads = plateColLabelsOf(e.plate); if (heads[12] !== want(0) || heads[21] !== want(9)) bad('B71', 'headers', 'the right half is headed "' + heads[12] + '" … "' + heads[21] + '"');
      // a series that fits down the rows stays one compound per column, with the plan on the wells
      const c7 = mk('INV_B71B', { nCompounds: 20, nConc: 7, nReps: 2 });
      if (c7.plate.title !== 'D2B 384 — 20 compounds × 7 pts × 2 replicates' || c7.plate.wells.B2.conc !== want(0) || c7.plate.wells.H2.conc !== want(6) || c7.plate.wells.I2.conc !== want(0)) bad('B71', 'column shape', 'B2 ' + c7.plate.wells.B2.conc + ', H2 ' + c7.plate.wells.H2.conc + ', I2 ' + c7.plate.wells.I2.conc + ', "' + c7.plate.title + '"');
      // the title follows the inputs; one somebody typed does not
      e.setup.nConc = 8; e.setup.nReps = 2; syncExpDerived(e);
      if (e.plate.title !== 'D2B 384 — 14 compounds × 8 pts × 2 replicates') bad('B71', 'title follows', 'after the setup said 8 points the title is "' + e.plate.title + '"');
      e.plate.title = 'My plate'; e.setup.nConc = 9; syncExpDerived(e); if (e.plate.title !== 'My plate') bad('B71', 'typed title', 'a title somebody typed was rewritten to "' + e.plate.title + '"');
      // top concentration and fold in the setup move the plan on the wells that still hold it, and only those
      e.setup.nConc = 10; e.plate.wells.B3.conc = '999 nM';
      const prev = JSON.parse(JSON.stringify(e.setup)), next = Object.assign({}, prev, { topConc: 10000, df: 2 });
      d2bPlanFollows(e, prev, next);
      if (e.plate.wells.B2.conc !== _fmtConc(10000) || e.plate.wells.B4.conc !== _fmtConc(10000 / 4) || e.plate.wells.B3.conc !== '999 nM') bad('B71', 'follows', 'B2 ' + e.plate.wells.B2.conc + ', B4 ' + e.plate.wells.B4.conc + ', B3 ' + e.plate.wells.B3.conc);
      // the Echo calculator says the plan
      const eb = mk('INV_B71C', { nCompounds: 14, nConc: 10, nReps: 2, topConc: 1000, df: 3 }).blocks.find(b => b.title === 'Compound addition (Echo)');
      if (!eb || eb.calc.inputs.topConc !== 1000 || eb.calc.inputs.df !== 3 || !/10 concentrations \(3-fold from 1 µM\)/.test(String(fillCalcText(eb.html, eb, e)).replace(/<[^>]+>/g, ' '))) bad('B71', 'step', 'the Echo step does not say the series: ' + (eb && JSON.stringify(eb.calc.inputs)));
      // the transfer file: plan stays, the dispensed value is kept on the run
      const f = mk('INV_B71D', { nCompounds: 14, nConc: 10, nReps: 2, topConc: 1000, df: 3 }); openExp(f.id);
      const rows = 'ABCDEFGHIJKLMNOP', L = ['Protocol Name,D2B_INV.edr', 'Run Date/Time,2026-12-09 10:00', '', '[DETAILS]',
        'Source Plate Name,Source Well,Destination Plate Name,Destination Well,Transfer Volume,Actual Volume,Sample Name,Fluid Type,Destination Concentration,Destination Concentration Units,Transfer Status'];
      L.push('S,A1,P1,B2,25,25,CPD-X,DMSO,1.081E-06,M,OK', 'S,A1,P1,B3,25,25,CPD-X,DMSO,3.327E-07,M,OK', 'S,A1,P1,E2,25,25,CPD-Y,DMSO,1.081E-06,M,OK');
      const c0 = window.lbConfirm; window.lbConfirm = () => Promise.resolve(true);
      echoImportText(f.id, L.join('\n'), new File([L.join('\n')], 'INV_plan.csv'), false); await sleep(400);
      window.lbConfirm = c0;
      const g = LB.data.experiments[f.id];
      if (g.plate.wells.B2.compound !== 'CPD-X' || g.plate.wells.B2.conc !== want(0) || g.plate.wells.B3.conc !== want(1)) bad('B71', 'transfer', 'after the transfer B2 holds ' + g.plate.wells.B2.compound + ' ' + g.plate.wells.B2.conc + ', B3 ' + g.plate.wells.B3.conc + ' (the plan says ' + want(0) + ', ' + want(1) + ')');
      const run = g.echoRun && g.echoRun.plates && g.echoRun.plates[0] && g.echoRun.plates[0].wells.B2;
      if (!run || !/1\.081/.test(String(run.conc))) bad('B71', 'dispensed', 'the dispensed concentration is not kept with the run: ' + JSON.stringify(run));
      // USC_HB20261117_BET: a map an earlier version already wrote over (the transfer's 1.081 µM / 332.7 nM on the left half, no mark on
      // the wells) is put back on the plan when the experiment is opened, from the run's own record; a figure typed over a well stays.
      const h = mk('INV_B71E', { nCompounds: 14, nConc: 10, nReps: 2, topConc: 1000, df: 3 });
      const dis = ['1.081 µM', '332.7 nM', '83.17 nM'];
      h.echoRun = { format: '384', plates: [{ name: 'P1', wells: { B2: { conc: dis[0] }, B3: { conc: dis[1] }, B4: { conc: dis[2] }, B5: { conc: '37 nM' } } }] };
      ['B2', 'B3', 'B4'].forEach((id, i) => { h.plate.wells[id].conc = dis[i]; });
      h.plate.wells.B5.conc = '36 nM';                       // somebody's own figure, not the transfer's
      if (!syncExpDerived(h)) bad('B71', 'repair', 'opening a map the Echo had written over changed nothing');
      const HW = h.plate.wells;
      if (HW.B2.conc !== want(0) || HW.B3.conc !== want(1) || HW.B4.conc !== want(2)) bad('B71', 'repair', 'after opening B2 ' + HW.B2.conc + ', B3 ' + HW.B3.conc + ', B4 ' + HW.B4.conc + ' (the plan says ' + want(0) + ', ' + want(1) + ', ' + want(2) + ')');
      if (HW.B5.conc !== '36 nM') bad('B71', 'typed', 'a concentration somebody typed was rewritten to ' + HW.B5.conc);
      if (HW.B2.echoConc !== dis[0]) bad('B71', 'kept', 'the dispensed value is not kept on the well: ' + HW.B2.echoConc);
      h.status = 'done'; HW.B2.conc = dis[0]; HW.B2.fromEcho = true; syncExpDerived(h);
      if (HW.B2.conc !== want(0)) bad('B71', 'done', 'a finished run keeps the Echo values on its map: ' + HW.B2.conc);
      // the plate editor's Import reaches the map by another road (applyEchoToPlate); it keeps the plan too, and takes the transfer's where there is none
      const pl = h.plate, dest = { wells: { B2: { compound: 'X', conc: dis[0], vol: 25 }, A1: { compound: 'Y', conc: '5 µM', vol: 25 } } };
      applyEchoToPlate(pl, dest);
      if (pl.wells.B2.conc !== want(0) || pl.wells.B2.echoConc !== dis[0] || pl.wells.A1.conc !== '5 µM') bad('B71', 'editor import', 'B2 ' + pl.wells.B2.conc + ' (echoConc ' + pl.wells.B2.echoConc + '), A1 ' + pl.wells.A1.conc);
    });

    if (run('B69')) await guard('B69', 'nb 384', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const mk = (key, code) => { const tpl = LB.data.presets[key]; if (!tpl) { bad('B69', key, 'the preset is not in the notebook'); return null; }
        const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
        const before = new Set(Object.keys(LB.data.experiments));
        buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-11-25', type: 'NB', title: 'INV 384', code, setup: su, plate: true });
        const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (e) clean.push(e); return e; };
      const ea = mk('NB_SPARK_SCREEN384', 'INV_B69A'), eb = mk('NB_SPARK_SCREEN384_PERM', 'INV_B69B');
      if (!ea || !eb) return; tick('B69');
      const txt = (e, re) => { const b = blocksInRunOrder(e).find(x => re.test(x.title)); return b ? fillCalcText(b.html, b, e).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') : ''; };
      const blk = (e, re) => blocksInRunOrder(e).find(x => re.test(x.title));
      if (PLATE_FLAGS.some(f => f.k === 'edge')) bad('B69', 'flags', 'an edge flag is back: Jon seeds only the wells in use, there is no edge effect to model');
      [['live', ea], ['perm', eb]].forEach(([nm, e]) => {
        const p = e.plate, ids = Object.keys(p.wells || {}), W = id => p.wells[id] || {};
        if (p.format !== '384' || ids.length !== 384) bad('B69', nm + ' plate', 'format ' + p.format + ', ' + ids.length + ' wells');
        const used = ids.filter(i => W(i).typeId !== 'blank');
        if (used.length !== 136) bad('B69', nm + ' wells', used.length + ' wells in use, expected 136 (108 compound + 12 DMSO + 16 controls)');
        const PAIR = 'p:NL-DELE1(CTD)+HT-HRI', DON = 'd:NL-DELE1(CTD)', ACC = 'a:HT-HRI';
        // the image: controls in row B, four wells each with one empty well between (B2-5 -ligand pair, B7-10 donor, B12-15 acceptor, B17-20 mock)
        [[2, PAIR, true], [7, DON], [12, ACC], [17, 'mock']].forEach(([c0, t, nl]) => { for (let n = 0; n < 4; n++) { const w = W('B' + (c0 + n));
          if (w.typeId !== t || !!w.noLig !== !!nl) bad('B69', nm + ' controls', 'B' + (c0 + n) + ' is ' + w.typeId + (w.noLig ? ' -ligand' : '') + ', expected ' + t + (nl ? ' -ligand' : '')); } });
        ['B1', 'B6', 'B11', 'B16', 'B21', 'B24'].forEach(i => { if (W(i).typeId !== 'blank') bad('B69', nm + ' row B', i + ' is not empty'); });
        for (let c = 1; c <= 24; c++) ['A', 'C', 'J', 'P'].forEach(r => { if (W(r + c).typeId !== 'blank') bad('B69', nm + ' empty rows', r + c + ' is in use'); });
        for (const r of 'ABCDEFGHIJKLMNOP') for (const c of [1, 23, 24]) if (W(r + c).typeId !== 'blank') bad('B69', nm + ' rim', r + c + ' is in use: only the wells in use are seeded');
        // compounds: six to a band in triplicate across columns 2-19, the series DOWN the rows (D 100, E 33.3, F 11.1 µM; G, H, I the same for the second band)
        const D = ['100 µM', '33.3 µM', '11.1 µM'];
        for (let k = 0; k < 12; k++) { const band = Math.floor(k / 6), c1 = 2 + (k % 6) * 3; for (let cc = 0; cc < 3; cc++) for (let rr = 0; rr < 3; rr++) {
          const id = 'DEFGHI'[band * 3 + cc] + (c1 + rr), w = W(id);
          if (w.typeId !== PAIR || w.compound !== 'Compound ' + (k + 1) || w.conc !== D[cc]) bad('B69', nm + ' compounds', id + ' is ' + w.compound + ' ' + w.conc + ', expected Compound ' + (k + 1) + ' ' + D[cc]); } }
        // the DMSO block touches the compounds (columns 20-21, no gap) and nothing is beyond it
        for (const r of 'DEFGHI') for (const c of [20, 21]) { const w = W(r + c); if (w.typeId !== PAIR || w.compound !== 'DMSO') bad('B69', nm + ' DMSO', r + c + ' is ' + w.compound + ', expected the DMSO block'); }
        for (const r of 'DEFGHI') if (W(r + '22').typeId !== 'blank') bad('B69', nm + ' column 22', r + '22 is in use');
        const susp = blk(e, /Cell suspension/).calc.inputs, tx = blk(e, /Transfection mix/).calc.inputs;
        if (+susp.cellsPerWell !== 4000 || +susp.volPerWell !== 32 || !susp.withMix || +tx.optimemPerWell !== 4 || !tx.intoCells || +tx.acceptorNg !== 10)
          bad('B69', nm + ' inputs', 'cells ' + susp.cellsPerWell + ' in ' + susp.volPerWell + ' µL, mix ' + tx.optimemPerWell + ' µL, acceptor ' + tx.acceptorNg + ' ng, withMix/intoCells ' + susp.withMix + '/' + tx.intoCells);
        if (+susp.nMinus !== 4 || +susp.nPlus !== 132) bad('B69', nm + ' suspension', 'counts ' + susp.nPlus + ' + / ' + susp.nMinus + ' - ligand, expected 132 / 4');
        const tc = plateTidCounts(e) || {}; if (tc[PAIR] !== 124 || tc[DON] !== 4 || tc[ACC] !== 4 || tc.mock !== 4) bad('B69', nm + ' mix wells', 'wells per mix ' + JSON.stringify(tc) + ', expected 124 pair, 4, 4, 4');
        if (!/36 µL of each tube of cells/.test(txt(e, /Seed the cells/))) bad('B69', nm + ' seeding', 'the seeding does not say 36 µL: ' + txt(e, /Seed the cells/));
        const rd = blk(e, /substrate/).calc.inputs; if (+rd.nWells !== 136) bad('B69', nm + ' read', 'the substrate counts ' + rd.nWells + ' wells, not the 136 in use');
        const all = blocksInRunOrder(e).map(b => fillCalcText(b.html, b, e)).join(' ') + ' ' + blocksInRunOrder(e).map(b => String(pubSentence(b, e) || '')).join(' ');
        if (/onto the \d+ µL of transfection mix|dispense [\d.]+ µL of the mix into every well|dispensed into the plate before the cells|straight onto the transfection mix/i.test(all)) bad('B69', nm + ' wording', 'a step still puts the mix into the wells first');
        if (/edge/i.test(all)) bad('B69', nm + ' edge', 'a step still talks about edge wells');
        if (/\{\{[^}]*\}\}/.test(all)) bad('B69', nm + ' tokens', 'an unfilled token in the steps');
      });
      // an unused well is a hollow ring (no fill), a used one is a pastel fill: the grey the 'Unused' type carried made the blank wells darker than the wells in use (Jon, 2026-11-25)
      if (plateWellColor(ea.plate, { typeId: 'blank' }) !== null) bad('B69', 'unused colour', 'an unused well is painted ' + plateWellColor(ea.plate, { typeId: 'blank' }));
      if (!plateWellColor(ea.plate, ea.plate.wells['D2'])) bad('B69', 'used colour', 'a well in use has no fill');
      if (!/transparent/.test(_plSwatchCss({ id: 'blank', color: '#b9bcc6' }))) bad('B69', 'unused swatch', 'the legend swatch of Unused is filled');
      openExp(ea.id); await sleep(400);
      const pps = [...document.querySelectorAll('.pp-grid .pp-w')];
      if (pps.length) {
        const emptyFilled = pps.filter(el => el.classList.contains('empty') && /background:/.test(el.getAttribute('style') || '')).length;
        const usedHollow = pps.filter(el => !el.classList.contains('empty') && !/background:/.test(el.getAttribute('style') || '')).length;
        const nEmpty = pps.filter(el => el.classList.contains('empty')).length;
        if (emptyFilled || usedHollow || nEmpty !== 384 - 136) bad('B69', 'plate drawing', 'hollow wells ' + nEmpty + ' (expected 248), hollow wells with a fill ' + emptyFilled + ', wells in use without one ' + usedHollow);
      } else bad('B69', 'plate drawing', 'no plate preview was drawn');
      // live: the compounds go on the same day, onto 36 µL (4 µL), after a 2 h wait that follows the seeding; the read is the day after
      const ca = blk(ea, /Compound addition/), sa = blk(ea, /Seed the cells/), ra = blk(ea, /substrate/);
      if (+ca.dayOffset !== 0 || +sa.waitMin !== 120 || +ra.dayOffset !== 1 || +ca.calc.inputs.wellVolUL !== 36 || !/Add 4 µL of the 10×/.test(txt(ea, /Compound addition/)))
        bad('B69', 'live timing', 'compound day ' + ca.dayOffset + ', wait after seeding ' + sa.waitMin + ', read day ' + ra.dayOffset + ', well ' + ca.calc.inputs.wellVolUL + ' µL: ' + txt(ea, /Compound addition/).slice(0, 160));
      if (blocksInRunOrder(ea).some(b => /Digitonin/.test(b.title))) bad('B69', 'live', 'the live run has a digitonin step');
      // permeabilised: seed 36, digitonin 4 µL (day 1) into the 136 wells, then the compound 10x onto 40 µL (4.44 µL), 1 h, read the same day
      const da = blk(eb, /Digitonin/), cb = blk(eb, /Compound addition/), rb = blk(eb, /substrate/);
      if (!da || !/Add 4 µL of the 10×/.test(txt(eb, /Digitonin/)) || !/36 µL already in the well/.test(txt(eb, /Digitonin/)))
        bad('B69', 'perm digitonin', 'the digitonin step says: ' + txt(eb, /Digitonin/));
      if (!cb || +cb.calc.inputs.wellVolUL !== 40 || !/Add 4\.44 µL of the 10×/.test(txt(eb, /Compound addition/)) || +cb.waitMin !== 60 || +cb.dayOffset !== 1 || +rb.dayOffset !== 1)
        bad('B69', 'perm compounds', 'compound well ' + (cb && cb.calc.inputs.wellVolUL) + ' µL, wait ' + (cb && cb.waitMin) + ', days ' + (cb && cb.dayOffset) + '/' + rb.dayOffset);
      if (da && +da.calc.inputs.nWells !== 136) bad('B69', 'perm digitonin wells', 'the digitonin counts ' + da.calc.inputs.nWells + ' wells, not the 136 in use');
    });

    // B72 — a mix spiked into the cells says which tubes of cells to make: one per condition, two where the condition also has wells
    // without the ligand, each with the volume of cells it takes, the ligand state of those cells and the mix of its row at the volume
    // the mix table makes it to. The wells of the tubes are the plate's wells, their cells add up to the two suspensions, and no mix is
    // asked for more than its table makes.
    if (run('B72')) await guard('B72', 'spike tubes', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_SPARK_SCREEN384', tpl = LB.data.presets[key];
      if (!tpl) { bad('B72', key, 'the preset is not in the notebook'); return; }
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-12-11', type: 'NB', title: 'INV tubes', code: 'INV_B72', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (!e) return; clean.push(e); tick('B72');
      const sb = e.blocks.find(b => b.calc && b.calc.kind === 'nbsusp'), v = Object.assign({}, CALC_KINDS.nbsusp.defaults, sb.calc.inputs);
      const ctx = { exp: e, block: sb, tidCounts: plateTidCounts(e), tidNos: plateTidNos(e) };
      // the mix step names the DNA a well really holds: the pair is acceptor + donor, not the acceptor's amount alone
      { const nb = e.blocks.find(b => b.calc && b.calc.kind === 'nbtx'), nv = Object.assign({}, CALC_KINDS.nbtx.defaults, nb.calc.inputs);
        const dn = CALC_VALUES.nbtx(nv, { exp: e, block: nb, tidCounts: plateTidCounts(e), tidNos: plateTidNos(e) }).dnaPerWell;
        const want = nv.acceptorNg * (1 + 1 / +String(nv.ratios).split(/[ ,]+/)[0]);
        if (!new RegExp('DNA per well: ' + want + ' ng in the pair').test(dn)) bad('B72', 'DNA per well', 'the mix step says "' + dn + '", the pair holds ' + want + ' ng'); }
      const T = _nbsuspTubes(v, ctx);
      if (!T) { bad('B72', 'tubes', 'a suspension with the mix spiked in lists no tubes'); return; }
      const wells = T.tubes.reduce((a, t) => a + t.wells, 0), plus = T.tubes.filter(t => t.lig).reduce((a, t) => a + t.wells, 0), minus = wells - plus;
      if (wells !== +v.nPlus + +v.nMinus || plus !== +v.nPlus || minus !== +v.nMinus) bad('B72', 'wells', 'tubes hold ' + plus + ' + / ' + minus + ' - ligand wells, the suspension says ' + v.nPlus + ' / ' + v.nMinus);
      if (T.tubes.length !== 5) bad('B72', 'tube count', T.tubes.length + ' tubes (' + T.tubes.map(t => t.c.name + (t.lig ? ' +' : ' -')).join('; ') + '), expected pair + / pair - / donor / acceptor / mock');
      const cellsUL = T.tubes.reduce((a, t) => a + t.cellsUL, 0), want = (+v.nPlus + +v.nMinus) * +v.volPerWell * (+v.excess || 1);
      if (Math.abs(cellsUL - want) > 1e-6) bad('B72', 'cells', 'tubes take ' + cellsUL + ' µL of cells, the suspensions make ' + want);
      const html = expCalcRecipe(sb, e).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      if (!/Tubes of cells — 5 tubes/.test(html) || !/Add mix/.test(html) || /is asked for/.test(html)) bad('B72', 'table', 'the recipe says: ' + html.slice(0, 260));
      const step = fillCalcText(sb.html, sb, e).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      if (!/5 tubes of cells as in the table/.test(step) || /Split the cells/.test(step)) bad('B72', 'step', 'the step says: ' + step.slice(0, 300));
      // a mix asked for more than its table makes is said
      const tb = e.blocks.find(b => b.calc && b.calc.kind === 'nbtx'), ex0 = tb.calc.inputs.excess; tb.calc.inputs.excess = 1;
      const low = expCalcRecipe(sb, e).replace(/<[^>]+>/g, ' ');
      tb.calc.inputs.excess = ex0;
      if (!/is asked for/.test(low)) bad('B72', 'overdrawn', 'tubes that ask a mix for more than its table makes are not flagged');
      // only the pair mix to the cells, the controls and the no-ligand wells with their mix in the well first (the 10% rule: mix 10, cells 90)
      tb.calc.inputs.ctlInWell = true;
      const H = _nbsuspTubes(v, ctx);
      if (!H || H.tubes.length !== 3) bad('B72', 'hybrid tubes', 'with the controls in the wells there are ' + (H && H.tubes.length) + ' tubes, expected the pair + the + ligand cells + the − ligand cells');
      else {
        const sp = H.tubes.filter(t => t.spike), pl = H.tubes.filter(t => !t.spike);
        if (sp.length !== 1 || sp[0].wells !== 120 || !(sp[0].mixUL > 0)) bad('B72', 'hybrid pair', 'the spiked tube holds ' + (sp[0] && sp[0].wells) + ' wells (expected 120)');
        if (pl.some(t => t.mixUL !== 0) || pl.filter(t => t.lig).reduce((a, t) => a + t.wells, 0) !== 12 || pl.filter(t => !t.lig).reduce((a, t) => a + t.wells, 0) !== 4) bad('B72', 'hybrid plain', 'plain tubes: ' + JSON.stringify(pl.map(t => [t.lig, t.wells, t.mixUL])));
        const iw = H.inwell.reduce((a, w) => a + w.wells, 0); if (iw !== 16) bad('B72', 'hybrid in the wells', iw + ' wells get their mix in the well, expected 16 (4 no-ligand pair, donor, acceptor, mock)');
        const all = H.tubes.reduce((a, t) => a + t.wells, 0); if (all !== +v.nPlus + +v.nMinus) bad('B72', 'hybrid wells', 'tubes hold ' + all + ' wells, the suspension says ' + (+v.nPlus + +v.nMinus));
      }
      const hh = expCalcRecipe(sb, e).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      if (!/Tubes of cells — 3 tubes/.test(hh) || /Mix into the wells first/.test(hh) || /is asked for/.test(hh)) bad('B72', 'hybrid table', 'the recipe says: ' + hh.slice(0, 260));
    });

    // B54 — words round the plate: what a column or a row is, written beside it.
    if (run('B54')) await guard('B54', 'plate labels', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_BIO_RTX96', tpl = LB.data.presets[key];
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV labels', code: 'INV_B54', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (!e) { bad('B54', 'create', 'no experiment was made'); return; }
      clean.push(e); openExp(e.id); tick('B54');
      const hit = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
      const q = s => [...document.querySelectorAll(s)];
      const sel = async (r0, r1, c0, c1) => { PL.sel = {}; for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) PL.sel[wellIdOf(r, c)] = 1; plRender(); await sleep(40); };
      const key1 = ev => ({ key: ev, preventDefault() {}, stopPropagation() {} });
      const say = async (side, a, b, text, id) => { if (!id) { if (side === 't' || side === 'b') await sel(0, 0, a, b); else await sel(a, b, 0, 0); } plEdgeOpen(side, a, b, id || null); const i = document.getElementById('pl-note-in'); i.value = text; plEdgeKey(key1('Enter')); await sleep(40); };
      openPlateEditor('exp:' + e.id); await sleep(80);
      // the + offers: four sides, over exactly the selection; none without one
      await sel(0, -1, 0, -1);
      if (q('.pl-ng').length) bad('B54', 'no selection', 'the dashed + is offered with nothing selected');
      await sel(2, 4, 2, 3);
      const want = ['t-2-3', 'b-2-3', 'l-2-4', 'r-2-4'], have = q('.pl-ng').map(n => n.getAttribute('data-g')).sort();
      if (want.slice().sort().join() !== have.join()) bad('B54', 'offer', 'selection C3:E4 should offer ' + want.join(' ') + ', the plate offers ' + have.join(' '));
      // type: one label over the columns, one over everything (it goes outside), one beside the rows, one under, one on the right
      await say('t', 2, 3, '+ MG132');
      const p = plCur();
      if (!p.edges || p.edges.length !== 1 || p.edges[0].text !== '+ MG132') { bad('B54', 'typed', 'Enter did not store the label: ' + JSON.stringify(p.edges)); return; }
      await say('t', 0, 11, 'Compound A');
      await say('t', 2, 3, 'Second on the same columns');
      await say('l', 2, 4, 'HEK293 + ligand');
      await say('b', 0, 11, 'Dose: 3-fold from 1 µM');
      await say('r', 0, 7, 'n = 3');
      const nt = q('#pl-grid .pl-nt'), byText = t => nt.find(n => n.textContent.trim() === t);
      if (nt.length !== 6) { bad('B54', 'drawn', nt.length + ' labels drawn, expected 6'); return; }
      const row = n => parseInt(n.style.gridRow, 10);
      if (!(row(byText('Compound A')) < row(byText('+ MG132')))) bad('B54', 'stack', 'the wide label is not outside the narrow one (rows ' + row(byText('Compound A')) + ' / ' + row(byText('+ MG132')) + ')');
      if (row(byText('Second on the same columns')) === row(byText('+ MG132'))) bad('B54', 'same columns', 'two labels over the same columns share a row');
      // nothing written round the plate sits on a well, a header, or another label
      const solid = [...q('#pl-grid .pl-w'), ...q('#pl-grid .pl-colh'), ...q('#pl-grid .pl-rowh'), ...q('#pl-grid .pl-cl')].map(n => n.getBoundingClientRect());
      const nr = nt.map(n => n.getBoundingClientRect());
      nr.forEach((r, i) => {
        if (solid.some(s => hit(r, s))) bad('B54', 'on the plate', 'label "' + nt[i].textContent.trim() + '" sits on a well or a header');
        nr.forEach((r2, j) => { if (j > i && hit(r, r2)) bad('B54', 'overlap', 'labels "' + nt[i].textContent.trim() + '" and "' + nt[j].textContent.trim() + '" overlap'); });
      });
      // beside means beside: above the column numbers, left of the row letters, right of the last column, under the last row
      const colh = q('#pl-grid .pl-colh')[0].getBoundingClientRect(), rowh = q('#pl-grid .pl-rowh')[0].getBoundingClientRect(), lastW = q('#pl-grid .pl-w').pop().getBoundingClientRect();
      const rOf = t => byText(t).getBoundingClientRect();
      if (rOf('Compound A').bottom > colh.top + 1) bad('B54', 'above', 'a label over the columns is not above the column numbers');
      if (rOf('HEK293 + ligand').right > rowh.left + 1) bad('B54', 'left', 'a label beside the rows is not left of the row letters');
      if (rOf('n = 3').left < lastW.right - 1) bad('B54', 'right', 'a label on the right is not right of the last column');
      if (rOf('Dose: 3-fold from 1 µM').top < lastW.bottom - 1) bad('B54', 'below', 'a label under the plate is not under the last row');
      // it spans what it was written over
      const c3 = q('#pl-grid .pl-colh')[2].getBoundingClientRect(), c4 = q('#pl-grid .pl-colh')[3].getBoundingClientRect(), mg = rOf('+ MG132');
      if (Math.abs(mg.left - c3.left) > 2 || Math.abs(mg.right - c4.right) > 2) bad('B54', 'span', 'the label over columns 3–4 spans ' + Math.round(mg.left) + '–' + Math.round(mg.right) + ', the columns ' + Math.round(c3.left) + '–' + Math.round(c4.right));
      // edit, remove, undo
      const id = p.edges.find(n => n.text === '+ MG132').id;
      await say('t', 2, 3, '+ MG132 10 µM', id);
      if (p.edges.find(n => n.id === id).text !== '+ MG132 10 µM') bad('B54', 'edit', 'editing a label did not change it');
      await say('t', 2, 3, '', id);
      if (p.edges.length !== 5) bad('B54', 'remove', 'an empty label should remove it: ' + p.edges.length + ' left');
      lbUndo(); await sleep(60);
      if (plCur().edges.length !== 6) bad('B54', 'undo', 'undo did not bring the removed label back (' + plCur().edges.length + ')');
      // a mouse press elsewhere keeps what was typed
      await sel(0, 0, 2, 3); plEdgeOpen('t', 2, 3, null); document.getElementById('pl-note-in').value = 'kept'; document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await sleep(40);
      if (!plCur().edges.some(n => n.text === 'kept')) bad('B54', 'click away', 'clicking away lost what was typed');
      // beyond the plate is not drawn, whatever format it is switched to
      if (plateEdges({ format: '24', edges: [{ id: 'z', side: 't', a: 10, b: 11, text: 'x' }, { id: 'y', side: 'l', a: 3, b: 9, text: 'y' }] }).items.length !== 1) bad('B54', 'range', 'a label past the last column is still drawn, or one running past the last row is dropped');
      // move, pull an end, drop on the other side, re-cover from a selection; a press that does not travel still edits
      await say('t', 9, 9, 'drag me');
      const noteOf = t => q('#pl-grid .pl-nt').find(n => n.textContent.trim() === t), edge = t => plCur().edges.find(n => n.text === t);
      const mouse = (type, x, y, tgt) => (tgt || document).dispatchEvent(new MouseEvent(type, { bubbles: true, clientX: x, clientY: y, button: 0 }));
      const centre = r => [(r.left + r.right) / 2, (r.top + r.bottom) / 2];
      const colX = i => centre(q('#pl-grid .pl-colh')[i].getBoundingClientRect())[0];
      const wellsB = () => { const r = q('#pl-grid .pl-w').map(n => n.getBoundingClientRect()); return Math.max(...r.map(x => x.bottom)); };
      const drag = async (el0, x1, y1) => { const [x0, y0] = centre(el0.getBoundingClientRect()); mouse('mousedown', x0, y0, el0); mouse('mousemove', x1, y1); mouse('mouseup', x1, y1); await sleep(40); };
      let nd = noteOf('drag me'), yy = centre(nd.getBoundingClientRect())[1];
      await drag(nd, colX(6), yy);
      if (edge('drag me').a !== 6 || edge('drag me').b !== 6) bad('B54', 'move', 'dragging a label from column 10 to column 7 left it over ' + edge('drag me').a + '–' + edge('drag me').b);
      await drag(noteOf('drag me').querySelector('[data-h=b]'), colX(8), yy);
      if (edge('drag me').a !== 6 || edge('drag me').b !== 8) bad('B54', 'pull end', 'pulling the right end to column 9 gave ' + edge('drag me').a + '–' + edge('drag me').b);
      await drag(noteOf('drag me').querySelector('[data-h=a]'), colX(5), yy);
      if (edge('drag me').a !== 5 || edge('drag me').b !== 8) bad('B54', 'pull start', 'pulling the left end to column 6 gave ' + edge('drag me').a + '–' + edge('drag me').b);
      await drag(noteOf('drag me'), centre(noteOf('drag me').getBoundingClientRect())[0], wellsB() + 20);
      if (edge('drag me').side !== 'b' || edge('drag me').a !== 5 || edge('drag me').b !== 8) bad('B54', 'other side', 'dropping a label under the plate left it on ' + edge('drag me').side + ' over ' + edge('drag me').a + '–' + edge('drag me').b);
      noteOf('drag me').click(); await sleep(20);
      if (PLE.open) { bad('B54', 'click after drag', 'the click that ends a drag opened the label for editing'); plEdgeClose(); }
      await sleep(450);
      const dn = noteOf('drag me'), dr = centre(dn.getBoundingClientRect()); mouse('mousedown', dr[0], dr[1], dn); mouse('mouseup', dr[0], dr[1]); dn.click(); await sleep(40);
      if (!PLE.open || PLE.open.id !== edge('drag me').id) bad('B54', 'click', 'a press that did not travel did not open the label for editing'); plEdgeClose();
      await sel(0, 0, 1, 2); plEdgeOpen('b', 5, 8, edge('drag me').id);
      if (document.getElementById('pl-np-cov').style.display === 'none') bad('B54', 'cover offered', 'a selection that is elsewhere is not offered as the label\'s new cover');
      plEdgeCover(); plEdgeKey(key1('Enter')); await sleep(40);
      if (edge('drag me').a !== 1 || edge('drag me').b !== 2) bad('B54', 'cover', '"Cover the selection" gave ' + edge('drag me').a + '–' + edge('drag me').b + ', expected 1–2');
      await say('b', 1, 2, '', edge('drag me').id);
      // a phone has no spare column (the empty ones go): the grid must still be a track list, with the labels still beside the plate
      const wide0 = window._plWide, pc = plCur(), kept = pc.edges; pc.edges = kept.filter(n => n.side === 't' || n.side === 'b'); window._plWide = () => false; plRender(); await sleep(40);
      const gridEl = document.getElementById('pl-grid'), tracks = getComputedStyle(gridEl).gridTemplateColumns.trim().split(/\s+/).length, geoN = PL.gg.geo.Lc + 1 + 12 + PL.gg.geo.R;
      window._plWide = wide0; pc.edges = kept; plRender(); await sleep(40);
      if (tracks !== geoN) bad('B54', 'narrow', 'with no spare columns the plate grid has ' + tracks + ' column tracks, its layout says ' + geoN + ' (an invalid template is dropped and the old one stays)');
      closePlateEditor(); await sleep(80);
      const E = LB.data.experiments[e.id];   // an undo puts the record back as a new object
      // the card on the experiment page
      openExp(e.id); await sleep(120);
      const card = document.querySelector('.exp-plates .blk-plate');
      if (!card) { bad('B54', 'card', 'no plate card'); return; }
      const cn = [...card.querySelectorAll('.pl-nt')], cw = [...card.querySelectorAll('.pp-w')].map(n => n.getBoundingClientRect());
      if (cn.length !== (E.plate.edges || []).length) bad('B54', 'card', 'the card shows ' + cn.length + ' labels, the plate has ' + (E.plate.edges || []).length);
      cn.forEach(n => { const r = n.getBoundingClientRect(); if (cw.some(w => hit(r, w))) bad('B54', 'card on wells', 'label "' + n.textContent.trim() + '" sits on a well of the card'); });
      // the PNG grows to hold them, on both axes
      const size = pl => { const o = HTMLCanvasElement.prototype.toBlob; let s = null; HTMLCanvasElement.prototype.toBlob = function (cb) { s = [this.width, this.height]; cb(null); }; try { plateToPNG(pl, 't.png'); } finally { HTMLCanvasElement.prototype.toBlob = o; } return s; };
      const bare = JSON.parse(JSON.stringify(E.plate)); delete bare.edges;
      const s0 = size(bare), s1 = size(E.plate);
      if (!s0 || !s1 || s1[0] <= s0[0] || s1[1] <= s0[1]) bad('B54', 'png', 'the PNG does not grow for its labels: ' + JSON.stringify(s0) + ' → ' + JSON.stringify(s1));
      // the print table is still a rectangle, and says every label
      const div = document.createElement('div'); div.innerHTML = printPlateHtml(E.plate, 'Plate', {});
      const tbl = div.querySelector('table.pk-g'); if (!tbl) { bad('B54', 'print', 'no print table'); return; }
      const occ = []; [...tbl.rows].forEach((tr, r) => { occ[r] = occ[r] || []; let c = 0; [...tr.cells].forEach(td => { while (occ[r][c]) c++; for (let i = 0; i < td.rowSpan; i++) { occ[r + i] = occ[r + i] || []; for (let j = 0; j < td.colSpan; j++) occ[r + i][c + j] = 1; } c += td.colSpan; }); });
      const rowsOcc = occ.slice(0, tbl.rows.length), widths = rowsOcc.map(o => o.length), holes = rowsOcc.filter(o => Array.from(o).some(v => !v)).length;
      if (new Set(widths).size !== 1 || holes) bad('B54', 'print table', 'the print table is not a rectangle: row widths ' + [...new Set(widths)].join('/') + ', ' + holes + ' rows with holes');
      const ptxt = tbl.textContent; E.plate.edges.forEach(n => { if (ptxt.indexOf(n.text.slice(0, 8)) < 0) bad('B54', 'print text', 'the print table lacks "' + n.text + '"'); });
      // a layout copied to the next plate brings them, as copies
      const t2 = newPlate('96'); _plCopyLayout(E.plate, t2);
      if (!t2.edges || t2.edges.length !== E.plate.edges.length || t2.edges === E.plate.edges) bad('B54', 'copy', 'a copied layout does not carry its labels (or shares them with the source)');
    });

    // B58 — a dose series in mass per volume (doxycycline, a ligand, an antibody), and a button that clears the whole plate.
    if (run('B58')) await guard('B58', 'mass series, clear plate', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_BIO_RTX96', tpl = LB.data.presets[key];
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV mass series', code: 'INV_B58', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (!e) { bad('B58', 'create', 'no experiment was made'); return; }
      clean.push(e); e.plate = newPlate('96'); delete e.morePlates; openExp(e.id); tick('B58');
      const q = s => [...document.querySelectorAll(s)];
      const sel = async (r0, r1, c0, c1) => { PL.sel = {}; for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) PL.sel[wellIdOf(r, c)] = 1; plRender(); await sleep(40); };
      openPlateEditor('exp:' + e.id); await sleep(80);
      plSetDosing(true); plSetMode('dose'); await sleep(40);
      // the unit list offers mass per volume beside molar
      await sel(0, 1, 0, 5);
      const units = q('#pl-dose-unit option').map(o => o.value);
      ['nM', 'µM', 'mM', 'ng/mL', 'µg/mL', 'mg/mL'].forEach(u => { if (units.indexOf(u) < 0) bad('B58', 'units', 'the dilution unit list has no ' + u + ': ' + units.join(' ')); });
      // a two-fold series from 10 µg/mL over two rows of six
      PL.doseTop = '10'; PL.doseUnit = 'µg/mL'; PL.doseFold = '2'; await sel(0, 1, 0, 5); plApplySeries(); await sleep(40);
      let p = plCur(); const want = ['10 µg/mL', '5 µg/mL', '2.5 µg/mL', '1.25 µg/mL', '625 ng/mL'];
      want.forEach((w, c) => { const got = (p.wells[wellIdOf(0, c)] || {}).conc, got2 = (p.wells[wellIdOf(1, c)] || {}).conc;
        if (got !== w || got2 !== w) bad('B58', 'series', 'column ' + (c + 1) + ' should hold ' + w + ', the wells hold ' + got + ' / ' + got2); });
      if (Object.keys(p.wells).some(id => /\d (f|p|n|µ|m)?M$/.test(p.wells[id].conc || ''))) bad('B58', 'family', 'a mass series was written in molar units');
      // it is read as a series: shaded high to low, headed by its columns, described as a two-fold series, and never taken for nM
      const view = plateView(p), sh = id => view._shW.get(p.wells[id]);
      if (sh('A1') !== 0 || !(sh('A6') > 0.7)) bad('B58', 'shade', 'a mass series is not shaded high to low: ' + sh('A1') + ' … ' + sh('A6'));
      const cl = plateColLabelsOf(p); if (cl[0] !== '10 µg/mL') bad('B58', 'headers', 'the columns are not headed by their concentration: ' + JSON.stringify(cl));
      const desc = _concDesc(p, ['A1', 'A2', 'A3', 'A4', 'A5', 'A6']); if (!/2-fold/.test(desc) || !/µg\/mL/.test(desc)) bad('B58', 'description', 'the layout sentence does not describe the series: ' + desc);
      if (!isNaN(_parseConcNM('10 µg/mL'))) bad('B58', 'not nM', '_parseConcNM reads a mass concentration as nM');
      const top0 = e.setup.topConc; plateDoseSeries(p); syncSetupFromPlate(LB.data.experiments[e.id]);
      if (plateDoseSeries(p) !== null) bad('B58', 'setup', 'a mass series was offered to the setup as a molar top concentration');
      if (LB.data.experiments[e.id].setup.topConc !== top0) bad('B58', 'setup moved', 'the setup top concentration was rewritten from a mass series');
      if (_fmtMass(0.5) !== '500 pg/mL' || _fmtMass(1e6) !== '1 mg/mL' || _fmtMass(999.95) !== '1 µg/mL') bad('B58', 'format', '_fmtMass: ' + [_fmtMass(0.5), _fmtMass(1e6), _fmtMass(999.95)].join(' | '));
      // molar is as it was
      PL.doseTop = '1000'; PL.doseUnit = 'nM'; PL.doseFold = '3'; await sel(3, 3, 0, 3); plApplySeries(); await sleep(40);
      p = plCur(); if ((p.wells.D1 || {}).conc !== '1 µM' || (p.wells.D4 || {}).conc !== '37 nM') bad('B58', 'molar', 'a molar series changed: ' + (p.wells.D1 || {}).conc + ' … ' + (p.wells.D4 || {}).conc);
      // clear plate: the button is there on every step, asks, empties wells, blocks and every label, keeps format/title/palette, and Undo brings it all back
      plSetMode('plate'); await sleep(30);
      const btn = document.getElementById('pl-clearall'); if (!btn || !btn.offsetParent) { bad('B58', 'button', 'there is no visible Clear plate button'); return; }
      p = plCur(); p.title = 'Mine'; p.colTitle = 'Dose'; p.colLabels = Object.assign({}, p.colLabels, { 7: 'x' }); p.groups = { g1: { label: 'Block' } }; p.wells.A8 = { typeId: p.types[0].id, groupId: 'g1' };
      p.edges = [{ id: 'n1', side: 't', a: 0, b: 3, text: '+ dox' }]; plRender(); await sleep(40);
      const nWells = Object.keys(p.wells).length, nTypes = p.types.length, fmt = p.format;
      const lc = window.lbConfirm; let asked = 0;
      try {
        window.lbConfirm = () => { asked++; return Promise.resolve(false); }; btn.click(); await sleep(60);
        if (!asked || Object.keys(plCur().wells).length !== nWells) bad('B58', 'confirm', 'Clear plate did not ask first, or cleared when told no');
        window.lbConfirm = () => { asked++; return Promise.resolve(true); }; btn.click(); await sleep(80);
        p = plCur();
        if (Object.keys(p.wells || {}).length || p.groups || p.colLabels || p.colTitle || p.edges) bad('B58', 'cleared', 'something is left on the plate: ' + JSON.stringify({ w: Object.keys(p.wells || {}).length, g: p.groups, c: p.colLabels, t: p.colTitle, e: p.edges }));
        if (p.format !== fmt || p.title !== 'Mine' || p.types.length !== nTypes) bad('B58', 'kept', 'Clear plate took the format, title or palette with it');
        if (q('#pl-grid .pl-nt').length || q('#pl-grid .pl-w.on, #pl-grid .pl-w.sel').length) bad('B58', 'grid', 'the grid still draws labels or a selection after Clear plate');
        const n0 = asked; btn.click(); await sleep(60); if (asked !== n0) bad('B58', 'empty', 'Clear plate asks about a plate that is already empty');
        lbUndo(); await sleep(80); p = plCur();
        if (Object.keys(p.wells || {}).length !== nWells || !p.edges || p.edges.length !== 1 || !p.colLabels || p.colTitle !== 'Dose') bad('B58', 'undo', 'Undo did not bring the cleared plate back (' + Object.keys(p.wells || {}).length + ' wells)');
      } finally { window.lbConfirm = lc; }
      closePlateEditor(); await sleep(60);
    });

    // B59 — a series shows in colour, typed concentrations are painted in the arrow's order, a block's name turns to fit.
    if (run('B59')) await guard('B59', 'typed series, colour, names', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'AL_SUREFIRE384', tpl = LB.data.presets[key];
      if (!tpl) { bad('B59', 'setup', 'the AlphaLISA 384 preset is not in the notebook'); return; }
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-11-01', type: 'EXP', title: 'INV typed series', code: 'INV_B59', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); if (!e) { bad('B59', 'create', 'no experiment was made'); return; }
      clean.push(e); openExp(e.id); tick('B59');
      const sel = async (r0, r1, c0, c1) => { PL.sel = {}; for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) PL.sel[wellIdOf(r, c)] = 1; plRender(); await sleep(40); };
      const setList = async txt => { const ta = document.getElementById('pl-dose-list'); if (!ta) { bad('B59', 'textarea', 'Type the values has no box to type in'); return false; } ta.value = txt; ta.dispatchEvent(new Event('input', { bubbles: true })); await sleep(30); return true; };
      openPlateEditor('exp:' + e.id); await sleep(120);
      let p = plCur(); p.wells = {}; p.groups = {}; p.colLabels = {}; plSetDosing(true); plSetMode('dose'); await sleep(40);
      // (1) the series is drawn in colour on a plate whose own palette has no "Dose series" (the two kits of the AlphaLISA halves)
      if (plateTypes(p).some(t => t.id === 'dose')) bad('B59', 'setup', 'the layout already has a dose type, so this does not test the missing palette');
      PL.doseTop = '1000'; PL.doseUnit = 'nM'; PL.doseFold = '3'; PL.dir = 'right'; PL.doseMode = 'fold'; await sel(0, 1, 0, 5); plApplySeries(); await sleep(40);
      p = plCur(); let view = plateView(p);
      const colorOf = id => plateWellColor(view, p.wells[id]);
      if (!colorOf('A1') || !colorOf('A6') || colorOf('A1') === colorOf('A6')) bad('B59', 'colour', 'a series painted on fresh wells has no colour or no gradient: ' + colorOf('A1') + ' … ' + colorOf('A6'));
      if (!plateTypes(p).some(t => t.id === 'dose')) bad('B59', 'palette', 'the Dose series type was not added to the palette the wells use');
      const stray = { typeId: 'nothing-here', conc: '10 nM' };   // a stored plate from before: a typed well whose type the plate does not have
      if (!plateWellColor(view, stray)) bad('B59', 'stored', 'a well with a concentration and a type the plate lacks is drawn in no colour');
      // (2) typed concentrations
      p.wells = {}; plRender(); PL.dir = null; PL.lastDir = null; PL.doseUnit = 'µM'; await sel(0, 1, 0, 3); plSetDoseMode('list'); await sleep(40);
      if (!(await setList('10\n3.3 uM\n1,1\n0.37 nM'))) return;
      const rd = _plParseList(PL.doseList, 'µM');
      if (rd.vals.map(x => x.conc).join('|') !== '10 µM|3.3 µM|1.1 µM|0.37 nM') bad('B59', 'read', 'the list was read as ' + rd.vals.map(x => x.conc).join('|'));
      const wr = _plParseList('1.2345 µM\t2\tDMSO\t5 ng/mL', 'nM');
      if (wr.vals.map(x => x.conc).join('|') !== '1.2345 µM|2 nM' || wr.bad.join() !== 'DMSO,5 ng/mL' || !wr.mixed) bad('B59', 'read2', 'a row from Excel: ' + JSON.stringify(wr));
      const row = r => [0, 1, 2, 3].map(c => (plCur().wells[wellIdOf(r, c)] || {}).conc).join('|');
      PL.dir = 'right'; plRenderSide(); await sleep(20); await setList('10\n3.3 uM\n1,1\n0.37 nM'); plApplySeries(); await sleep(40);
      if (row(0) !== '10 µM|3.3 µM|1.1 µM|0.37 nM' || row(1) !== row(0)) bad('B59', 'right', '→ should put the first value on the left in both lines: ' + row(0) + ' / ' + row(1));
      PL.dir = 'left'; plRenderSide(); await sleep(20); await setList('10\n3.3 uM\n1,1\n0.37 nM'); plApplySeries(); await sleep(40);
      if (row(0) !== '0.37 nM|1.1 µM|3.3 µM|10 µM') bad('B59', 'left', '← should put the first value on the right: ' + row(0));
      PL.dir = 'down'; plRenderSide(); await sleep(20); plSetDoseFill('wells'); await sel(2, 3, 0, 1); PL.dir = 'down'; plRenderSide(); await sleep(20); await setList('1\n2\n3\n4');
      plApplySeries(); await sleep(40);
      const at = id => (plCur().wells[id] || {}).conc;
      if ([at('C1'), at('D1'), at('C2'), at('D2')].join('|') !== '1 µM|2 µM|3 µM|4 µM') bad('B59', 'down wells', '↓ one value per well should run down column 1 then column 2: ' + [at('C1'), at('D1'), at('C2'), at('D2')].join('|'));
      PL.dir = 'up'; plRenderSide(); await sleep(20); plApplySeries(); await sleep(40);
      if ([at('D1'), at('C1'), at('D2'), at('C2')].join('|') !== '1 µM|2 µM|3 µM|4 µM') bad('B59', 'up wells', '↑ one value per well should start at the bottom: ' + [at('D1'), at('C1'), at('D2'), at('C2')].join('|'));
      view = plateView(plCur()); if (!(view._shW.get(plCur().wells.C2) === 0 && view._shW.get(plCur().wells.D1) > 0.7)) bad('B59', 'shade', 'typed values are not shaded high to low');
      await sel(4, 4, 0, 2); await setList('1\n2'); const pv = document.getElementById('pl-prev').textContent;
      if (!/stay empty|left over|1 well|3 wells/.test(pv)) bad('B59', 'preview', 'the preview does not say the list and the selection differ: ' + pv);
      PL.doseMode = 'fold'; plRenderSide();
      // (3) a block's name turns up its side when it does not fit across, and stays across when it does
      p = plCur(); p.wells = {}; p.groups = {}; plRender(); PL.doseTop = '1000'; PL.dir = 'down'; PL.doseMode = 'fold'; await sel(0, 6, 1, 4); plApplySeries(); PL.reps = 2; await sel(0, 6, 1, 4); plSetSplit('cols'); plMakeCompounds(); await sleep(60);
      const L = _plCpdList(plCur()); if (L.length < 2) { bad('B59', 'blocks', 'two compound blocks were not made'); return; }
      plNameSet(L[0].gid, 'A very long compound name that cannot fit across two wells'); plNameSet(L[1].gid, 'X'); await sleep(80);
      const gls = [...document.querySelectorAll('#pl-grid .pl-gl')];
      if (gls.length < 2 || !gls[0].classList.contains('rot')) bad('B59', 'rotate', 'a name too long for its block did not turn up its side in the editor');
      if (gls[1] && gls[1].classList.contains('rot')) bad('B59', 'short', 'a name that fits was turned');
      closePlateEditor(); await sleep(150);
      const pps = [...document.querySelectorAll('.blk-plate .pp-gl')];
      if (!pps.some(g => g.classList.contains('rot'))) bad('B59', 'card', 'the plate card did not turn the long name up its side');
      const dl0 = window._dl; let png = 0; window._dl = () => { png++; };
      try { plateToPNG(plCur ? (plateOf('exp:' + e.id)) : null, 'x'); await sleep(200); } catch (x) { bad('B59', 'png', 'the PNG threw: ' + x.message); } finally { window._dl = dl0; }
    });

    // B28 — a date typed into Repeat is a real day or it is refused.
    if (run('B28')) await guard('B28', 'repeat date', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'CTG', tpl = LB.data.presets[key];
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      const before0 = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'CTG', title: 'INV repeat', code: 'INV_B28_20261001', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before0.has(x.id)); clean.push(e);
      const orig = window.lbPrompt; let asked = null;
      try {
        for (const v of ['banana', '12/10/2026', '2026-13-01', '2026-02-30', '  ', '2026-10-14']) {
          const before = new Set(Object.keys(LB.data.experiments));
          window.lbPrompt = (label, value, opts) => { asked = opts || {}; return Promise.resolve(v); };
          repeatExperiment(e.id); await sleep(80); tick('B28');
          const made = Object.values(LB.data.experiments).filter(x => !before.has(x.id)); made.forEach(m => clean.push(m));
          if (!asked || asked.type !== 'date') bad('B28', JSON.stringify(v), 'Repeat does not ask with the date picker');
          const dirty = made.some(m => !/^\d{4}-\d{2}-\d{2}$/.test(m.startDate) || (m.blocks || []).some(b => !/^\d{4}-\d{2}-\d{2}$/.test(b.date || '')) || /[\/\s]|NaN|banana/.test(m.code || ''));
          if (dirty) bad('B28', JSON.stringify(v), 'the replicate has a step or a code that is not a real date: ' + made.map(m => m.code + ' ' + m.startDate).join(', '));
          const real = v === '2026-10-14';
          if (real && made.length !== 1) bad('B28', JSON.stringify(v), 'a real day made ' + made.length + ' replicates');
          if (!real && v.trim() && made.length) bad('B28', JSON.stringify(v), 'a date that is not a day still made a replicate');
          made.forEach(m => delete LB.data.experiments[m.id]); delete e.repGroup; delete e.repIndex;
        }
      } finally { window.lbPrompt = orig; }
    });

    // B30 — every dialog is a dialog to the keyboard.
    if (run('B30')) await guard('B30', 'dialogs', async () => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length);
      const key = 'NB_SPARK_SCREEN96', tpl = LB.data.presets[key];
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup)));
      const before = new Set(Object.keys(LB.data.experiments));
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV dialogs', code: 'INV_B30', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); clean.push(e); openExp(e.id);
      const key2 = (ev, o) => { const t = document.activeElement || document.body; const k = new KeyboardEvent('keydown', Object.assign({ key: ev, bubbles: true, cancelable: true }, o || {})); t.dispatchEvent(k); return k; };
      const openId = id => { const d = document.getElementById(id); return !!d && d.classList.contains('open'); };
      const shut = () => { document.querySelectorAll('.modal-back.open').forEach(m => m.classList.remove('open')); };
      const DLG = [
        ['plate editor', '#plate-modal', () => openPlateEditor('exp:' + e.id), true],
        ['new experiment', '#new-modal', () => openNew(P.id, P.sections[0].id), true],
        ['setup editor', '#es-modal', () => openSetupEditor(e.id), true],
        ['Export PDF', '#lb-dialog', () => openPdfExport({ kind: 'exp', id: e.id }), true],
        ['What you need', '#lb-dialog', () => openPrepSheet({ expId: e.id }), true],
        ['Recover', '#lb-dialog', () => openRecover(), true],
        ['Settings', '#lb-dialog', () => openSettings(), true],
        ['a question', '#lb-dialog', () => { REAL.lbConfirm('Delete it?', { danger: true, title: 'Delete' }); }, true],
        ['a picker', '#lb-dialog', () => { lbPicker('Pick', [{ id: 'a', label: 'A', sub: 'x' }, { id: 'b', label: 'B', sub: 'y' }], function () {}); }, true],
      ];
      shut(); await sleep(120);
      for (const [name, sel, open, esc] of DLG) {
        shut(); await sleep(60);
        const opener = document.createElement('button'); opener.id = 'inv-b30-opener'; opener.textContent = 'opener'; opener.style.cssText = 'position:fixed;left:0;bottom:0;z-index:1'; document.body.appendChild(opener); opener.focus();
        open(); await sleep(260); tick('B30');
        const d = document.querySelector(sel); const c = d && (d.querySelector('.modal') || d.firstElementChild);
        if (!d || !d.classList.contains('open')) { bad('B30', name, 'did not open'); opener.remove(); continue; }
        if (!c || c.getAttribute('role') !== 'dialog' || c.getAttribute('aria-modal') !== 'true') bad('B30', name, 'no role=dialog / aria-modal');
        if (!c || !(c.getAttribute('aria-label') || (c.getAttribute('aria-labelledby') && document.getElementById(c.getAttribute('aria-labelledby'))))) bad('B30', name, 'the dialog has no name for a screen reader');
        if (!c.contains(document.activeElement)) bad('B30', name, 'the keyboard is not in the dialog after it opens (focus is on ' + (document.activeElement && (document.activeElement.id || document.activeElement.tagName)) + ')');
        // Tab wraps at both ends and comes in from outside
        const tabs = [...c.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary,[contenteditable="true"],[tabindex]:not([tabindex="-1"])')].filter(x => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden' && !x.closest('[hidden],[inert]'));
        if (tabs.length) {
          tabs[tabs.length - 1].focus(); key2('Tab');
          if (document.activeElement !== tabs[0]) bad('B30', name, 'Tab on the last control does not wrap to the first');
          tabs[0].focus(); key2('Tab', { shiftKey: true });
          if (document.activeElement !== tabs[tabs.length - 1]) bad('B30', name, 'Shift+Tab on the first control does not wrap to the last');
          opener.focus(); key2('Tab');
          if (!c.contains(document.activeElement)) bad('B30', name, 'Tab from the page behind the dialog stays behind it');
        }
        // Escape: closes (a menu first; the plate editor clears a selection first and the Designer and search have their own)
        if (esc) {
          if (name === 'plate editor') PL.sel = {};
          (document.activeElement && c.contains(document.activeElement) ? document.activeElement : c).focus();
          key2('Escape'); await sleep(80);
          if (openId(d.id) && name !== 'a question' && name !== 'a picker') bad('B30', name, 'Escape does not close it');
          else if (openId(d.id)) bad('B30', name, 'Escape does not close it');
          else if (document.activeElement !== opener) bad('B30', name, 'the keyboard did not go back to what opened the dialog (it is on ' + (document.activeElement && (document.activeElement.id || document.activeElement.tagName)) + ')');
        }
        opener.remove(); shut(); await sleep(40);
      }
      // a question about deleting starts on Cancel, an ordinary one on OK
      for (const [danger, want] of [[true, 'lb-dlg-cancel'], [false, 'lb-dlg-ok']]) {
        shut(); await sleep(40); REAL.lbConfirm('Sure?', { danger }); await sleep(180); tick('B30');
        if ((document.activeElement || {}).id !== want) bad('B30', 'confirm ' + (danger ? 'danger' : 'plain'), 'starts on ' + ((document.activeElement || {}).id || document.activeElement.tagName) + ', expected ' + want);
        shut(); await sleep(40);
      }
    });

    // B23 — the noon backup.
    if (run('B23')) await guard('B23', 'backup', async () => {
      tick('B23');
      const D = (y, m, d, h, mi) => new Date(y, m - 1, d, h, mi || 0).getTime();
      const cases = [
        ['before noon, backed up yesterday after noon', D(2026,10,9,11,0), D(2026,10,8,12,30), false],
        ['just after noon, not yet today', D(2026,10,9,12,1), D(2026,10,8,12,30), true],
        ['after noon, already backed up today after noon', D(2026,10,9,15,0), D(2026,10,9,12,0,5), false],
        ['closed at noon yesterday, opened this morning', D(2026,10,9,9,0), D(2026,10,7,12,30), true],
        ['closed at noon today, opened this evening', D(2026,10,9,19,0), D(2026,10,8,12,30), true],
        ['never backed up', D(2026,10,9,9,0), 0, true]];
      for (const [n, now, last, want] of cases) if (_bkDue(now, last) !== want) bad('B23', 'due', n + ': said ' + !want);
      // a fake folder: what a write would put there
      const writes = []; let state = 'granted';
      const fake = { dirName: () => Promise.resolve('Backup'), state: () => Promise.resolve(state), allow: () => Promise.resolve('granted'),
        writeFile: (name, body) => { writes.push({ name, body }); return Promise.resolve(); } };
      const real = window._parentBackup; window._parentBackup = () => fake;
      const keep = {}; ['lb_last_backup', 'lb_last_backup_at', 'lb_last_backup_kind', 'lb_last_folder_backup_at', 'lb_last_snapshot'].forEach(k => { keep[k] = localStorage.getItem(k); localStorage.removeItem(k); });
      try {
        // a snapshot and a cloud adoption do not count as the day's backup
        await _snapshotBackup();
        if (localStorage.getItem('lb_last_folder_backup_at')) bad('B23', 'snapshot', 'a snapshot marked the folder backup done');
        if (!_bkDue(Date.now(), _bkLastFolderAt())) bad('B23', 'snapshot', 'after a snapshot the folder backup is no longer due');
        // the browser wants a click: the pill, and nothing written
        state = 'prompt'; await maybeAutoBackup();
        if (!document.getElementById('lb-bk-pill')) bad('B23', 'prompt', 'no pill when the folder needs a click');
        if (writes.length) bad('B23', 'prompt', 'a file was written without the folder being allowed');
        // the click
        state = 'granted'; await _bkAllow(); await sleep(200);
        if (document.getElementById('lb-bk-pill')) bad('B23', 'allow', 'the pill stayed after the folder was allowed');
        const w = writes.find(x => /^labbook-\d{4}-\d\d-\d\d\.json(\.gz)?$/.test(x.name));
        if (!w) { bad('B23', 'write', 'no labbook backup was written: ' + writes.map(x => x.name).join(', ')); return; }
        if (typeof CompressionStream === 'function' && !/\.gz$/.test(w.name)) bad('B23', 'gzip', 'written as ' + w.name);
        const text = await _readBackupFile(new File([w.body], w.name));
        const back = JSON.parse(text);
        if (!back || back._lbBackup !== 3 || JSON.stringify(back.data.experiments) !== JSON.stringify(LB.data.experiments) || JSON.stringify(back.data.projects) !== JSON.stringify(LB.data.projects)) bad('B23', 'restore', 'the file does not read back as this notebook');
        const raw = JSON.stringify((await _buildBackupPayload()).payload).length, size = w.body.size || w.body.length;
        if (/\.gz$/.test(w.name) && !(size < raw * 0.6)) bad('B23', 'gzip', 'the compressed file is ' + size + ' bytes for ' + raw + ' of JSON');
        if (_bkDue(Date.now(), _bkLastFolderAt())) bad('B23', 'marked', 'after the backup it is still due');
        // and a second run the same afternoon writes nothing more
        const n = writes.length; await maybeAutoBackup(); await sleep(100);
        if (writes.length !== n) bad('B23', 'once', 'a second run wrote again');
      } finally {
        window._parentBackup = real; _bkPill(false);
        Object.entries(keep).forEach(([k, v]) => { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); });
      }
    });


    // B24 — Labbook's own tour waits for its target and follows it.
    if (run('B24')) await guard('B24', 'tour', async () => {
      tick('B24');
      const e = await mkB(); clean.push(e);
      startTour(); const n = TOUR.steps.length; let followed = 0;
      // every workspace in the column has a place in the tour (the tour said "four workspaces" for weeks after Meetings arrived)
      { const spaces = [...document.querySelectorAll('#pane-sec-wrap .sec-item')].filter(x => /^(open\w+Ws\(\)|selectNode\('design)/.test(x.getAttribute('onclick') || '')).map(x => (x.innerText || '').trim().split('\n')[0]);
        const said = TOUR.steps.map(x => x.t + ' ' + x.b).join(' ');
        if (spaces.length < 5) bad('B24', 'workspaces', 'found only ' + spaces.length + ' workspaces in the column: ' + spaces.join(', '));
        spaces.forEach(w => said.includes(w) ? 0 : bad('B24', 'workspace ' + w, 'the tour never names it')); }
      for (let i = 0; i < n; i++) {
        const t0 = Date.now();
        while (TOUR && TOUR.busy && Date.now() - t0 < 2500) await sleep(40);
        if (!TOUR) { bad('B24', 'step ' + i, 'the tour ended by itself'); break; }
        if (TOUR.busy) bad('B24', 'step ' + i + ' ' + TOUR.steps[i].t, 'did not settle in 2.5 s');
        await sleep(480);   // a step change glides there (0.34 s); following a scroll is what must be instant
        const st = TOUR.steps[i], want = (st.sel || st.host) ? _tourTarget(st) : null, hole = TOUR.root.querySelector('.lbt-hole');
        if (want) {
          const h = hole.getBoundingClientRect(), off = TOUR.doc === document ? { x: 0, y: 0 } : { x: 0, y: 0 };
          if (Math.abs((h.left + 6) - want.l) > 3 || Math.abs((h.top + 6) - want.t) > 3) bad('B24', 'step ' + i + ' ' + st.t, 'the spotlight is not on its target: hole ' + Math.round(h.left + 6) + ',' + Math.round(h.top + 6) + ' target ' + Math.round(want.l) + ',' + Math.round(want.t));
          // scroll the pane under it and look two frames later
          const pane = document.getElementById('pane-ed');
          if (followed < 3 && pane && pane.scrollHeight > pane.clientHeight + 200 && want.t > 120) {
            const b0 = pane.scrollTop, h0 = hole.getBoundingClientRect().top; pane.scrollTop = b0 + 60; const moved = pane.scrollTop - b0;
            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            const nowT = _tourTarget(st);
            if (moved && nowT && Math.abs((hole.getBoundingClientRect().top + 6) - nowT.t) > 3) bad('B24', 'step ' + i + ' ' + st.t, 'after a scroll the spotlight did not follow its target');
            pane.scrollTop = b0; followed++; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          }
        }
        if (i < n - 1) tourGo(1);
      }
      if (TOUR) endTour(true);
    });

    // B8 — a tree in the wrong shape still draws every screen.
    if (run('B8')) await guard('B8', 'shapes', async () => {
      const keep = LB.data;
      const shapes = { projectsObject: { projects: { 0: { id: 'p', name: 'P', sections: { 0: { id: 's', name: 'S' } } } }, experiments: {} },
        nullRecords: { projects: [null, { id: 'p', name: 'P' }], experiments: { x: null }, pages: { y: null }, notebook: { '2030-01-01': null } },
        blocksNotList: { projects: [], experiments: { e: { id: 'e', projectId: 'p', blocks: 'oops' } } } };
      for (const [n, d] of Object.entries(shapes)) { tick('B8');
        try { LB.data = Object.assign(lbBlank(), JSON.parse(JSON.stringify(d))); _lbNormTree(LB.data);
          ['home', 'exps', 'today', 'week'].forEach(k => selectNode(k)); openJournalWs(); }
        catch (x) { bad('B8', n, 'threw: ' + x.message); }
      }
      LB.data = keep; selectNode('home');
    });

    // B9 — Restore never takes an export for a backup.
    if (run('B9')) await guard('B9', 'restore', async () => {
      const asked = []; const c0 = window.lbConfirm; window.lbConfirm = (m) => { asked.push(m); return Promise.resolve(false); }; window.lbAlert = () => Promise.resolve();
      for (const [n, obj] of [['bundle', { _lbBundle: 1, experiments: [] }], ['experiment', { _lbExperiment: 1, experiment: { id: 'x' }, experiments: {} }], ['list', { experiments: [] }]]) { tick('B9');
        asked.length = 0; restoreFromBackupFile(new File([JSON.stringify(obj)], n + '.json')); await sleep(200);
        if (asked.length) bad('B9', n, `a ${n} file was offered as a backup to replace the notebook with`); }
      window.lbConfirm = c0; window.lbAlert = lbAlert0;
    });

    // B10 — a mix comes to the volume it says, however small the stocks make the DNA.
    if (run('B10')) await guard('B10', 'mixes', async () => {
      const num = s => parseFloat(String(s).replace(/,/g, ''));
      const rowsOf = h => { const d = document.createElement('div'); d.innerHTML = h; return [...d.querySelectorAll('table.cc-tbl tr')].slice(1); };
      for (const st of [1e6, 1e4, 1000, 100, 10]) {
        tick('B10');
        const v = Object.assign({}, CALC_KINDS.nbtx.defaults, { donorNames: 'NL', acceptorNames: 'HT', ratios: '50', donorStock: st, acceptorStock: st, carrierStock: st, nPair: 24, nDonor: 8, nAcceptor: 8, nMock: 8 });
        rowsOf(CALC_KINDS.nbtx.compute(v, {})).forEach(tr => { const td = [...tr.children]; if (/no complex|short by/.test(tr.textContent)) return;
          const n = td.length, tot = num(td[n - 1].querySelector('b').textContent), om = num(td[n - 2].textContent), fu = num(td[n - 3].textContent);
          let dna = 0; td.slice(2, n - 3).forEach(c => { const m = /→\s*([\d.,]+)\s*µL/.exec(c.textContent); const b = c.querySelector('b'); dna += m ? num(m[1]) : (b ? num(b.textContent) : 0); });
          if (Math.abs(dna + fu + om - tot) > Math.max(0.05, tot * 0.002)) bad('B10', `nbtx stock ${st} · ${td[1].textContent.slice(0, 20)}`, `${dna.toFixed(2)} DNA + ${fu} FuGENE + ${om} Opti-MEM ≠ ${tot} µL`); });
        // The single master mix and the spike-in: the parts in the table add up to its total.
        const tbl = h => { const d = document.createElement('div'); d.innerHTML = h; return [...d.querySelectorAll('table.cc-tbl tr')].slice(1).map(tr => [...tr.children].map(c => c.textContent)); };
        const r = Object.assign({}, CALC_KINDS.rtxmix.defaults, { stockNgUl: st * 10, nWells: 3 }), rt = tbl(CALC_KINDS.rtxmix.compute(r));
        if (rt.length >= 4) { const parts = rt.slice(0, 3).map(x => num(x[1])), total = num(rt[3][1]);
          if (Math.abs(parts.reduce((a, b) => a + b, 0) - total) > Math.max(0.05, total * 0.002)) bad('B10', 'rtxmix stock ' + st * 10, `${parts.join(' + ')} ≠ ${total} µL`); }
        const sp = Object.assign({}, CALC_KINDS.spike.defaults, { stockUM: st, nWells: 4 }), sr = tbl(CALC_KINDS.spike.compute(sp));
        if (sr.length === 3) { const need = num(sr[0][1]), stk = num(sr[1][1]), dil = num(sr[2][1]);
          if (Math.abs(stk + dil - need) > Math.max(0.05, need * 0.002)) bad('B10', 'spike stock ' + st, `${stk} + ${dil} ≠ ${need} µL`); }
      }
      // A competitor series (HA-DELE1 against a pair): the mixes still close, the tubes make what the
      // wells take plus what the next tube takes, and every well receives the same DNA however
      // little of the competitor is in it. Off, the block is exactly the one without it.
      const tbls = h => { const d = document.createElement('div'); d.innerHTML = h; return [...d.querySelectorAll('table.cc-tbl')].map(t => [...t.querySelectorAll('tr')].slice(1)); };
      const base = Object.assign({}, CALC_KINDS.nbtx.defaults, { donorNames: 'NL', acceptorNames: 'HT', acceptorNg: 50, ratios: '10', donorStock: 100, acceptorStock: 100, carrierStock: 100,
        excess: 1.2, minVolUL: 0.25, nPair: 3, nPairCtrl: 6, nDonor: 3, nAcceptor: 3, nMock: 0, nUntr: 3 });
      for (const [df, n, top, tubeUL] of [[3, 8, 300, 3], [2, 5, 200, 2], [10, 4, 400, 4]]) {
        tick('B10');
        const v = Object.assign({}, base, { compOn: true, compName: 'HA', compNg: top, compStock: 100, compDf: df, compN: n, compReps: 3, compTubeUL: tubeUL });
        const cs = _nbtxConditions(v), ngT = _nbtxDnaNg(v), doses = cs.filter(c => c.key === 'comp');
        const tag = `comp ${top} ng 1:${df} × ${n}`;
        if (doses.length !== n) bad('B10', tag, `${doses.length} dose conditions, not ${n}`);
        doses.forEach((c, i) => { if (Math.abs(c.c - +(top / Math.pow(df, i)).toPrecision(3)) > 1e-9 || c.tube !== i + 1) bad('B10', tag, `dose ${i + 1} is ${c.c} ng, tube ${c.tube}`); });
        if (cs.slice(0, n).some(c => c.key !== 'comp') || cs.filter(c => c.key === 'pair').length !== 1) bad('B10', tag, 'the doses are not conditions 1..n ahead of the pair without competitor');
        cs.filter(c => !c.noMix).forEach(c => { const got = (c.d || 0) + (c.a || 0) + (c.key === 'comp' ? top : c.carrier);
          if (Math.abs(got - ngT) > 1e-6) bad('B10', tag + ' · ' + c.name, `a well of this condition receives ${got} ng, the others ${ngT}`); });
        const [series, mix] = tbls(CALC_KINDS.nbtx.compute(v, {}));
        if (!series || !mix || series.length !== n) { bad('B10', tag, 'no series table with one row per tube'); continue; }
        const need = tubeUL * 3 * 1.2, cell = (tr, i) => { const b = tr.children[i].querySelector('b'); return b ? num(b.textContent) : 0; };
        const c1 = top / tubeUL, cStock = v.carrierStock;
        series.forEach((tr, i) => { const from = cell(tr, 2), car = cell(tr, 3), om = cell(tr, 4), tot = cell(tr, 5);
          if (Math.abs(from + car + om - tot) > Math.max(0.05, tot * 0.003)) bad('B10', tag + ' · tube ' + (i + 1), `${from} + ${car} + ${om} ≠ ${tot} µL`);
          // the carrier is what is pipetted from its stock to bring the filler to the tube's DNA: its ng are the filler's
          if (i > 0 && Math.abs(car * cStock - (tot - from) * c1 * (car ? 1 : 0)) > Math.max(0.05, tot * c1 * 0.003)) bad('B10', tag + ' · tube ' + (i + 1), `${car} µL of ${cStock} ng/µL is not the ${((tot - from) * c1).toFixed(1)} ng the filler holds`);
          // a serial dilution is the same step every time: every tube the same volume, every transfer the same
          const next = series[i + 1], took = next ? cell(next, 2) : tot / df;
          if (Math.abs(tot - took - need) > Math.max(0.05, need * 0.01)) bad('B10', tag + ' · tube ' + (i + 1), `${tot} µL made, ${took} taken on, ${need} µL needed for its wells`);
          if (Math.abs(tot - cell(series[0], 5)) > 0.011) bad('B10', tag + ' · tube ' + (i + 1), `${tot} µL, tube 1 is ${cell(series[0], 5)} µL: a serial dilution makes every tube the same`);
          if (i > 1 && Math.abs(from - cell(series[1], 2)) > 0.011) bad('B10', tag + ' · tube ' + (i + 1), `takes ${from} µL from the tube before, tube 2 takes ${cell(series[1], 2)} µL`); });
        // every tube states its DNA total, the same in all of them: c1 ng/µL, and tube volume × c1 ng in the tube
        series.forEach((tr, i) => { const m = /DNA total:[^()]*·\s*([\d.,]+)\s*ng\/µL\s*\(([\d.,]+)\s*ng in the tube\)/.exec(tr.children[1].textContent);
          if (!m) { bad('B10', tag + ' · tube ' + (i + 1), 'no "DNA total" line in the tube cell'); return; }
          const tot = cell(tr, 5);
          if (Math.abs(num(m[1]) - c1) > c1 * 0.003 || Math.abs(num(m[2]) - tot * c1) > Math.max(0.5, tot * c1 * 0.003)) bad('B10', tag + ' · tube ' + (i + 1), `DNA total says ${m[1]} ng/µL, ${m[2]} ng; ${c1} ng/µL × ${tot} µL = ${(tot * c1).toFixed(1)} ng`); });
        // the carrier stock is an input: a stock twice as strong pipettes half the carrier and takes more Opti-MEM down
        const v2 = Object.assign({}, v, { carrierStock: v.carrierStock * 2 }), s2 = tbls(CALC_KINDS.nbtx.compute(v2, {}))[0];
        if (s2 && s2.length > 1) { const c0 = cell(series[1], 3), c2 = cell(s2[1], 3), o0 = cell(series[1], 4), o2 = cell(s2[1], 4);
          if (!(c0 > 0) || Math.abs(c2 * 2 - c0) > Math.max(0.05, c0 * 0.02) || !(o2 > o0)) bad('B10', tag, `doubling the carrier stock moved tube 2's carrier from ${c0} to ${c2} µL and its Opti-MEM from ${o0} to ${o2} µL`); }
        mix.forEach(tr => { const td = [...tr.children]; if (/no complex|short by/.test(tr.textContent)) return;
          const m = td.length, tot = num(td[m - 1].querySelector('b').textContent), om = num(td[m - 2].textContent), fu = num(td[m - 3].textContent);
          let dna = 0; td.slice(2, m - 3).forEach(c => { const x = /→\s*([\d.,]+)\s*µL/.exec(c.textContent); const b = c.querySelector('b'); dna += x ? num(x[1]) : (b ? num(b.textContent) : 0); });
          if (Math.abs(dna + fu + om - tot) > Math.max(0.05, tot * 0.002)) bad('B10', tag + ' · ' + td[1].textContent.slice(0, 20), `${dna.toFixed(2)} + ${fu} + ${om} ≠ ${tot} µL`); });
        // Off, it is the block without it.
        const off = Object.assign({}, v, { compOn: false });
        if (_nbtxConditions(off).some(c => c.key === 'comp') || CALC_KINDS.nbtx.compute(off, {}) !== CALC_KINDS.nbtx.compute(base, {}) || _nbtxDnaNg(off) !== _nbtxDnaNg(base)) bad('B10', tag, 'a competitor that is switched off still changes the block');
      }
    });

    // B11 — an imported copy of a replicate does not join the set it was copied from.
    if (run('B11')) await guard('B11', 'replicates', async () => {
      tick('B11'); const e = await mkB(); clean.push(e);
      window.lbPrompt = (m, v) => Promise.resolve(v); repeatExperiment(e.id); await sleep(200); window.lbPrompt = lbPrompt0;
      const n = repSiblings(LB.data.experiments[e.id]).length;
      importExpFile(new File([buildExpJSON(LB.data.experiments[e.id])], 'x.json')); await sleep(400);
      document.querySelectorAll('.modal-back.open .btn.primary').forEach(b => b.click()); await sleep(300);
      Object.keys(LB.data.experiments).map(k => LB.data.experiments[k]).filter(x => x.imported || (x.repGroup && x.repGroup === LB.data.experiments[e.id].repGroup && x.id !== e.id)).forEach(x => clean.push(x));
      if (repSiblings(LB.data.experiments[e.id]).length !== n) bad('B11', 'import', `importing a copy made it replicate ${n + 1} of the original's set`);
    });

    // B12 — concentrations read back as written; a series is a series in either direction.
    if (run('B12')) await guard('B12', 'concentrations', async () => {
      for (let lg = -12; lg <= 9; lg += 0.37) { tick('B12'); const x = Math.pow(10, lg), s = _fmtConc(x), y = _parseConcNM(s);
        if (!(Math.abs(y - x) / x < 0.006)) bad('B12', s, `${x} nM prints as "${s}" and reads back as ${y}`);
        if (/^1000 /.test(s)) bad('B12', s, `${x} nM prints as "${s}" — a unit boundary not taken`); }
      for (const df of [2, 3, 3.16, 10]) { const desc = Array.from({ length: 8 }, (_, i) => _fmtConc(1000 / Math.pow(df, i)));
        for (const [n, seq] of [['falling', desc], ['rising', desc.slice().reverse()]]) { tick('B12');
          const t = _seriesText(seq).text; if (!/8 pts, [\d.]+-fold/.test(t)) bad('B12', n + ' ' + df, `a ${df}-fold ${n} series reads as "${t}"`); } }
    });

    // B13 — an Echo picklist reads the same however it was saved.
    if (run('B13')) await guard('B13', 'picklist', async () => {
      const head = ['[DETAILS]', 'Protocol Name,HB_INV.edr', '', 'Source Plate Name,Source Well,Destination Plate Name,Destination Well,Sample Name,Destination Concentration,Destination Concentration Units,Transfer Volume,Transfer Status'];
      const rows = ['S,A1,D,B02,CPD-1,2.001E-05,M,25,', 'S,A2,D,C10,CPD-2,1E-06,M,25,OK'];
      const csv = head.concat(rows).join('\r\n');
      for (const [n, t] of [['csv', csv], ['bom', '﻿' + csv], ['semicolon', csv.replace(/,/g, ';').replace('2.001E-05', '2,001E-05')]]) { tick('B13');
        const r = parseEchoPicklist(t); if (r.error) { bad('B13', n, r.error); continue; }
        const w = r.plates[0].wells; if (!w.B2 || !w.C10) { bad('B13', n, 'wells read as ' + Object.keys(w).join(',')); continue; }
        if (w.B2.conc !== '20.01 µM') bad('B13', n, 'B2 concentration read as ' + w.B2.conc); }
    });

    // B14 — the inline sum answers whole expressions only.
    if (run('B14')) await guard('B14', 'sum', async () => {
      const host = document.createElement('div'); host.className = 'rt'; host.contentEditable = 'true'; host.style.cssText = 'position:fixed;left:-9999px;top:0;width:400px'; document.body.appendChild(host);
      for (const [typed, want] of [['9*9=', '9*9=81'], ['3.5e3*2=', '3.5e3*2='], ['B12*2=', 'B12*2='], ['x 10/4=', 'x 10/4=2.5'], ['(2+3)*4=', '(2+3)*4=20']]) { tick('B14');
        host.innerHTML = ''; host.focus(); const r = document.createRange(); r.selectNodeContents(host); r.collapse(false); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r);
        for (const ch of typed) { document.execCommand('insertText', false, ch); await sleep(5); }
        await sleep(30); const got = host.textContent.replace(/ /g, ' ').trim();
        if (got !== want) bad('B14', typed, `typing "${typed}" gave "${got}", not "${want}"`); }
      host.remove();
    });

    // B15 — only the Hub's own frames can post into Labbook.
    if (run('B15')) await guard('B15', 'origin', async () => {
      const e = await mkB(); clean.push(e); openExp(e.id);
      for (const [origin, want] of [['https://attacker.example', false], [self.origin, true]]) { tick('B15');
        LB.data.experiments[e.id].integration = { results: [] };
        window.dispatchEvent(new MessageEvent('message', { origin, data: { type: 'dhub:context', version: 1, context: { experiment: { id: e.id }, results: [{ id: 'm', rows: [{ compound: 'X', potency: 1 }] }] } } }));
        await sleep(60);
        const got = ((LB.data.experiments[e.id].integration || {}).results || []).length > 0;
        if (got !== want) bad('B15', origin, want ? 'a message from the Hub\'s own origin was refused' : 'a message from another origin wrote into the experiment'); }
    });

    // B16 — a typed code is trimmed, never empty, never another experiment's.
    if (run('B16')) await guard('B16', 'code', async () => {
      const a = await mkB(), b = await mkB(); clean.push(a, b); openExp(b.id); tick('B16');
      setField('code', a.code); if (LB.data.experiments[b.id].code === a.code) bad('B16', 'dup', 'two experiments carry one code');
      setField('code', '   '); if (!String(LB.data.experiments[b.id].code || '').trim()) bad('B16', 'blank', 'a blank code was stored');
      setField('code', '  INV_TRIM  '); if (LB.data.experiments[b.id].code !== 'INV_TRIM') bad('B16', 'trim', `stored as "${LB.data.experiments[b.id].code}"`);
    });

    // B17 — changing the plate format drops what hung off the wells it drops.
    if (run('B17')) await guard('B17', 'format', async () => {
      const e = await mkB(); clean.push(e); tick('B17');
      e.plate = { format: '384', title: '', types: [], wells: { A1: { typeId: 'dose', conc: '1 µM' }, P24: { typeId: 'dose', conc: '2 µM', groupId: 'g' } }, groups: { g: { label: 'gone' } }, colLabels: { 23: 'x' }, values: { data: { A1: 1, P24: 999 }, min: 1, max: 999 } };
      openExp(e.id); openPlateEditor('exp:' + e.id); plSetFormat('96'); closePlateEditor();
      const p = LB.data.experiments[e.id].plate;
      if (p.values && p.values.data && p.values.data.P24 != null) bad('B17', 'values', 'a dropped well\'s reader value survived');
      if (p.values && p.values.max === 999) bad('B17', 'values', 'the colour range still includes a dropped well');
      if (p.colLabels && p.colLabels[23]) bad('B17', 'headers', 'a header past the last column survived');
      if (p.groups && p.groups.g) bad('B17', 'groups', 'a block label with no wells survived');
    });

    // B18 — one press, one timer.
    if (run('B18')) await guard('B18', 'timer', async () => {
      const e = await mkB(); clean.push(e); tick('B18'); const b = LB.data.experiments[e.id].blocks[0]; b.waitMin = 30;
      const n = LB_TIMERS.length; startWaitTimer(e.id, b.id); startWaitTimer(e.id, b.id);
      if (LB_TIMERS.length !== n + 1) bad('B18', 'twice', `pressing twice started ${LB_TIMERS.length - n} timers`);
      LB_TIMERS.filter(t => t.expId === e.id).forEach(t => stopTimer(t.id));
    });

    // B19 — everything you can click to navigate, you can reach with Tab.
    if (run('B19')) await guard('B19', 'keyboard', async () => {
      const e = await mkB(); clean.push(e);
      for (const [n, fn] of [['home', () => selectNode('home')], ['exps', () => selectNode('exps')], ['folder', () => openExp(e.id)], ['journal', () => openJournalWs()], ['today', () => selectNode('today')]]) {
        tick('B19'); fn(); await sleep(80);
        const miss = [...document.querySelectorAll('[onclick]:not(button):not(a):not(input):not(select):not(textarea):not(label):not(option)')]
          .filter(x => x.offsetParent && x.tabIndex < 0 && !x.closest('[contenteditable]:not([contenteditable="false"])'));
        if (miss.length) bad('B19', n, `${miss.length} clickable element(s) Tab cannot reach, e.g. ${miss[0].className || miss[0].tagName}`); }
    });

    // B33 — Today is where Labbook opens; Home is gone and Experiments is a workspace of its own.
    if (run('B33')) await guard('B33', 'navigation', async () => {
      tick('B33');
      if (typeof renderHome !== 'undefined' || typeof homeTodayBand !== 'undefined') bad('B33', 'home', 'the Home dashboard code is still there');
      const tabs = LB_TABS.map(t => t.id);
      if (tabs[0] !== 'today' || tabs[1] !== 'exps' || tabs.includes('home')) bad('B33', 'tabs', 'the phone tabs start ' + tabs.join());
      const col = () => [...document.querySelectorAll('#pane-sec .sec-item')].map(x => x.textContent.replace(/\s+/g, ' ').trim());
      selectNode('home'); await sleep(140);
      if (SEL.node.kind !== 'journal' || lbWorkspace() !== 'planner') bad('B33', 'home alias', 'selectNode("home") opened ' + SEL.node.kind + ' in ' + lbWorkspace() + ', expected Today in the Planner');
      if (!document.querySelector('#pane-ed .exh-day')) bad('B33', 'home alias', 'Today did not draw');
      tick('B33');
      const c1 = col(), at = n => c1.indexOf(n);
      if (!(at('Journal') >= 0 && at('Journal') < at('Planner') && at('Planner') < at('Experiments') && at('Experiments') < at('Designer'))) bad('B33', 'workspaces', 'the workspace list reads ' + c1.join(' · '));
      if (!(at('Today') > at('Designer') && at('Week') > at('Today'))) bad('B33', 'planner column', 'the Planner lists ' + c1.join(' · '));
      if (document.querySelector('#pane-sec .proj-row')) bad('B33', 'planner column', 'the project list is still in the Planner');
      selectNode('exps'); await sleep(140);
      tick('B33');
      if (lbWorkspace() !== 'experiments') bad('B33', 'experiments', 'the Experiments list is in the ' + lbWorkspace() + ' workspace');
      if (!document.querySelector('#pane-sec .proj-row')) bad('B33', 'experiments column', 'no projects in the Experiments column');
      if (!col().includes('All experiments')) bad('B33', 'experiments column', 'the column reads ' + col().join(' · '));
      const e0 = Object.values(LB.data.experiments)[0];
      if (e0) { const was = e0.updated; e0.updated = Date.now(); XV.q = ''; XV.filter = 'all'; renderEditor(); await sleep(100);
        if (!document.querySelector('#pane-ed .xv-recent .xv-rc')) bad('B33', 'recent', 'Experiments shows no "Recently edited" row'); e0.updated = was; }
      // where you left each one
      selectNode('expsec', PID, SID); await sleep(100); selectNode('week'); await sleep(100);
      openExperimentsWs(); await sleep(100);
      if (SEL.node.kind !== 'expsec' || SEL.node.projectId !== PID) bad('B33', 'experiments restore', 'back in Experiments it opened ' + SEL.node.kind);
      openPlannerWs(); await sleep(100);
      if (SEL.node.kind !== 'week') bad('B33', 'planner restore', 'back in the Planner it opened ' + SEL.node.kind + ', expected the Week');
      tick('B33');
      // what an older Labbook saved
      const mig = _wsLastFrom({ planner: { node: { kind: 'expsec', projectId: PID, sectionId: SID }, page: null }, ws: 'planner' });
      if (!mig.experiments || mig.planner || mig.ws !== 'experiments') bad('B33', 'saved state', 'an experiment saved under the Planner was not moved: ' + J(mig));
      const was = WS_LAST.planner; WS_LAST.planner = { node: { kind: 'home' }, page: null };
      const rn = _wsRestoreNode('planner'); WS_LAST.planner = was;
      if (!rn || rn.node.kind !== 'journal') bad('B33', 'saved state', 'a saved Home did not open Today');
      // the crumb
      const words = () => crumbHtml().replace(/<[^>]+>/g, ' ').replace(/[\s›]+/g, ' ').trim();
      selectNode('journal'); if (words() !== 'Planner Today') bad('B33', 'crumb', 'Today reads "' + words() + '"');
      selectNode('exps'); if (words() !== 'Experiments') bad('B33', 'crumb', 'Experiments reads "' + words() + '"');
      // the sync notice moved here with Home: Today shows it, another day does not
      const auth0 = window.lbAuthState; window.lbAuthState = () => ({ kind: 'signedout' });
      try {
        selectNode('journal'); await sleep(140);
        if (!document.querySelector('#pane-ed .lh-sync')) bad('B33', 'sync notice', 'Today shows no sign-in notice on a device that is signed out');
        dayGo(-1); await sleep(140);
        if (document.querySelector('#pane-ed .lh-sync')) bad('B33', 'sync notice', 'a past day shows the sign-in notice');
      } finally { window.lbAuthState = auth0; try { dayToday(); } catch (x) {} }
    });

    // B34 — the Week puts an experiment's steps and linked tasks on one day under one header; each card still ticks on its own.
    if (run('B34')) await guard('B34', 'week groups', async () => {
      tick('B34');
      const before = new Set(Object.keys(LB.data.experiments));
      const key = 'NB_SPARK_SCREEN96', tpl = LB.data.presets[key], D = todayStr();
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup)));
      buildExperimentFrom({ pid: PID, sid: SID, key, tpl, startDate: D, type: 'NB', title: 'INV grp', code: 'INV_GRP_20261012', setup: su, plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before.has(x.id));
      e.blocks.slice(0, 2).forEach(b => { b.date = D; b.done = false; });     // two steps of one experiment on one day
      const t1 = uid(), t2 = uid(), mk = (id, text, expId) => { plannerTasks()[id] = { id, date: D, text, done: false, expId, blockId: null, created: Date.now(), updated: Date.now() }; };
      mk(t1, 'INV linked task', e.id); mk(t2, 'INV loose task', null);
      try {
        WK_ANCHOR = D; selectNode('week'); await sleep(220);
        let g = document.querySelector('.wk-exp[data-grp="' + e.id + '"]');
        if (!g) { bad('B34', 'group', 'no group for the experiment on its day'); return; }
        const day = g.closest('.wk-col');
        if (day.querySelectorAll('.wk-exp[data-grp="' + e.id + '"]').length !== 1) bad('B34', 'group', 'the experiment has more than one header in a day');
        if (g.querySelector('.wk-exp-hd .wk-code').textContent !== e.code) bad('B34', 'group', 'the header reads ' + g.querySelector('.wk-exp-hd .wk-code').textContent + ', not ' + e.code);
        const due = blocksForDate(D).filter(x => x.exp.id === e.id).length;
        if (due < 2 || g.querySelectorAll('.wk-blk').length !== due) bad('B34', 'group', 'the group holds ' + g.querySelectorAll('.wk-blk').length + ' step cards, the experiment has ' + due + ' due');
        if (g.querySelector('.wk-blk .wk-code')) bad('B34', 'group', 'the code is repeated on the cards under its header');
        if (!g.querySelector('.wk-task')) bad('B34', 'group', 'a task linked to the experiment is not under its header');
        if (g.getAttribute('draggable') || g.querySelector('.wk-exp-hd[draggable]')) bad('B34', 'group', 'the header is draggable: a step would not move on its own');
        tick('B34');
        const b0 = e.blocks[0], b1 = e.blocks[1];
        g.querySelector('.wk-blk[data-blk="' + b0.id + '"] .wk-cb').click(); await sleep(160);
        if (!b0.done || b1.done) bad('B34', 'tick', 'ticking one step card left done = ' + b0.done + ' / ' + b1.done);
        g = document.querySelector('.wk-exp[data-grp="' + e.id + '"]');
        if (!g.querySelector('.wk-blk[data-blk="' + b0.id + '"].done') || g.querySelector('.wk-blk[data-blk="' + b1.id + '"].done')) bad('B34', 'tick', 'the cards do not show which one is done');
        g.querySelector('.wk-task .wk-cb').click(); await sleep(160);
        if (!plannerTasks()[t1].done || b1.done) bad('B34', 'tick', 'ticking the linked task changed ' + (plannerTasks()[t1].done ? 'the other step' : 'nothing'));
        const loose = [...document.querySelectorAll('.wk-task')].find(x => x.dataset.id === t2);
        if (!loose || loose.closest('.wk-exp')) bad('B34', 'loose task', 'a task with no experiment sits inside a group');
      } finally { delete plannerTasks()[t1]; delete plannerTasks()[t2]; delete LB.data.experiments[e.id]; try { WK_ANCHOR = null; } catch (x) {} selectNode('journal'); }
    });

    // B35 — a duplicate or a replicate starts undone: the sub-step checkboxes inside a block's html are reset with the block.
    if (run('B35')) await guard('B35', 'copies', async () => {
      const e = await mkB('CTG'); clean.push(e); tick('B35');
      const src = LB.data.experiments[e.id];
      // No seed preset carries checkboxes; a preset the person saved does (`<ul class="lb-check">`).
      src.blocks.forEach(b => { b.html = (b.html || '') + '<ul class="lb-check"><li>Plate read + data saved</li></ul>'; });
      src.blocks.forEach(b => setBlockDone(e.id, b.id, true, true));
      if (!src.blocks.every(b => /<li[^>]*class="done"/.test(b.html) && b.autoTicked)) { bad('B35', 'harness', 'ticking a step did not tick its checkbox'); return; }
      const lbPrompt1 = window.lbPrompt; window.lbPrompt = (m, v) => Promise.resolve(v);
      try {
        for (const [k, fn] of [['duplicate', () => dupExperiment(e.id)], ['replicate', () => repeatExperiment(e.id)]]) {
          const before = new Set(Object.keys(LB.data.experiments)); fn(); await sleep(150);
          const c = Object.keys(LB.data.experiments).filter(id => !before.has(id)).map(id => LB.data.experiments[id])[0];
          if (!c) { bad('B35', k, 'no copy was made'); continue; } clean.push(c); tick('B35');
          c.blocks.forEach(b => {
            if (b.done || b.autoTicked || Object.keys(b.stepDone || {}).length || /<li[^>]*class="[^"]*\bdone\b/.test(b.html || ''))
              bad('B35', k, `step "${b.title}" of the ${k} still carries a tick from the original`);
            if (!/lb-check/.test(b.html || '')) bad('B35', k, `step "${b.title}" lost its checklist in the ${k}`);
          });
        }
      } finally { window.lbPrompt = lbPrompt1; }
    });

    // B38 — numbers sent from an analysis app are filed where the person says, not wherever Labbook is open.
    if (run('B38')) await guard('B38', 'send picks', async () => {
      const a = await mkB(), b = await mkB(); clean.push(a, b); tick('B38'); openExp(a.id);
      const asked = []; const pick0 = window.lbPicker; window.lbPicker = (t, items, cb) => { asked.push(items.map(x => x.id)); cb(items.find(x => x.id === b.id)); };
      const send = ctx => { _mergeDHubContext(ctx); };
      try {
        LB.data.experiments[a.id].integration = { results: [] }; LB.data.experiments[b.id].integration = { results: [] };
        send({ source: 'beacon', experiment: null, results: [{ id: 'b38-1', rows: [{ compound: 'X', potency: 5 }] }] });
        const inB = ((LB.data.experiments[b.id].integration || {}).results || []).length, inA = ((LB.data.experiments[a.id].integration || {}).results || []).length;
        if (asked.length !== 1) bad('B38', 'ask', 'with an experiment open, results naming none were attached without asking');
        else if (asked[0][0] !== a.id) bad('B38', 'first', 'the open experiment is not offered first');
        if (inB !== 1 || inA !== 0) bad('B38', 'filed', `the choice was not honoured: chosen ${inB}, open ${inA}`);
        send({ source: 'beacon', experiment: null, results: [{ id: 'b38-1', rows: [{ compound: 'X', potency: 6 }] }] });
        const rs = (LB.data.experiments[b.id].integration || {}).results || [];
        if (asked.length !== 1 || rs.length !== 1 || rs[0].rows[0].potency !== 6) bad('B38', 'resend', 'sending the same analysis again asked again or doubled it instead of updating the set where it is filed');
        send({ source: 'lumina', experiment: { id: a.id }, results: [{ id: 'b38-2', rows: [{ compound: 'Y', potency: 1 }] }] });
        if (asked.length !== 1 || ((LB.data.experiments[a.id].integration || {}).results || []).length !== 1) bad('B38', 'named', 'an experiment named in the message was asked about again');
      } finally { window.lbPicker = pick0; }
    });

    // B79 — the experiment that holds the compounds is offered first, and the sender is named as the app.
    if (run('B79')) await guard('B79', 'send finds its home', async () => {
      const a = await mkB(), b = await mkB(), c = await mkB(); clean.push(a, b, c); tick('B79');
      LB.data.experiments[c.id].echoRun = { compounds: ['ZZ-77', 'ZZ-78', 'ZZ-79'], plates: [], format: '384' }; LB.data.experiments[b.id].updated = Date.now() + 5000;   // b was touched last; c holds the compounds
      openExp(a.id);
      let seen = null; const pick0 = window.lbPicker; window.lbPicker = (t, items, cb, off) => { seen = { t, ids: items.map(x => x.id), sub: (items.find(x => x.id === c.id) || {}).sub }; if (off) off(); };
      const toast1 = window.toast, said = []; window.toast = m => { said.push(String(m)); };
      try {
        _mergeDHubContext({ source: 'echo', experiment: null, results: [{ id: 'b79', rows: [{ compound: 'zz-77', potency: 1 }, { compound: 'ZZ-78', potency: 2 }, { compound: 'OTHER', potency: 3 }] }] });
        if (!seen) bad('B79', 'asked', 'no picker');
        else {
          if (seen.ids[0] !== a.id) bad('B79', 'open first', 'the open experiment is not first: ' + seen.ids.slice(0, 3));
          if (seen.ids[1] !== c.id) bad('B79', 'match second', 'the experiment holding the compounds is not next, after the open one and ahead of the one touched last: ' + seen.ids.slice(0, 3));
          if (!/2 of 3 compounds match/.test(seen.sub || '')) bad('B79', 'says so', 'the row does not say how many match: ' + seen.sub);
          if (!/from Echo Dose Response/.test(seen.t)) bad('B79', 'name', 'the dialog names the sender "' + seen.t + '"');
        }
        if (!said.some(m => /Echo Dose Response/.test(m) && /still in/.test(m))) bad('B79', 'toast', 'cancelling names the sender as: ' + said.join(' | '));
      } finally { window.lbPicker = pick0; window.toast = toast1; }
    });

    clean.forEach(cleanup);
    window.lbAlert = lbAlert0; window.lbPrompt = lbPrompt0; window.lbChoose = lbChoose0; window.lbPicker = lbPicker0; window.toast = toast0; window._dl = dl0;
    try { selectNode('home'); } catch (x) {}
  }

  return { out, counts, archive, presets: KEYS.length };
}

// ── Driver ─────────────────────────────────────────────────────────────────────────────────────
const port = await freePort();
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
const base = `http://127.0.0.1:${port}/`;
let failed = 0;
// A case that never ends fails the run by name after STALL ms without a new one (--stall=<ms>; --trace prints each case).
const STALL = +args.stall || 240000;
let at = 'start', atSince = Date.now(), stallTimer = null, found = [];
function here(s) {
  if (args.trace) console.log(`    [${((Date.now() - atSince) / 1000).toFixed(1)} s] ${at}`);
  at = s; atSince = Date.now(); clearTimeout(stallTimer);
  stallTimer = setTimeout(() => { console.log(`\n✗ stalled: ${at} has not finished after ${STALL / 1000} s`); found.forEach(x => console.log(`      ${x.inv} ${x.case}: ${x.msg}`)); srv.kill(); process.exit(1); }, STALL);
}
try {
  await waitHttp(base);
  const urls = args.url ? String(args.url).split(',')
    : ['apps/labbook/labbook.html'].concat(fs.existsSync(path.join(ROOT, 'labbook-standalone.html')) ? ['labbook-standalone.html'] : []);
  const browser = await chromium.launch();
  for (const u of urls) {
    const url = /^https?:/.test(u) ? u : base + u;
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(() => { try { localStorage.setItem('lb_backup_nudged', '1'); localStorage.setItem('lb_tour_done', '1'); } catch (e) {} });
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', e => errs.push(String(e && e.message || e)));
    pg.on('console', m => { const s = m.text(); if (s.startsWith('@@inv ')) here(u + ' ' + s.slice(6)); });
    here(u + ' loading');
    await pg.goto(url + (url.includes('?') ? '&' : '?') + '_ts=' + Date.now(), { waitUntil: 'load' });
    await pg.waitForFunction(() => window.LB && LB.data && LB.data.presets && Object.keys(LB.data.presets).length && (LB.data.projects || []).length, null, { timeout: 20000 });
    await pg.waitForTimeout(600);
    const t0 = Date.now();
    let r;
    try { r = await pg.evaluate(suite, { only: ONLY }); }
    catch (e) { r = { out: [{ inv: 'harness', case: '-', msg: 'the suite itself threw: ' + String(e && e.message || e).split('\n')[0] }], counts: {}, archive: false, presets: 0 }; }
    found = r.out;
    // B32 — the Week at a small window: words are not broken, the columns are not crushed.
    if (!ONLY || ONLY.includes('B32')) {
      here(u + ' B32');
      const b32 = (c, m) => { r.out.push({ inv: 'B32', case: c, msg: m }); };
      try {
        r.counts.B32 = 0;
        await pg.setViewportSize({ width: 948, height: 768 }); await pg.waitForTimeout(250);   // a 1024 window inside dHUB: the Hub's rail takes 76 px of it
        const out = await pg.evaluate(async () => {
          const sleep = ms => new Promise(r => setTimeout(r, ms));
          const P = (LB.data.projects || []).find(p => (p.sections || []).length), key = 'NB_SPARK_SCREEN96', tpl = LB.data.presets[key];
          const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup)));
          const before = new Set(Object.keys(LB.data.experiments));
          buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: todayStr(), type: 'NB', title: 'INV week', code: 'INV_WK_20261012', setup: su, plate: true });
          const e = Object.values(LB.data.experiments).find(x => !before.has(x.id));
          selectNode('week'); await sleep(250);
          const chips = [...document.querySelectorAll('.wk-blk')];
          const res = { chips: chips.length, broken: [], colW: [] };
          document.querySelectorAll('.wk-col').forEach(c => res.colW.push(Math.round(c.getBoundingClientRect().width)));
          document.querySelectorAll('.wk-blk .wk-code,.wk-blk .wk-bt,.wk-exp-hd .wk-code').forEach(el => {
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
            while ((n = walker.nextNode())) { const re = /[^\s_]+/g; let m;
              while ((m = re.exec(n.nodeValue))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
                if (new Set([...r.getClientRects()].map(x => Math.round(x.top))).size > 1) {
                  const probe = document.createElement('span'); probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap'; probe.textContent = m[0]; el.appendChild(probe);
                  const wd = probe.getBoundingClientRect().width; probe.remove();
                  if (wd <= el.clientWidth + 0.5) res.broken.push(m[0]); } } }
          });
          delete LB.data.experiments[e.id]; selectNode('home');
          return res;
        });
        r.counts.B32 += 1 + out.chips;
        if (!out.chips) b32('week', 'the week showed no step chips to measure');
        if (out.broken.length) b32('948x768', 'a word is broken across lines in a Week chip although it fits: ' + [...new Set(out.broken)].slice(0, 5).join(', '));
        const narrow = out.colW.filter(w => w < 80);
        if (narrow.length && out.colW.slice(0, 5).some(w => w < 118)) b32('948x768', 'the Week crushed its weekday columns to ' + out.colW.join(' / ') + ' px');
        await pg.setViewportSize({ width: 1440, height: 900 }); await pg.waitForTimeout(150);
      } catch (e) { b32('harness', String(e && e.message || e).split('\n')[0]); }
    }
    // B31 — two windows on one notebook (the same browser profile) keep each other's work. Needs a second page.
    if (!ONLY || ONLY.includes('B31')) {
      here(u + ' B31');
      const b31 = (c, m) => { r.out.push({ inv: 'B31', case: c, msg: m }); };
      let pg2 = null;
      try {
        r.counts.B31 = 0;
        const ready2 = P => P.waitForFunction(() => window.LB && !(typeof _localLoading !== 'undefined' && _localLoading) && (LB.data.projects || []).length && typeof _treeOK !== 'undefined', null, { timeout: 20000 });
        pg2 = await ctx.newPage(); pg2.on('pageerror', e => errs.push('B31 window 2: ' + String(e && e.message || e)));
        await pg2.goto(url + (url.includes('?') ? '&' : '?') + '_b31=1', { waitUntil: 'load' }); await ready2(pg2);
        const setup = `window.lbConfirm = () => Promise.resolve(true); window.lbAlert = () => Promise.resolve();
          window.__mk = function (code) { const P = (LB.data.projects || []).find(p => (p.sections || []).length), key = 'CTG', tpl = LB.data.presets[key];
            const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {}))); const before = new Set(Object.keys(LB.data.experiments));
            buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'CTG', title: 'INV xw ' + code, code, setup: su, plate: true });
            return Object.values(LB.data.experiments).find(x => !before.has(x.id)).id; };
          window.__set = function (id, aim) { const e = LB.data.experiments[id]; e.aim = aim; e.updated = Date.now() + 1; save(); };
          window.__aim = function (id) { const e = LB.data.experiments[id]; return e ? (e.aim || '') : null; };`;
        await pg.evaluate(setup); await pg2.evaluate(setup);
        const settle = ms => pg.waitForTimeout(ms);
        const wait = async (P, fn, arg, ms = 2500) => { try { await P.waitForFunction(fn, arg, { timeout: ms }); return true; } catch (e) { return false; } };
        // 1 — A makes three experiments; B has them without a reload
        const ids = await pg.evaluate(() => [__mk('INV_XW1'), __mk('INV_XW2'), __mk('INV_XW3')]);
        r.counts.B31++;
        if (!(await wait(pg2, ids => ids.every(id => !!LB.data.experiments[id]), ids))) b31('live', 'window B did not receive the experiments window A made, without a reload');
        // 2 — an edit in A shows in B, an edit in B shows in A
        await pg.evaluate(([id]) => __set(id, 'edit from A'), ids); r.counts.B31++;
        if (!(await wait(pg2, ([id]) => __aim(id) === 'edit from A', ids))) b31('live', 'an edit made in window A did not reach window B');
        await pg2.evaluate(([, id]) => __set(id, 'edit from B'), ids); r.counts.B31++;
        if (!(await wait(pg, ([, id]) => __aim(id) === 'edit from B', ids))) b31('live', 'an edit made in window B did not reach window A');
        // both edits survive a reload of each
        await settle(500);
        for (const [nm, P] of [['A', pg], ['B', pg2]]) {
          await P.reload({ waitUntil: 'load' }); await ready2(P); await P.evaluate(setup); r.counts.B31++;
          const got = await P.evaluate(ids => [__aim(ids[0]), __aim(ids[1])], ids);
          if (got[0] !== 'edit from A' || got[1] !== 'edit from B') b31('reload', `window ${nm} after a reload holds ${JSON.stringify(got)}, expected both edits`);
        }
        // 3 — B is typing (a save pending) when A saves: neither is lost
        await pg2.evaluate(([, , id]) => { window._saveP = true; const e = LB.data.experiments[id]; e.aim = 'typing in B'; e.updated = Date.now() + 5; }, ids);
        await pg.evaluate(([id]) => __set(id, 'A while B types'), ids); r.counts.B31++;
        await settle(700);
        await pg2.evaluate(() => { window._saveP = false; save(); }); await settle(500);
        const both = await pg2.evaluate(ids => [__aim(ids[0]), __aim(ids[2])], ids);
        if (both[0] !== 'A while B types' || both[1] !== 'typing in B') b31('merge', `a window with a save pending lost one side: ${JSON.stringify(both)}`);
        const inA = await pg.evaluate(ids => [__aim(ids[0]), __aim(ids[2])], ids);
        if (inA[0] !== 'A while B types' || inA[1] !== 'typing in B') b31('merge', `the other window did not end with the merged notebook: ${JSON.stringify(inA)}`);
        // 4 — both edit the same record while out of touch: the newer one wins and nothing throws
        await pg2.evaluate(() => { window._xwBusy = true; });                    // B hears nothing for a moment
        await pg.evaluate(([id]) => { const e = LB.data.experiments[id]; e.aim = 'older'; e.updated = Date.now() + 100; save(); }, ids);
        await settle(400);
        await pg2.evaluate(([id]) => { window._saveP = true; const e = LB.data.experiments[id]; e.aim = 'newer'; e.updated = Date.now() + 5000; }, ids);
        await pg2.evaluate(() => { window._xwBusy = false; _xwSaved(); }); await settle(700); r.counts.B31++;
        await pg2.evaluate(() => { window._saveP = false; });
        const nw = await pg2.evaluate(([id]) => __aim(id), ids);
        if (nw !== 'newer') b31('same record', `the newer edit did not win: ${nw}`);
        // 5 — what A deleted stays deleted in a window that still had it and is merging
        await pg2.evaluate(() => { window._xwBusy = true; });
        await pg.evaluate(([, , id]) => { delExperiment(id); }, ids); await settle(500);
        await pg2.evaluate(([id]) => { window._saveP = true; LB.data.experiments[id] && (LB.data.experiments[id].updated = LB.data.experiments[id].updated); }, ids);
        await pg2.evaluate(() => { window._xwBusy = false; _xwSaved(); }); await settle(700); r.counts.B31++;
        await pg2.evaluate(() => { window._saveP = false; });
        const back = await pg2.evaluate(([, , id]) => !!LB.data.experiments[id], ids);
        if (back) b31('deleted', 'an experiment deleted in window A came back in window B when B merged');
        await pg.evaluate(ids => { ids.forEach(id => { delete LB.data.experiments[id]; }); save(); }, ids);
      } catch (e) { b31('harness', String(e && e.message || e).split('\n')[0]); }
      finally { try { if (pg2) await pg2.close(); } catch (e) {} }
    }
    // S1 — the notebook lives in IndexedDB: bigger than localStorage can hold, it saves and comes
    // back after a reload; a tree an older build left in localStorage is carried over; of the
    // two copies the newer wins. Needs reloads, so it runs here rather than inside the suite.
    if (!ONLY || ONLY.includes('S1')) {
      here(u + ' S1');
      const s1 = (c, m) => { r.out.push({ inv: 'S1', case: c, msg: m }); };
      const ready = () => pg.waitForFunction(() => window.LB && !(typeof _localLoading !== 'undefined' && _localLoading) && (LB.data.projects || []).length, null, { timeout: 20000 });
      // A write that lands after a localStorage copy is planted removes it (a slow runner did that with the 8 MB notebook, S1 failed, and
      // the records it left behind hung the spell check in B29). So the page stops writing first: a save already scheduled holds the real
      // _flushLocal, so it is cancelled, and one in flight is waited for.
      const quiet = () => pg.evaluate(async () => { window._flushLocal = function () {}; window._lsEmergency = function () {}; clearTimeout(_lsT); _lsDirty = false; await _treeLast; });
      try {
        r.counts.S1 = 0;
        await pg.goto(url + (url.includes('?') ? '&' : '?') + '_s1=1', { waitUntil: 'load' }); await ready();
        const big = await pg.evaluate(async () => {
          if (typeof _treeOK === 'undefined' || !_treeOK) return { skip: 'the notebook is not stored in IndexedDB' };
          const P = LB.data.projects[0], S = (P.sections || [])[0];
          for (let i = 0; i < 40; i++) LB.data.experiments['s1_' + i] = { id: 's1_' + i, code: 'S1_' + i, title: 'S1 big ' + i, projectId: P.id, sectionId: S && S.id,
            blocks: [{ id: 's1b' + i, title: 'x', date: todayStr(), html: '<p>' + 'y'.repeat(200000) + '</p>' }] };
          save(); await _flushLocal(); await _treeLast;
          return { mb: JSON.stringify(LB.data).length / 1e6, broken: _storageBroken };
        });
        if (big.skip) s1('big', big.skip);
        else { r.counts.S1++;
          if (big.broken) s1('big', `a ${big.mb.toFixed(1)} MB notebook was reported as not saved`);
          await pg.reload({ waitUntil: 'load' }); await ready();
          const n = await pg.evaluate(() => Object.keys(LB.data.experiments).filter(k => /^s1_/.test(k)).length);
          if (n !== 40) s1('big', `after a reload ${n} of the 40 experiments of a ${big.mb.toFixed(1)} MB notebook came back`);
          // An older build's localStorage tree, newer than IndexedDB, is taken and moved over.
          r.counts.S1++;
          await quiet();
          await pg.evaluate(() => { const d = JSON.parse(JSON.stringify(LB.data)); Object.keys(d.experiments).filter(k => /^s1_/.test(k)).forEach(k => delete d.experiments[k]);
            d.experiments.S1_OLD = { id: 'S1_OLD', code: 'S1_OLD', title: 'old build', projectId: d.projects[0].id, blocks: [] }; d.updated = Date.now() + 5;
            localStorage.setItem('hub_labbook', JSON.stringify(d)); localStorage.removeItem('hub_labbook_at'); });
          await pg.reload({ waitUntil: 'load' }); await ready(); await pg.waitForTimeout(500);
          const m = await pg.evaluate(async () => ({ has: !!LB.data.experiments.S1_OLD, big: Object.keys(LB.data.experiments).some(k => /^s1_/.test(k)),
            idb: await _treeGet().then(x => !!JSON.parse(x.json).experiments.S1_OLD), ls: localStorage.getItem('hub_labbook') != null }));
          if (!m.has || m.big) s1('migrate', 'a newer tree in localStorage was not the one loaded');
          if (!m.idb) s1('migrate', 'the tree from localStorage was not written to IndexedDB');
          if (m.ls) s1('migrate', 'the localStorage copy was left behind after IndexedDB took it');
          // And an older localStorage copy loses to IndexedDB.
          r.counts.S1++;
          await quiet();
          await pg.evaluate(() => { const d = JSON.parse(JSON.stringify(LB.data)); d.experiments = {}; d.updated = 1;
            localStorage.setItem('hub_labbook', JSON.stringify(d)); localStorage.setItem('hub_labbook_at', '1'); });
          await pg.reload({ waitUntil: 'load' }); await ready();
          if (!(await pg.evaluate(() => !!LB.data.experiments.S1_OLD))) s1('older', 'an older localStorage copy replaced the IndexedDB notebook');
        }
      } catch (e) { s1('harness', String(e && e.message || e).split('\n')[0]); }
    }
    // B29 — on a short window every dialog keeps its footer. Needs the window resized, so it runs here.
    if (!ONLY || ONLY.includes('B29')) {
      here(u + ' B29');
      const b29 = (c, m) => { r.out.push({ inv: 'B29', case: c, msg: m }); };
      try {
        r.counts.B29 = 0;
        for (const [w, h] of [[1366, 680], [1280, 650]]) {
          await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(250);
          const rows = await pg.evaluate(async () => {
            const sleep = ms => new Promise(r => setTimeout(r, ms));
            const P = (LB.data.projects || []).find(p => (p.sections || []).length), key = 'NB_SPARK_SCREEN96', tpl = LB.data.presets[key];
            const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup)));
            const before = new Set(Object.keys(LB.data.experiments));
            buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: '2026-10-01', type: 'NB', title: 'INV fit', code: 'INV_B29', setup: su, plate: true });
            const e = Object.values(LB.data.experiments).find(x => !before.has(x.id)); openExp(e.id);
            const D = [['plate editor', () => openPlateEditor('exp:' + e.id)], ['Export PDF', () => openPdfExport({ kind: 'exp', id: e.id })], ['New experiment', () => openNew(P.id, P.sections[0].id)],
              ['Setup', () => openSetupEditor(e.id)], ['What you need', () => openPrepSheet({ expId: e.id })], ['Recover', () => openRecover()], ['Settings', () => openSettings()]];
            const out = [];
            for (const [name, open] of D) {
              document.querySelectorAll('.modal-back.open').forEach(m => m.classList.remove('open')); await sleep(60);
              open(); await sleep(350);
              const d = [...document.querySelectorAll('.modal-back.open')].pop(); if (!d) { out.push({ name, none: true }); continue; }
              const m = d.querySelector('.modal'), mb = m.getBoundingClientRect();
              const btns = [...m.querySelectorAll('.modal-act button')].filter(b => b.getBoundingClientRect().width > 0);
              const bad = btns.filter(b => { const r = b.getBoundingClientRect(); return r.bottom > innerHeight + 0.5 || r.bottom > mb.bottom + 0.5 || r.top < mb.top - 0.5; }).map(b => (b.textContent || '').trim().slice(0, 24));
              out.push({ name, bad, n: btns.length, modalBottom: Math.round(mb.bottom), vh: innerHeight });
            }
            document.querySelectorAll('.modal-back.open').forEach(m => m.classList.remove('open')); delete LB.data.experiments[e.id];
            return out;
          });
          for (const x of rows) { r.counts.B29++; if (x.none) b29(`${w}x${h} ${x.name}`, 'did not open'); else if (x.bad.length) b29(`${w}x${h} ${x.name}`, `the footer button${x.bad.length > 1 ? 's' : ''} ${x.bad.map(b => '"' + b + '"').join(', ')} fall outside the dialog or the window (dialog bottom ${x.modalBottom}, window ${x.vh})`); }
        }
        await pg.setViewportSize({ width: 1440, height: 900 }); await pg.waitForTimeout(150);
      } catch (e) { b29('harness', String(e && e.message || e).split('\n')[0]); }
    }
    const name = path.basename(u);
    console.log(`\n${name} — ${r.presets} presets, Archive ${r.archive ? 'embedded (protocol cases run)' : 'absent (protocol cases skipped)'}, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    const invs = [...new Set([...Object.keys(r.counts), ...r.out.map(x => x.inv)])].sort();
    for (const inv of invs) {
      const f = r.out.filter(x => x.inv === inv);
      console.log(`  ${f.length ? '✗' : '✓'} ${inv}  ${r.counts[inv] || 0} cases${f.length ? `, ${f.length} findings` : ''}`);
      const show = VERBOSE ? f : f.slice(0, 12);
      show.forEach(x => console.log(`      ${x.case}: ${x.msg}`));
      if (!VERBOSE && f.length > show.length) console.log(`      … ${f.length - show.length} more (--verbose)`);
    }
    if (errs.length) { console.log('  ✗ page errors:'); [...new Set(errs)].forEach(e => console.log('      ' + e)); }
    failed += r.out.length + errs.length;
    await ctx.close();
  }
  await browser.close();
} finally { clearTimeout(stallTimer); srv.kill(); }
console.log(failed ? `\n${failed} finding(s).` : '\nAll invariants hold.');
process.exit(failed ? 1 : 0);
