# part-verification.md — live parts only

## The rule
A fab/distributor part number enters the BOM only after a fetch of its live page **in this session** confirms MPN, package, stock and library
class (basic/extended or the fab's equivalent). Cached numbers, hand-off numbers and memory are not evidence: one earlier hand-off carried
wrong numbers and a stock of 4 passed a "> 0" gate for a 5-board run.

## Every part fact, read live
The rule covers every fact a design or a study takes from a part, not only the fab code: ratings, dimensions, curves, stock and maker.
- Read each fact in this session and cite the URL, the page and the table. A fact that no fetch returns is BLOCKED, never a guess or an
  older note. One study re-read its inputs and found four values from older files wrong *(worked example)*.
- Read the maker field of the live reply. A code that matches the MPN can belong to another maker, and an MPN prefix does not name one. Take
  every limit from that maker's own datasheet.
- The drawing governs a distributor attribute. One listing gave 48 V where the maker's drawing said 20 V *(worked example)*.
- Check the file before you read it. A datasheet link can return an HTML page with a 200 status; test the `%PDF` magic bytes. An image-only
  PDF has no text layer: render the page and read the table.
- A stock read holds on its day only. Re-read every part a new revision reuses, and re-read every thin part on the order day.
- Read the rating that applies to the use, not the headline. A connector's "per pin" current can hold for one powered pin only; the block
  rating sits in the qualification report. Take the end-of-life contact resistance from the product spec limit, not a measured delta.
- A curve belongs to its example design. An efficiency curve holds for its switching frequency, input voltage and inductor only.
- When a maker site refuses a scripted fetch, try a distributor's media list of the part. It often links the maker's own drawing. Keep a
  local copy of any drawing a browser session reads, so the next review can check it.
- Read the stock of the exact size you need. One family stocked its short part deeply and its long part thinly.
- A distributor API can give stock per package variation (reel, cut tape, tray). A null top-level stock does not mean no stock.
  Read every variation.
- "A part exists at the fab" needs a stock line against the run need. A grade can exist with too few pieces for the run.
- A part that goes back to an old MPN gets a new stock read. The old row is not a live read. Read the stock at each gate and
  before a freeze: one regulator went from thousands to 0 in four days *(worked example)*.
- A package shrink can change the dielectric with no word in the diff. Read the DC bias curve on the maker page of the exact part
  before a size change. The class letter does not rank the bias loss. A capacitance that an IC datasheet asks for is the effective value
  under DC bias. The nominal value of a capacitor holds at 0 V.
- Write the rating from the datasheet in the BOM row, not the words of the brief or of the decision row.
- A maker page can hold its curves as numbers. Read those numbers, and read the test condition of each curve from the data.
- Stock can move between the warehouses of a fab and its distributor inside one day. One code read zero and then tens
  of pieces on the same day *(worked example)*. Read a line twice, some minutes apart, before you decide a part change on a zero.
- An order package takes its own live read. A read of the same day by an earlier pass is not enough.
- For each IC with one maker, keep a [V] alternate order code in `Alt_MPN`, where one exists. The alternate is another
  grade or packing, or a pin-compatible part, in the same footprint. Where none exists, write that in the row; the
  stock-trend gate applies. Read both codes on the order day. One stock dropped under the run need in two days
  *(worked example)*.
- A part that is "already on the BOM" fits only when its package matches the land on the board. Read the footprint before
  a decision row names the part.
- A typical curve gives no limit. State the load point that a figure from a curve uses.
- A [V] stock figure names its live source and the time of the read. Read stock from the fab's or the distributor's own page or API.
  A third-party search mirror can lag: one mirror showed deep stock where the fab's live API showed almost none *(worked example)*.
  A mirror read is [K].
- A part that works in linear mode gets a safe-operating-area row before the spec names it. Soft start, a current limit and an
  inrush limit are linear-mode duties. Read the curve at the operating voltage and the pulse duration, derated to the hot case
  temperature. On-resistance does not rank parts for this duty. Parallel devices do not share current in linear mode, so the row
  holds for one device that carries the whole pulse.
- A maker's circuit numbers are not the pin numbers of the standard until a figure shows it. Settle a power pin-row assignment
  from rendered figures of two primary sources: the figure of the standard and a drawing of the maker. Never settle it from
  extracted text or from memory, because a swapped power row shorts the supply. Add a continuity check before first power as an
  arrival row (`release-and-cut.md` §10).

## Tags
| Tag | Meaning | Allowed on a fitted part? |
|---|---|---|
| **[V]** | verified live this session: URL + date + stock + class recorded; the stock from its live source with the read time (a mirror read is [K]) | yes |
| **[K]** | known-unverified (number from memory / an old note / a datasheet) | no — the schematic generator refuses `Confidence K` on a fitted part |
| **[K owner-read]** | the OWNER read the distributor page (date, who, which page) and our tools could not fetch it (login / bot wall) | as a sourced hardware line in PROCUREMENT with the owner's read quoted and an `ARRIVAL_CHECKLIST` row; promoted to [V] only by a fetch of ours — never on the owner's word alone (rule 1 is about evidence we can re-check) |
| **[S]** | select-by-parameter (value, package, tolerance known; MPN not chosen yet) | no — becomes [V] when chosen and fetched |
| **N/A** | global-sourcing / owner-supplied line (no fab code by design) | yes, with an MPN and a procurement row |

## PARTS_VERIFICATION.md table
One row per check, append-only:

| Date | Refdes / value | MPN | Fab code | Package | Stock | Class | URL fetched | Result | Tag |
|---|---|---|---|---|---|---|---|---|---|

Re-verify before every package build (`verify_parts` style script: machine endpoint first, human page as evidence) — stock moves daily.

## Machine endpoints (worked example: JLCPCB / LCSC, verified 2026-09-13)
- `https://wmsc.lcsc.com/ftps/wm/product/detail?productCode=Cxxxx` — JSON (`productModel`, `encapStandard`, `brandNameEn`, stock, prices).
- `https://cart.jlcpcb.com/shoppingCart/smtGood/getComponentDetail?componentCode=Cxxxx` — JSON (`componentModelEn`, `componentLibraryType`, stock, datasheet URL): the basic/extended + fab-stock check.
- `https://www.lcsc.com/product-detail/Cxxxx.html`, `https://jlcpcb.com/partdetail/Cxxxx` — server-rendered evidence pages.
- EasyEDA component API needs a browser UA (403 with a bare one); `easyeda2kicad` fetches symbol/footprint/3D. Post-process converted footprints: zero-ring pegs → NPTH, `attr smd` when every numbered pad is SMD, real pin electrical types (ERC depends on them), duplicate-numbered pegs renumbered `MP<n>`.
- The fab's keyword search answers a POST with a keyword, a page number and a page size. Worked example, 2026-10-24:
  `https://jlcpcb.com/api/overseas-pcb-order/v1/shoppingCart/smtGood/selectSmtComponentList` <!-- style: ok -->
  with the body `{"keyword": "<text>", "currentPage": 1, "pageSize": 25}`. The endpoint is undocumented. Verify it live before use.
  Check the site's terms before scripted use.
  Use it to find codes. Then confirm each code on its detail endpoint.
  Many listed codes show stock 0, so filter on stock before the detail read. The detail endpoint also gives the datasheet
  link when the maker site blocks a script.
Record every endpoint that answered in `90-log/ENV.md`; a fab that changes its API is a BLOCKER row, not a guess.

## Gates that catch the usual mistakes
- **value ↔ MPN ↔ code**: the BOM groups by fab code; a value edited on the symbol does not change the ordered part. Decode the MPN (chip codes) and refuse a group with > 1 value or a Value ≠ decoded MPN.
- **symbol MPN ↔ live MPN**: the fetched record's MPN must equal the symbol field.
- **stock gate run-relative**: `min = ceil(qty_per_board × boards × 1.2)` for EVERY code; below it the package says "PCBA-complete: no — <code> stock N < min" under a STOCK SHORT banner. Owner-preferred absolute floors (for example ≥ 5000 for jellybeans) on top.
- **stock trend on single-source parts**: a single-source part has no verified alternate in `Alt_MPN`. Read its stock at every verification run, at least weekly near the order, and record each read with its date. Project the stock to the order date from the last two reads. Flag a projection under the run-relative `min` above, and bring the owner a decision row: an early buy or an alternate. One single-source display fell from 1447 to 454 in 11 days *(worked example)*.
- **DNP**: DNP parts excluded from BOM and CPL, marked on the symbol and the footprint; DNP does not imply exclude-from-BOM in the schematic tool — set both attributes explicitly.
- **BOM ⊂ CPL** (fiducials, owner-supplied parts are CPL-only), every CPL row inside the outline, drill via count = board vias.
- **CPL rotation**: offsets per footprint family from two independent rotation databases; only agreeing rows are `review: false`; a `+90` for 1×N headers is confirmed only by the fab's 3-D preview. The REVIEW worklist follows the rule (unverified offset), not the side. A measured row per fab part code overrides a footprint-family row (`pcb-layout-dfm.md` §10).
- **Alternates**: `Alt_MPN` / `Alt_LCSC` fields on every symbol; alternates are verified the same way.
- **Consigned parts**: a consigned part is a schematic field, not a note. An empty fab-code field, `Confidence: N/A` and a distributor key move the part from the BOM file to the procurement file. The BOM, the CPL and the procurement file then agree by construction. Never put a fab code with no stock in the fab-code field. Give the row its own datasheet key. Take the distributor variation with stock and the smallest quantity that covers the run need with attrition, in a packaging that the fab accepts. The rotation proof of a consigned part is in `pcb-layout-dfm.md` §10.
- **Part change sweep**: a part change leaves stale figures in every model that reads the part. In the commit of the change, search the old MPN in the spec, the ratings, each model input and the test plan. Search the test plan for the effect of the part, not only its refdes. Check each old MPN against the regenerated BOM, because one row can carry two uses. A check row of the traceability file can hold an MPN in its pattern. Search that file too.

## Datasheets (rule 3)
Every VERIFY item in the findings is closed by reading the primary datasheet, page/section cited in `10-spec/datasheet_notes/<part>.md`, before the
part is drawn. If the vendor site blocks the fetch: `90-log/BLOCKERS.md` row (what was tried, result, workaround — for example an older revision read through
an archive with the deltas marked unknown). Vendor library footprint vs vendor drawing: the drawing governs; the vendor STEP is the only source
for heights. Values read from curves are marked "not in datasheet text" with the reader named.
- **Search the tree before a BLOCKED row.** First read the datasheet reference folder and the note source tables. One study
  filed a vendor drawing as blocked; the same file had sat in the reference folder for six weeks.
- **A table can contradict its own figure.** One display sheet labelled two view-angle symbols horizontal in its table. Its
  figure showed them vertical. Read the symbols and the figure. Record the conflict in the datasheet note, and settle it on the
  bench.
- **Other paths to a PDF.** Some vendor sites refuse a scripted fetch. A distributor's part record often links the same PDF (worked example:
  the LCSC `pdfUrl` field). Some vendors keep a stable direct path (worked example: `ti.com/lit/ds/symlink/<part>.pdf`). Record the path that
  answered in `90-log/ENV.md`. Distributor metadata is not authoritative. A distributor API gives stock, price and
  often a datasheet link. The linked manufacturer PDF is the primary source. Verify every technical artifact against its
  manufacturer-controlled source.
- **The stocked sibling.** A distributor may stock a sibling ordering code, not the one in the design. Read the stocked part's own drawing
  before the footprint takes it. List what differs from the designed part: material, size, options. One option suffix changed only the
  material and the spring height; the footprint held.
- **Read the revision table of a changed datasheet revision first.** One revision added a single warning line to a pin table
  *(worked example)*.
- **Find the order code in the device table of the sheet before a compare.** An order code with a grade suffix can belong
  to the datasheet of a sibling device, not to the sheet that its name suggests.
- **One package code can have two drawings in one sheet.** Read each package page. Check that the land of one drawing
  does not touch a lead or an exposed pad of the part of the other drawing.
- **Vendor models that a scripted fetch cannot reach.** Ask the owner early for the vendor's SPICE models, thermal networks and
  calculators (kickoff F1a). Some sites refuse a scripted fetch, and the owner downloads the files by hand. Read the licence header
  of each file. Keep vendor model files out of a public repository: record the path, the checksum and the licence
  (`high-speed-si.md` §14).
- **A second source with the same case code can have another size tolerance class.** The maker's land table has one row
  for each class. Read the row of the class of the part, and measure the footprint against it.

## Bought hardware (feet, screws, inserts, labels) — where a live read is possible
Rule 1 applies to every purchased item, not only fab codes — and for hardware the usual pages are closed to an agent: **McMaster-Carr answers every
product URL with a login wall for automated / new sessions** (HTTP 200 JS shell; rendered "To continue browsing, please log in"), **Digi-Key sits behind <!-- style: ok -->
Cloudflare, Mouser / Newark / Farnell / RS / Keystone / Essentra return 403**. What does read: the **manufacturer's own product pages in a real browser**
(3M Bumpon pages rendered), the **manufacturer's PDF TDS by curl** (dimension tables, tolerances — ±0.5 mm on moulded shapes), and **small plain-HTML
dealers** (price, stock). So: verify on the manufacturer's site + TDS → [V]. A price or number seen only in a search snippet → [K]. A login-walled
source → `90-log/BLOCKERS.md` row per rule 10, with the exact URL and filter set for the owner to open logged in (2 minutes). Never invent a
number. Never promote a snippet to [V]. Fit numbers belong beside the part: pocket Ø − foot Ø margin at the tolerance limit, height above the sole,
and adhesive area on an annulus when the pocket floor is opened by a counterbore. A count that disagrees between records (yaml five, guide four) is
flagged in the decision row, not resolved silently.
Dealer API reads (worked example: a locale dealer site through its API, 2026-10-10):
- The API keys live in an untracked env file, never in a record, a commit or a chat report.
- A keyword read is not stable for a short numeric MPN. The limit-10 read returned ten other parts the next day and no exact row. Read such
  parts by the dealer's own part number, or raise the limit. A part in hand that is not an order line stays [K]. The table's [V] needs a live
  fetch of the line.
- Check the next price break before you fix a pack quantity. One hundred pieces at the lower unit price cost less than 88 at the higher one.
  Write both numbers in the line, so the choice is visible.
- One dealer did not carry the maker-class hardware (a heat-set insert, a plated pan-head screw). Check the hardware lines on the dealer
  before you plan the order on it. Write a gap as a BLOCKER row, never as a substitute part.

## Fields on every symbol
`MPN, Manufacturer, LCSC (or the fab's code field), Datasheet (the live URL of the fitted code), Confidence (V/K/S/N/A), Alt_MPN, Alt_LCSC`.
The generator copies them to the footprint as hidden properties so schematic parity holds.

## Hardware line schema (what a buyer needs to execute the line — `templates/60-orders/PROCUREMENT.md`)
`Line | Class | MPN | Manufacturer | Spec (thread × length, Ø × h, grade, size) | Drive / head / coating / colour | Material / finish | Qty per unit |
Spares % | Order qty | MOQ | Unit price (currency, date) | Supplier URL (how verified) | Equivalent MPNs | RoHS / REACH source | Fit numbers | Tag`.
The `PARTS_VERIFICATION.md` columns (fab code, package, class) do not fit a screw or a magnet. Hardware rows put the spec in "Refdes / value" and
"Package", the supplier in "URL fetched", and the class in "Class" (screw / insert / magnet / foot / label / O-ring / light pipe).

## Hardware classes and what to verify per class
| Class | Verify on the manufacturer page / TDS | Fit numbers beside the part | Notes |
|---|---|---|---|
| screws (machine, thread-forming for plastics) | thread, length, head Ø / height, drive, material, finish, tensile class | counterbore Ø / depth, pilot Ø for thread-forming (TDS), engagement length | thread-forming (Delta PT / Remform class) is the normal MJF fastener; torque `[OWNER]` until the coupon |
| heat-set / press-fit inserts | OD, length, bore Ø + depth from the TDS, install temperature per material | boss OD ≥ 2 × insert OD; 0.1–0.2 below flush | PA12 needs a higher iron temperature (Tm ≈ 178 °C); PLA creeps above ~45 °C under preload |
| magnets | grade (N35 … N52; hobby sizes Ø6 × 3 / Ø4 × 2 exist only at 80 °C grades on login-free vendor pages — H / SH grades start at 2 × 2 / 4 × 4 via distributors), coating (Ni-Cu-Ni), max operating temperature (N35 ≈ 80 °C, H grades 120 °C), pull force vs gap curve, tolerance | pocket Ø = magnet Ø + 0.4 glued (MJF) / + 0.1 light press (PLA), depth = h + recess, pocket wall ≥ the wall gate | polarity keyed by geometry (asymmetric boss), never by a mark cut into the face; imperial 6.35 vs metric 6.0 stated |
| adhesive feet / pads | shape (flat-top vs hemisphere), Ø × h, adhesive family, **substrate compatibility table** | pocket Ø − foot Ø at the tolerance limit (moulded ±0.5), adhesive annulus area | **PA12 is a low-surface-energy plastic and MJF surfaces are porous: most PSA feet (incl. acrylic Bumpon) need a primer or fail — the TDS substrate table (or a named primer) is part of the [V] check for anything bonded to nylon** |
| labels / badges / inlay plates | material, thickness, print process, adhesive, temperature rating | recess = label + 1 mm each side, flat land, orientation | regulatory / serial marks go here (release-and-cut §7) |
| O-rings / gaskets | ID, cross-section, material (NBR / silicone), hardness, compression set | groove width / depth for 15–25 % compression | only if the enclosure claims any ingress rating |
| light pipes | Ø, length, material, bend radius, mounting (press / snap) | hole Ø + 0.1, LED-to-pipe gap | VERIFY the LED position against the mesh of record |
| fans | frame size, hole count and pattern (4 even when one SKU drawing shows 3), thickness, connector, airflow at the working point | boss count = hole count, screw type | |