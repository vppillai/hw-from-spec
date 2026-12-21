# 10-spec/SPEC.md — {{PROJECT}} rev {{SPEC_REV}} ({{DATE}}) — the artefact at G0

Every requirement has an ID, a measurable statement, and a `VERIFY` tag where the value rests on a datasheet, drawing or standard nobody has
read yet (skill `SKILL.md` §4). The ID is `R-<family><nn>`: E electrical, M mechanical, P parts, S silk/UX, T test, W software. Run
`grep -o 'R-[A-Z]*' -r docs` before you choose a new family, because a prefix collision happened once. Each `VERIFY` item is closed in
`10-spec/datasheet_notes/<part>.md` or BLOCKED.
Numbers that must agree between sections are cross-referenced by ID, never repeated. Owner choices from the kickoff questionnaire are cited
by their D row, not re-stated.

## 1. Purpose and product class
{{one paragraph: what it is, who uses it, engineering sample / product; D row for the product class}}

Scope {{SCOPE}} (kickoff A0): `scripts/project.py scaffold --scope` dropped the sections of the other scopes. In mech scope the
fit input (a board STEP / mesh or dimensions) is a row in §4 tagged [V] (measured / vendor drawing) or [K] (owner-stated, unverified).

Approaches considered. One row per approach, the chosen one first. Give each rejected approach its reason in one line, so a review
does not open it again. A new approach is a new row with its D row.
| Approach | Verdict | Reason (one line) | D row |
|---|---|---|---|
| {{chosen approach}} | chosen | {{reason}} | D-{{nn}} |
| {{alternative}} | rejected | {{reason}} | D-{{nn}} |

## 2. Interfaces (connectors, buses, power in / out)
In-line or pass-through product: write each interface row from the standard that the existing source meets, and cite the clause.
The internals of the downstream unit are a sanity check only (`references/schematic-phase.md` §7).
| ID | Interface | Connector / part | Signals / rails | Numbers that must agree with |
|---|---|---|---|---|
| R-E01 | {{interface, e.g. power in: connector type, V, A}} | {{MPN or [S] parameters}} `VERIFY` | | R-M02, R-T01 |

## 3. Electrical requirements {{ee,both}}
| ID | Requirement | Value / limit | Source | VERIFY | {{ee,both}}
|---|---|---|---|---| {{ee,both}}
| R-E02 | {{rail}} | {{V, A, ripple}} | {{datasheet §}} | `VERIFY` | {{ee,both}}

## 4. Mechanical requirements (board outline, mounting, enclosure inputs)
| ID | Requirement | Value | Agrees with |
|---|---|---|---|
| R-M01 | board: layers {{n}}, thickness {{mm}}, copper {{oz}} outer / {{oz}} inner, finish {{ENIG}}, mask {{colour}} — stack-up template `{{FAB_TEMPLATE}}` | | D-{{nn}} (kickoff), `references/pcb-layout-dfm.md` §2 | {{ee,both}}
| R-M02 | outline {{W × L}}, corner R, mounting holes {{n × M3}}, keep-outs | | {{case.yaml (both) / the customer's fixture drawing (ee)}} | {{ee,both}}
| R-M03 | assembly sides {{top-only / both}}; press-fit fixture bands | | D-{{nn}} | {{ee,both}}
| R-M04 | fit input of record: {{board STEP / mesh path + md5, or W × L × H + hole pattern}} [{{V / K}}] | | `paths.mesh_provenance`, case.yaml | {{mech}}
| R-M05 | envelope {{W × L × H}}, interface positions / windows, materials + print or CNC target per `project.yaml print_targets`, fits (per-preset knobs) | | D-{{nn}} (kickoff A4, C1–C9), case.yaml | {{mech,both}}

## 5. Parts policy
| ID | Rule | Reason |
|---|---|---|
| R-P01 | every fitted part [V] on the fab's library (electronics) or the manufacturer's page + TDS (hardware: inserts, magnets, feet, screws) before it is drawn; no invented numbers | skill rule 1 |
| R-P02 | min package {{0402}}, no {{0201}}; signal links {{0603}}, power links {{1206}} | D-{{nn}} (kickoff) | {{ee,both}}
| R-P03 | design rules per `references/pcb-layout-dfm.md` §4 at the fab's {{date}} table + margin | | {{ee,both}}

## 6. Silk / UX {{ee,both}}
R-S01 self-documenting labels at every switch, jumper, test point, header; R-S02 polarity mark on every polarised part; … {{ee,both}}

## 7. Software / test
R-W01 bring-up tool with `--selftest` / `--dry-run`; R-T01 every requirement above has a T-nn row in `20-design/TEST_PLAN.md`. {{ee,both}}
R-T01 every requirement above has a T-nn row in `20-design/TEST_PLAN.md` (fit, clearance, insert torque, drop / load where FEA is in scope). {{mech}}

## 8. Enclosure concept (inputs the case generator reads) {{mech,both}}
Pieces, retention, coupling, feet, labelling, fan / vents / light pipe — as decided at kickoff (D rows); print targets = `project.yaml print_targets`. {{mech,both}}

## 9. VERIFY list (generated view: `grep -n VERIFY 10-spec/SPEC.md` → `20-design/VERIFY.md`)
## 10. Open questions (each becomes a CC row OPEN, never a silent assumption)

## 11. Known limitations (kickoff I5)
A known limitation is a limit that the system has with or without this product. Record it here with its source. Do not design it
away, and do not write a requirement for it. A limit that the product must remove is a requirement in §3 or §4, not a row here.
| ID | Limitation | Source (standard clause, measurement, vendor statement) | What the product does about it |
|---|---|---|---|
| L-01 | {{limitation}} | {{source}} | {{nothing / reports it / stated in the manual}} |
