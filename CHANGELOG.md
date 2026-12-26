# CHANGELOG — hw-from-spec

## Current state (0.15.0): read this instead of replaying the entries below

- **Procedure** `SKILL.md`: day-1 setup + the kickoff questionnaire (A0 scope, then every owner decision the scope needs, recommended answers,
  fifteen batches at most, one bulk option after the first two), layout-forward design from kickoff to G1 (floorplan, channel and escape counts, power-stage templates,
  placement budgets fed into the models, a routability gate before the schematic freezes; never a feature cut for layout),
  the gate model per scope (ee: G0 → G1 → G2 → order; mech: G0 → M1 → M2 → case order; both), the manufacturability bar
  (zero errors / zero warnings / no waivers, enforced by scripts), generated-only, the decision log, parts tags [V] / [K] / [K owner-read] / [S],
  blind reviews with a record-reading verifier, layout + fab DFM mirror, the case pipeline with two PURE mesh gates (census margin, print-DFM
  floor), the stability row for anything that stands free (kickoff C12) and the three assembly-model rows (every placement det +1, a fit row per
  mating pair, an orientation row per one-sided part type, a fit row pair per degree of freedom — renders are not evidence of buildability),
  the power-path proof on the routed copper before G2, the stalled-router method with board identity by content and the item diff,
  the change-set round for a routing-driven change, the freeze with recorded risks, the double-blind drawing round at M1 of a printed part, the printed-case fit round (one short locating feature per parting line with its bind angle, seams in notches off the
  contact faces, a fit coupon before the parts, G-code as the evidence for every print claim), the software track, release cut + production cut + the arrival checklist + spec errata, agent operations with a measured resource budget
  (measure → audit → change; previews on the fast engine, geometry of record on the engine that passes the mesh gates; caches as determinism checks), the retro,
  the next revision (one study per open area; a blind pass per discipline per gate), measurements that check their own counters,
  the PCBA fab after the order (engineer questions answered on pad-1 positions, the production-file package diffed per layer) and its upfront
  half (`ASSEMBLY_NOTES` in the package, the fab's-eye silk pass, hole sizes in the order remark, arrival rows A-0 / A-5), the fab's second
  round pixel-diffed before an answer, colour / cosmetic inserts (the whole face, host frame + lip + sill, the edge budget, fused STL for DFM
  and colour 3MF for the order) and the at-the-gate map rule (`design_margin` ≥ 0.3, a census FAIL row under the design line; the six-view read of §7 step 4 counted by `heatmap_count`, gated by `vendor_gate`; every order file read in its own format, the colour 3MF with its fuse rows).
- **Scripts** (`project.yaml`-driven, every one with `--selftest`, exit 0 / 1 / 2): `project.py` (reader, scaffold, slots, kickoff --check,
  gates-required, record, env), `known_issues`, `traceability`, `release_report`, `collect_renders`, `assembly_guide`, `reorg_paths`, `dfm_check`,
  `erc_gate`, `gate_check`, `handoff_header`, `thin_wall_census` (`wall_gate` on the mesh; legend boxes with a Z band; accepted clusters re-matched by class and bbox), `print_dfm` (printability-floor gate + `--validate`),
  `thin_wall_check` (quick look + pinch), `heatmap_count` (yellow / red of a vendor map capture, stdlib), `vendor_gate` (the API flag + six 0 / 0 captures per STL of record; `--newest` picks the round folder), `stability` (CoG vs support hull at the worst pose; `improper_placements` = the det +1 row), `scad_lint`, `step2stl`, `arrival_checklist`, `skill_retro` (+ `--apply`), `jobs.sh` (the heavy-job
  pool), `adopt_gates.sh`, `clone_gate.sh`, `doc_voice_lint`, `generic_lint` (generic shapes in the repo, names in a private term file), `rule_check` (core rules present, folklore absent, `--mutate` proof). The writing gates are `style_lint` and `style_gate` (the dated baseline). Mesh stack: `numpy trimesh scipy shapely rtree networkx
  mapbox-earcut embreex` (the Embree ray engine keeps a census in seconds under 1 GB).
- **Layout** (`references/project-yaml.md` §Layout): ten numbered folders in the order of the project's life — `00-now` (five generated answer
  pages) `10-spec` `20-design` `30-board` `40-case` `50-kits` `60-orders` `70-release` `80-reviews` `90-log` — plus the machinery (`gen/ scripts/
  tools/ lib/ Makefile CLAUDE.md`). Names are nouns (a revision is `rev0`, a kit is its print target, the hash lives inside the folder), one current
  thing per path, records beside what they describe, one home per product (never a mixed `tools/`), shared inputs in `assets/`, build output
  ignored and deletable, a README in every folder; every path is a `paths:` key with these defaults; the templates folder mirrors the tree.
  The release folder holds copies named by use, its README the manifest; the order record sits beside the manufactured files; the tree is clean
  after every build (SKILL §0 step 8, `references/release-and-cut.md` §12–§14).
- **Templates**: CLAUDE.md, project.yaml (kickoff / board / print_targets / fab_dfm / arrival_checklist / host), SPEC + VERIFY + SPEC_ERRATA,
  the governance records, PARTS_VERIFICATION + PROCUREMENT, TEST_PLAN, REVIEW_HANDOFF, DFM_ROUND, VENDOR_REVIEW_RECORD, CENSUS_GATE_ROWS,
  design/{traceability, erc_accept, dfm_processes, arrival_checklist}.yaml, production_cut.yaml, datasheet note, G1 pack, CI workflows + Makefile.
- **References**: project-yaml, kickoff-questionnaire, schematic-phase, pcb-layout-dfm, fab-dfm, case-pipeline, dfm-printed-enclosure,
  print-dfm, print-kit, fdm-print-optimisation, cnc-enclosure, fea-stage, part-verification, software-track, release-and-cut, vendor-review,
  agent-ops, high-speed-si, pitfalls — one home per rule, the others link.
- **Checks**: three read-only tiers — inner `scripts/iteration_gate.sh [-- <cmd> ...]` (a change's `--check` + grader set), standard
  `scripts/adopt_gates.sh --no-clone` (`make gates`), release `scripts/adopt_gates.sh` (`make check`); `smoke/run_smoke.sh` runs every script selftest, the rule greps, the enforcement negatives, both lints
  and the evals; 22 evals
  with mechanical checks; `docs/reviews/INDEX.md` lists every blind review of the skill.
- **Generic by rule**: the skill names no project, private part, board, order, private account or person (its own public repository
  address and public pull-request numbers excepted) — `scripts/generic_lint.py` reads the whole repo
  (CHANGELOG and docs included; history keeps its measured numbers), a fenced worked example keeps numbers and kinds but never a name, and the
  repo carries no project retro (a retro report is folded, then deleted).

## 0.15.0 - 2026-12-21 - Review preflight, linear-mode parts, power protection rules and eight kickoff questions

Source: the log of one project from kickoff to its G0 round. An in-line power board went through studies, simulations and a
spec review. This is a minor bump: the review workflows gain a Prepare step, and the questionnaire gains a batch.

### Added
- `workflows/blind-deep-review.js`, `workflows/delta-audit.js`: a preflight of the external CLI in the Prepare phase, one run
  per distinct model in the frozen worktree. An empty output stops the round, or moves the seat to the in-session fallback.
  New slots: `{{EXTERNAL_TRUST_FLAG}}`, `{{ON_PREFLIGHT_FAIL}}`, `{{RUNNING_STUDIES}}`. The wrapper reports `tool_failed`, and
  the merge names each single-family seat. The merge also lists what was written after the freeze and states both commits
  of the hand-off.
- `workflows/README.md` "External models": the preflight, workspace trust as the owner's choice, a tool failure is not zero
  findings. Step 3: the running studies before the freeze and the commit that the header names.
- `SKILL.md` §4: three part rules (the source of a [V] stock figure, the safe operating area of a linear-mode part, power pin
  rows from two rendered figures). §5: the pre-freeze list of studies, the header commit, the preflight, and the interface
  rule for an in-line product. §11: when to run the standard and release tiers, and `set -o pipefail`.
- `references/part-verification.md`: mirror stock is [K], the safe-operating-area row, pin rows from two primary figures,
  vendor models that a scripted fetch cannot reach.
- `references/schematic-phase.md` §7: seven rules. An in-line product presents what its source presents. The others cover the
  linear-mode part, auto-retry into a fault that stays, the hardware latch, thresholds against the upstream envelope, lockouts
  in the simulation and vendor models before the order.
- `references/agent-ops.md` §1: a hand-off file between the owners of one document. §4: four review lines. §5.3: the pipe
  status and the read-only guard beside parallel writers.
- `references/kickoff-questionnaire.md`: B12 (the power-up state of each switched output), E5 (what an outside review tool may
  read), F1a (vendor models), F3 (a part that the fab's library lacks), H5 to H7 (repository and what stays out, a progress
  page, where tools install) and I5 (known limitations). Batch 14 is new. One bulk option comes after batches 0 and 1.
- `templates/project.yaml`, `templates/10-spec/KICKOFF_ANSWERS.md`: a landing key and a row for each new question.
- `templates/10-spec/SPEC.md`: the approaches table in §1, the in-line interface line in §2, and §11 Known limitations.
- `references/pitfalls.md`: 20 dated lines in the process, agents, tooling and sourcing sections.
- `evals/evals.json`: evals 20 to 22 (empty external reports, an in-line power switch spec, the bulk kickoff answer).
  `evals/core_rules.yaml` and its manifest: the groups `review-tooling` and `part-selection`.

### Changed
- `scripts/handoff_header.py`: the Generated row says that the hand-off commit is the next one. The selftest checks the line.
- `evals/evals.json`: eval 8 says fifteen batches and names the bulk option. Eval 12 says B1 to B12.
- `references/pcb-layout-dfm.md` §1.8: placement and routing tools from outside the chain. Vendor layout rules in one measured table, an annealing placer under locks and keep-outs, the floorplan graded before routing, an outside router as a probe only, each verdict dated with the tool commit. Six `pitfalls.md` lines.
- Version 0.15.0 in `SKILL.md`, `README.md` and "Current state".

### Not done
- No script checks the keep-out list of H5 against the tracked files. The project writes that check with its checksum list.
- The skill's own scripts and command blocks hold no `cmd | tail && next` chain, so no script changed for that rule.
- Eval 11 still says B1 to B11 for the questions that a mech project never sees.
- `scripts/project.py kickoff --check` does not read the `Rec.` column, so it does not tell a bulk row from a single answer.

## 0.14.1 - 2026-12-21 - Proof of a small change, late items, rotation rule scope and bench readings

Source: the project log of 2026-12-01 to 2026-12-16. A routed board took late pads, land changes and a part change before its
order. This is a patch bump: rules in existing sections, no procedure step.

### Added
- `references/pcb-layout-dfm.md` §1.6: a clean end and a guarded land for a drawn route, the duplicate count, old template
  copper after a net change.
- `references/pcb-layout-dfm.md` §1.7: the duplicate count of a dump, the three legs of "no copper change" and a change that is local by
  place. It also holds the item ids of a candidate, error classes across hosts and a draw with no direction. The package
  lines are the stop on a difference from the reviewed set, a zip with its own file list and a field change as text.
- `references/pcb-layout-dfm.md` §2.1: a plated hole that becomes unplated, every alignment gate after one changed term,
  the gauge cap, bare boards for a pin gauge, the spacer and its screw hole play.
- `references/pcb-layout-dfm.md` §7: the paste-only pad and the bridges of a paste ring. §10: the scope of a rotation rule.
- `references/pcb-layout-dfm.md` §11: display tails, a part at 45 degrees, a late item on a routed board, the fill after a
  pad change. §14: the gap between two pads of one net, geometry tests.
- `references/part-verification.md`: two stock reads before a zero decides, the read of the order package and an alternate order code per
  IC with one maker. It also holds the land of a part "already on the BOM" and typical curves. The datasheet lines are the
  revision table, the order code in the device table, two drawings per package code and the tolerance class of a second source.
- `references/schematic-phase.md` §7: five power rules (a capacitor behind a moved limit resistor, a rail that cannot sink,
  the drift of a series string, lower-limit budgets, the load-release step with each load on the rail).
- `references/software-track.md` §18: expected readings from the netlist, the state of each programmable part, the two
  checks of a bench step at a low supply.
- `references/agent-ops.md` §2: one line on shared files and the shorter way to stage one hunk. §3: the row id read. §4: four review lines. §5.2: a host name is
  no permission.
- `references/fab-dfm.md` §2 item 8: the checker names a feature by its size.
- `references/pitfalls.md`: 60 dated lines in the process, agents, tooling, CAD, layout, silk, fab, sourcing, case and
  software sections.

### Changed
- `references/part-verification.md` gates: the part change sweep also searches the check patterns of the traceability file.
- `evals/core_rules.yaml` and its manifest: the guard list of `references/software-track.md` §18 holds the 12 added sentences.
- Version 0.14.1 in `SKILL.md`, `README.md` and "Current state".

### Not done
- No script runs the three-leg proof or the text write of board fields. The project builds both from its own board dump.

## 0.14.0 - 2026-12-01 - Stalled routers, board identity, the change-set round and the freeze

Source: the project log of 2026-11-14 to 2026-12-01. A dense board stalled in scripted routing and closed after a scripted
plan of drawn exits. Order previews and a freeze with recorded risks followed. This is a minor bump: a new review round and
two new procedure steps.

### Added
- `SKILL.md` §1.4: converging to a freeze. One decision row lists the cuts, the accepted risks and what is not cut.
- `SKILL.md` §2: a gate must be able to fail, and a variant board owns its inputs. §5: the change-set round for a design change that fixes routing after G1.
- `references/pcb-layout-dfm.md` §1.6: when the scripted router stalls. It covers the open-item classes, the fixed walls, the
  lay-alone test and the placement gate. It also covers the band flow count, scratch stack-ups, the carry and the local rip.
- `references/pcb-layout-dfm.md` §1.7: board identity by content, the item diff, fills by area and Gerber sets as objects. It
  also holds the proof of a revision that changes values only.
- `references/pcb-layout-dfm.md` §1.1: a placement record with a lock, one target pin per small part, two-port templates.
- `references/pcb-layout-dfm.md` §1.5: a return row per power pin class and a rail row from the input connector. Review row 8.
- `references/pcb-layout-dfm.md` §10: offsets keyed on the fab part code with a date, and the rotation sign check.
  The placement file is in the Gerber frame.
- `references/pcb-layout-dfm.md` §11: the drawing read for parts that a hand, a plug or a flex meets.
- `references/pcb-layout-dfm.md` §14: capped CLI lists and the via against slot check.
- `references/fab-dfm.md` §2 item 8: a control run with every candidate. §5: three quote form lines.
- `references/part-verification.md`: stock against the run need, the DC bias read before a package shrink, the BOM rating, maker curves, consigned parts
  and the part change sweep.
- `references/schematic-phase.md` §2: the safety-net pin check and the BOM row of a part that becomes fitted. §7: the sweep
  when a block leaves, thermal states, loss terms and the fuse limit.
- `references/agent-ops.md` §4: four review lines. §5.1: three remote lines. §5.3: seven shell and worktree lines. §8 item 11:
  the disk check.
- `references/high-speed-si.md` §7.1: one direction per mesh study, the ordered mesh series, the end by time and the
  record taper.
- `references/high-speed-si.md` §11: the bias outside U, the yield error, the fit check, shared model code, named gate runs and accept bands. §15 items 71 to 75. §16: run folders.
- `references/pitfalls.md`: 67 dated lines in the process, agents, tooling, CAD, layout, SI, silk, fab, sourcing, case and documentation sections.

### Changed
- `references/pcb-layout-dfm.md` §10: the fab's engineer rows are grouped by fab part code and footprint, with the date. A measured
  row per code overrides a seed row by footprint name. A part marked consigned is the one exception to the empty fab-code stop.
- `SKILL.md` §1.3 and `references/pcb-layout-dfm.md` §0.8: a stalled router gets the diagnosis of §1.6 before the return to the gate.
- `references/part-verification.md` gates: the rotation line names the measured row per fab part code.
- `references/high-speed-si.md` §15 item 65 names items 67 to 75.
- Version 0.14.0 in `SKILL.md`, `README.md` and "Current state".

### Not done
- No script computes the content signature or the item diff. The project builds both from its own board dump.
- No template holds the accepted-risk file. No eval asserts the new rows yet.
- Left out as tool-specific or single-design: the solver, router and container tool findings of one project, and its
  switching-stage values.

## 0.13.1 - 2026-11-14 - Power-path proof, SI model checks, bench reads and remote polls

Source: the project log of 2026-11-13 and 2026-11-14. A power path proved on assumed copper failed on the routed board.
Several SI and remote-lane lessons came from the same loop. This is a patch bump: new rules in existing steps.

### Added
- `references/pcb-layout-dfm.md` §1.5: the power-path proof against the routed copper. It starts with the
  resistor-network count and the proof end at the model node. The path-row check on routed copper comes next. The what-if plan through
  the generator and the branch split at the capacitor node follow. Then come the budget-shape sweep, the same copper in the
  transient model and the RSS at a fixed operating point. The set-point ceiling, the one-sided trim gate and the per-grant
  release top close it. Seven G2 review rows follow.
- `references/pcb-layout-dfm.md` §1.1: give each long exit track a row with a free exit. Turn a two-pad link to its branch.
- `references/high-speed-si.md` §7.1: grow the box once before you trust an absorbing boundary. §15 item 67 checks it.
- `references/high-speed-si.md` §3.1: check the board in two zones and prove the old mode on a changed model. Run each
  hole pattern on its own loop. §15 items 68 to 70 check them.
- `references/software-track.md` §18: a leakage read at a connector pin reads the whole node. Check every part on the
  node before you pick a read voltage.
- `references/agent-ops.md` §5.1: a job-list watcher ends on an empty list. Bound every remote poll with a hard time
  limit. A volume prune keeps named volumes.
- `references/pitfalls.md`: 19 dated lines in the layout, SI, software and agents sections.

### Changed
- `references/high-speed-si.md` §15 item 65: items 67 to 70 also apply to tier-3 lanes.
- `SKILL.md` "Where to look": the G1 to G2 row names the power-path proof. The title of `references/pcb-layout-dfm.md`
  names §1.5.
- `evals/core_rules.yaml`: the §18 guard list holds the seven new bench sentences. `evals/core_rules_manifest.yaml` is
  refreshed for that entry.
- Version 0.13.1 in `SKILL.md`, `README.md` and "Current state".

### Not done
- No script solves the resistor network. The project builds it from its own board export.
- No eval asserts the power-path rows yet.

## 0.13.0 - 2026-11-13 - Layout-forward design from kickoff to G1

Source: the owner's direction of 2026-11-13 and the project log of the same day. Parts, design and schematic were done with no
layout limits in mind. A dense board then stalled in routing. The skill now plans the layout from kickoff and gates it at G1.
Features are never cut for layout. This is a minor bump: a new procedure step.

### Added
- `SKILL.md` §1.3: the layout-forward step from kickoff through G0 and G1 [ee, both]. It names the budgets at kickoff, the
  floorplan and power-stage templates before the G0 ask, the counts and budget rows from G0 to G1, and the routability gate.
- `references/pcb-layout-dfm.md` §0: the method. It covers the never-cut rule, the budgets with a fallback order (§0.1), the
  floorplan (§0.2), the channel count (§0.3) and the escape count (§0.4). It also covers the power-stage templates (§0.5), the
  placement budgets for the models (§0.6), the pinouts (§0.7), the gate table with defaults (§0.8) and a G1 checklist (§0.9).
- `references/kickoff-questionnaire.md`: B9 (size and layer budget with the fallback), B10 (the routability gate limits) and
  B11 (pin and part swaps). They form batch 13. The answers land in `board.budget`, `board.routability_gate` and `board.swaps`.
- `references/high-speed-si.md` §5: set the SI placement and stub budgets before G1. §15 item 66 checks them.
- `references/pitfalls.md`: 4 dated lines in the layout section.

### Changed
- `SKILL.md`: §0.1 lists the three new kickoff classes. The §1 ee gate line names the floorplan and the routability gate.
  The "Where to look" table has a kickoff to G1 row.
- `templates/90-log/GATES.md`: G0 asks for the floorplan and the power-stage templates. G1 asks for the routability gate.
- `references/schematic-phase.md`: the G1 pack holds `routability.md`. The G0 → G1 order runs the gate as step 4a.
- `templates/10-spec/KICKOFF_ANSWERS.md`, `templates/project.yaml`, `references/project-yaml.md` and `README.md`: fourteen
  batches and B1 to B11.
- `evals/evals.json`: eval 8 says fourteen batches. Evals 11 and 12 say B1 to B11 in the expected output and the assertions.
- `references/pcb-layout-dfm.md` §2: the via-site count points to the escape count of §0.4.

### Not done
- No script computes the gate. The project generates `routability.md`; the skill gives the rows and the defaults.
- The damper, supply-feed and protection-array lessons were already in `references/pcb-layout-dfm.md` §1.1 and §1.4. Section 0
  links them and does not repeat them.
- No eval asserts the routability gate yet. Add one when a project runs the gate.

## 0.12.11 - 2026-11-13 - Paired runs: time-cut noise, controls, slopes

Source: the project log of 2026-11-13, after the 0.12.10 cut. The entry adds rules to `references/high-speed-si.md`.
It adds 6 lines to `references/pitfalls.md`. Two blind reviews of the draft, a fix-check and their fixes are folded in.

### Added
- `references/high-speed-si.md` §10.2: a new section on paired runs. Read a pair difference against the time-cut noise and
  the mesh spread. Read the model defaults. Check each control against the run of record of its geometry. Test the boundary
  type first on a control that differs. Take a re-trim slope on the stack-up in use, with the proposed point at one end of the span.
  The boundary rule applies the one-knob controls of §0.3 to a control run. It does not repeat them.
- `references/high-speed-si.md` §3: the fence-gap cut-off rule is a screen. A pair at the worst stacked corner judges a gap
  above it. A kept gap is a recorded deviation.
- `references/high-speed-si.md` §15 items 62 to 64: the paired-run checks.

### Changed
- `references/high-speed-si.md` §15 item 57 asks for a pair and a deviation record on each gap above the cut-off width.
- `references/high-speed-si.md` §15: the tier item is now item 65 and covers items 3 to 64.

### Not done
- Two source lines report one event: a control 3.1 dB high from the boundary type. They are one pitfalls line.
- No script changes. The rules need no new gate.

## 0.12.10 - 2026-11-13 - Closed-in supply pins, pinned run keys, damper copper

Source: the project log of 2026-11-12 and 2026-11-13, after the 0.12.9 cut. The entry adds rules to two references.
It adds 3 lines to `references/pitfalls.md`. Two blind reviews of the draft and their fixes are folded in.

### Added
- `references/pcb-layout-dfm.md` §1.1: put the routed copper of each damper branch into the power model at placement.
- `references/pcb-layout-dfm.md` §1.4: draw a supply feed to each part that scripted lines close in, then trace its pads again.
- `references/high-speed-si.md` §3.3: pin every run's material and stack-up keys in its command file. Diff them before a batch.
- `references/high-speed-si.md` §15 item 61: does each command file pin its material and stack-up values?

### Changed
- `references/high-speed-si.md` §15: the tier item is now item 62 and covers items 3 to 61.

### Not done
- One candidate rule (draw each scripted supply feed before a channel count) is already in §1.4. It is not repeated.
- No script changes. The rules need no new gate.

## 0.12.9 - 2026-11-12 - Reach checks, router repeat, worktree tool links

Source: the project log of 2026-11-12, after the 0.12.8 cut. The entry adds rules to two references.
It adds 6 lines to `references/pitfalls.md` and extends one.

### Added
- `references/pcb-layout-dfm.md` §1.4: define the reach terms. Trace each pad's free region before a line-order change at a window.
- `references/pcb-layout-dfm.md` §1.4: test reach from the source before you free a strip. Join layers only at free via sites.
- `references/pcb-layout-dfm.md` §1.4: draw each scripted supply feed before a channel count.
- `references/pcb-layout-dfm.md` §1.1: put a flow-through protection array next to the connector, between it and the protected part.
- `references/pcb-layout-dfm.md` §1.2: check that the router repeats. Compare medians over three or more runs when it does not.
- `references/agent-ops.md` §5.3: link the environment and ignored tool files into a fresh worktree. Regenerate generated files.

### Changed
- `references/pcb-layout-dfm.md` §1.2: the one-thread determinism clause moves into the new repeat rule, as its first step.
- `references/pitfalls.md`: the router determinism line points to §1.2.

## 0.12.8 - 2026-11-12 - Yield gates, guarded relaxations, common-mode budgets, fence gaps

Source: the project log of 2026-11-12, after the 0.12.7 cut. The entry adds rules to SKILL.md and two references.
It adds 7 lines to `references/pitfalls.md`. Two blind reviews of the draft and their fixes are folded in.

### Added
- `SKILL.md` §3 check 2: gate a performance limit on predicted yield when each term has a known spread. Keep the worst case for a damage or safety limit.
- `SKILL.md` §3 check 6: relax a line only through a decision row. Guard what the old line protected. Add a no-regression rule.
- `references/high-speed-si.md` §3: a gap in a via fence acts as a waveguide. Keep it well below the cut-off width.
- `references/high-speed-si.md` §8: remove the common-mode part of an FDTD differential port with a common-mode drive run.
- `references/high-speed-si.md` §9.2: a common-mode voltage budget includes SCD11, SCC11, SCC22, SCC21 and both terminations.
- `references/high-speed-si.md` §10.1: never carry a fix's gain to another structure by ratio or dB step. Run the fix on each structure.
- `references/high-speed-si.md` §11: gate on predicted yield with an owner target. A stacked-corner fail with a passing yield is a stated risk.
- `references/high-speed-si.md` §15: review items 57 to 60 for these rules.
- `references/pcb-layout-dfm.md` §3: a pointer to the fence-gap rule.
- `references/pitfalls.md`: dated lines in process, layout and si.

### Changed
- `references/high-speed-si.md` §0.2 step 8: with a yield target and a qualified surrogate, the yield gates.
- `references/high-speed-si.md` §10 surrogate check 5: corner runs are the value of record; §11 names what gates.
- `references/high-speed-si.md` §15: the tier item is now item 61 and covers items 3 to 60.

### Not done
- No script changes. The rules need no new gate.
- The current-state summary needs no new line: no script, template folder or reference was added.

## 0.12.7 - 2026-11-12 - Limits that can converge, a compute ledger, keep-outs read on the drawing

Source: the project log of 2026-11-11 and 2026-11-12, after the 0.12.6 cut. The entry adds rules to SKILL.md and four references.
It adds 11 lines to `references/pitfalls.md`. Two blind reviews of the draft and their fixes are folded in.

### Added
- `SKILL.md` §3:
  - Check 6 on every owner option: a limit that can converge. State and freeze one budget U and a guard-band rule before the
    verdict runs. Fix each pass line before its run. One qualified model of record plus U decides. A method outside U reopens U.
  - Give each tuning loop a stop rule. Open the cited source before a row quotes it. Write `abs(x)`, never `|x|`, in a parsed table.
- `references/high-speed-si.md`: §4 a side-attached loop entry turns seating error into skew. §9.2 convert a mode-conversion
  line in dB to common-mode volts at the module input.
- `references/agent-ops.md` §5.1: the dispatcher queue race, and an append-only compute ledger from day 1.
- `references/fea-stage.md` "Thermal": define whether a limit means the local or the whole-board rise.
- `references/pcb-layout-dfm.md` §11: read the connector drawing before you advise on copper under a cage or shell.
- `references/pitfalls.md`: dated lines in process, agents, layout, si, fea and records.

### Changed
- `SKILL.md` §3: "five checks" is now "six checks". §0 step 6: three ledgers are now four, with the compute ledger.
- `references/high-speed-si.md` §11: a verdict no longer takes the worst of the method corners in hand. One model of record
  plus U decides. U lists mesh, solver, boundary and fab, each sized at its own source and frozen.
- `references/high-speed-si.md` §0.3: a stop rule per tuning loop. §11: a margin under U is MARGINAL.
- `references/high-speed-si.md` §6.3: the open-solver shift is the solver term of U, never added twice.
- `references/high-speed-si.md` §9.2: the design-limit bullet points to the new dB-to-volts bullet for its basis.

### Not done
- No script changes. The rules need no new gate.
- The current-state summary needs no new line: no script, template folder or reference was added.

## 0.12.6 - 2026-11-11 - Runs ranked by estimate, surrogates checked before a yield, mated fixture limits, near-coincident snaps

Source: the project log of 2026-11-11, after the 0.12.5 cut. The entry adds rules to four references and 11 lines to
`references/pitfalls.md`. Nothing is removed. Two blind reviews of the draft and their fixes are folded in.

### Added
- `references/high-speed-si.md`:
  - §0.2 step 1 and §9.1: for a fixture-class board, read the published fixture limits before a flat project line. The OIF
    CEI implementation agreements are one public example, read live in OIF-CEI-05.1 (2022-12-29) at
    https://www.oiforum.com/wp-content/uploads/OIF-CEI-5.1.pdf. A product channel takes the channel clause. Judge a
    mated-pair mask on the full mixed-mode cascade, never on one board.
  - §10: validate a corner surrogate per loop (terms against runs, condition number, worst leave-one-out error against the
    margin, interior hold-outs, the fit domain). Draw each fab term at its own level: lot, panel or board.
  - §10.1: the complex estimate ranks the run queue and decides which optional probes run. A required run still runs. To
    first order, a centring retune moves the pass window and does not widen it.
  - §11: a correction in dB holds only where it was sized. Size it again when the binding corner moves.
  - §15: items 54 to 56 check the surrogate, the fixture-limit cascade and the corrections. The tier item is now 57.
- `references/agent-ops.md`: §5.1 sends a decision run to the earliest estimated finish. A queued run moves early, and a
  started run moves only when the new lane finishes first. §8 item 5: the coordinator counts the writers before each
  start and pauses one at its next commit.
- `references/pcb-layout-dfm.md` §1.1: a packer that places by area or wire length leaves no routing channels. Stop the
  variants on a predictor test, then place the dense bands by hand-guided CSV rows.
- `references/dfm-printed-enclosure.md` §7.2: a sliver snap merges near-coincident clusters only, to the first-sorted vertex.
  A collinear T-junction sliver stays in the canonical file.
- `references/pitfalls.md`: dated lines in si, layout, agents and mechanical / case.

### Not done
- The router plateau line of the same day is in 0.12.5 already.
- No script changes. The near-coincident snap threshold is a project canonicaliser setting, so the skill gives the rule only.
- The current-state summary needs no new line: no script, template folder or reference was added.

## 0.12.5 - 2026-11-11 - Fix-checks after every panel, matched ports before a solver compare, complex extrapolation, stock trends

Source: the project log of 2026-11-10 and 2026-11-11, after the 0.12.4 cut. The entry adds rules to eight references and 18 lines to
`references/pitfalls.md`. Nothing is removed. Two blind reviews of the draft and their fixes are folded in.

### Added
- `references/agent-ops.md`:
  - §3: a lettered section per parallel writer of one record.
  - §4: a persona panel gets the fix-check round too. After a change to a judging rule, trace one case through every table the
    rule feeds. Apply a recommended value in the worktree and run every gate before the commit. Set a reviewer model's output
    limit to cover its reasoning and its answer.
  - §5.3: read a worktree lock's reason and check its process before you unlock. Batch scripts take stdin from `/dev/null`.
  - §8: item 3 keys a slice on the slicer version too. Item 5 keeps one slot for light checks when the pool is 3 or more.
- `references/high-speed-si.md`:
  - §6.3: compare the port form in the same-copper check. Match or de-embed the ports before two solvers compare return loss.
  - §7.1: a flat p/n through-magnitude difference that shrinks with the cell is at least partly a mesh artefact.
  - §10.1: one-at-a-time corners do not bound a stacked corner. Extrapolate mode conversion on the complex S-parameter across one
    corner parameter; a run stays the value of record.
- `references/release-and-cut.md` §3.1: run the anchored record checks after a status sweep edit, before its commit.
- `references/pcb-layout-dfm.md`: §1.2 judge a stack-up only after the router plateaus. §2 count the via sites against the copper
  weight before placement.
- `references/part-verification.md` "Gates that catch the usual mistakes": project the stock of every single-source part to the
  order date.
- `references/schematic-phase.md` §7: an MCU's own reset can keep its GPIO pad state; read the reset table and fix it in hardware.
- `references/fea-stage.md` "Thermal": assert the energy balance and the sink rise in every thermal model's selftest.
- `references/print-kit.md` §4: pin the slicer version, and record it in each plate sidecar.
- `references/pitfalls.md`: dated lines in process, agents, tooling, layout, si, sourcing, fea, software and review.

### Changed
- `templates/ci/Makefile` `record-round` reads stdin from `/dev/null`.
- `scripts/traceability.py` runs each command row with stdin closed.
- `smoke/run_smoke.sh` checks both.

### Not done
- A CSS note about a sticky side menu stays in the project. It is too thin for a hardware skill.
- The current-state summary needs no new line: no script, template folder or reference was added.

## 0.12.4 - 2026-11-10 - Gate evidence that hides nothing, landed results with provenance, virtual clocks, merges that keep their values

Source: the project log of 2026-11-09 and 2026-11-10, after the 0.12.3 cut. The entry adds rules to ten references and 31 lines to `references/pitfalls.md`.
Nothing is removed.

### Added
- `references/release-and-cut.md`:
  - §3.1: only a run with commands counts at a gate. Never cache a failed check result across runs. Sweep the PENDING rows
    for dead checks at each milestone.
  - §15: a new folder under a listed tree ships. After a merge, read the yaml list and run the export gate.
- `references/agent-ops.md`:
  - §3: a merged branch can bring a second rule for one question. Never resolve a data file with `checkout --ours`. A merge
    can carry a value that no decision row holds.
  - §5.1: fetch each job's own run folder. Check the provenance of every landed result. Prove a lane byte for byte, or within a stated
    tolerance for a tool that is not deterministic. Read free disk on the job folder. Add an extra job as a trial first.
  - §5.3: macOS strips `DYLD_*` at a protected binary. Use the fallback library path for a copied runtime.
- `references/software-track.md`:
  - §2: look at the stack twice before you call a selftest hung. A virtual clock for simulated waits, a budget per step, and
    the three rules that keep real threads safe. Selftest temp files and locks named after the process id.
  - §5: derive a set from the table of record, never from a literal copy.
- `references/high-speed-si.md` §3.3: a null default also reaches new tagged runs; diff each new run against the record.
  §7.1: the medium-to-fine correction depends on the pair as well as the corner.
- `references/writing-style.md` §4: a style fix to a generated file goes into its generator.
- `references/schematic-phase.md` §7: a power-mux comparator pin that sets two thresholds.
- `references/fea-stage.md`: a friction clamp has two answers, the first fastener to slip and the gross slip.
- `references/case-pipeline.md`: split a heat-creep gate by contact. Check the geometry before a contact-area target.
- `references/fdm-print-optimisation.md`: ASA takes the ABS support filament.
- `references/part-verification.md`: filter search results on stock first. Read distributor stock per package variation.
- `references/pitfalls.md`: dated lines in process, agents, tooling, si, sourcing, mechanical, software and documentation.

### Changed
- `scripts/traceability.py --check` refuses `--no-commands` and `--only` (exit 2). A `--no-commands` run prints
  `NOT GATE EVIDENCE` and no longer writes the matrix.
- `smoke/run_smoke.sh` checks both refusals and the unwritten matrix.
- `evals/core_rules.yaml` and `evals/core_rules_manifest.yaml` pin the new §15 sentences of `references/release-and-cut.md`.

### Not done
- Project-only lessons stay in the project: a loader's file-name rule, one pin generator's id set, one tool's parts-check
  file path, and the mapping of one revision's decision rows.

## 0.12.3 - 2026-11-09 - Mesh states across impedance, over-void trims, stacked corners, runs that outlive the session

Source: the project log from the late entries of 2026-11-06 to 2026-11-09, and an overnight SI corner-closure loop. The SI
convergence playbook comes first. About 55 rule lines and 40 pitfall lines are added. Nothing is removed.

### Added
- `references/high-speed-si.md`:
  - §0.1: two rows. A mesh state shared by close widths, and a fix that trades one corner for another.
  - §0.2 step 8: stack the corners that occur together, and read every lever at every stacked corner.
  - §0.3: never interpolate a mesh result across the impedance axis. A lever that trades corners is not a fix.
  - §3.3: a new resonance after a move away from a void edge. The contact tails of every pad row in a coupled model.
  - §4: a length trim cancels an over-void imbalance at one frequency only. A void step is more trim. A side-entry leg trades
    the two registration corners.
  - §6: the memory of an interpolating FEM sweep, asked at submit.
  - §6.3: compare SDD21 first. A conductivity fitted high in the band. An open-solver acceptance rule when the shared solver
    is busy: an agreement margin, fine-mesh runs near the line, a fab-spread calculation and a recheck on the routed copper.
  - §7.1: the fine-mesh correction per corner, the grid state of close widths, and a flat low-frequency conversion floor.
  - §7.2: refine every metal face of a FEM model, and check the body count and the volume. FDTD throughput after the first minute.
  - §9.1: a mirror-symmetric loop hides a direction error. No fills for a missing drive run. A reference only on a freeze command.
  - §10: stacked corners and the trade map. A reversed drive swaps the registration corners.
  - §15: checklist items 49 to 53.
- `SKILL.md` §3 check 2: stack the corners that occur together.
- `references/agent-ops.md`:
  - §5.1: runs that outlive the coordinator, with a resume file. Watchers that re-arm. Portable job kinds only, one host-only
    slot kept free, a lane test, one queue view, a fixed move order, image names, pruning, remote kills, runner copies, SSH
    control paths and arm64 archives.
  - §5.2: run only when nobody waits. A time limit on every solver session. An empty scheduler answer is unknown. The licence
    environment in each job shell, the memory field, and links in a shared home.
  - §5.3: `bash -n`, watchers that survive `pkill -f`, `pgrep -c`, `set --` in a wrapper, `--help` on a script with no parser,
    and an exact last-line match.
- `references/pcb-layout-dfm.md` §4: net classes against the connector land, the pin order of a pair, necks on fine pitch, and
  packages counted by reference designator. §14: one canary per custom rule.
- `references/schematic-phase.md` §7: Schmitt inputs for slow edges, the hold-detector ratio, an open-drain power-good, board
  thermal resistance, borrowed efficiency curves, the controller regulator loss, the steady module current and an independent
  current reference.
- `references/pitfalls.md`: dated lines in process, agents, tooling, layout, si, fab, sourcing, mechanical, software and
  documentation.

### Changed (blind persona review of 0.12.3 and its fix-check round)
- SI tiers: `references/high-speed-si.md` §0.0 gives each lane a tier by rate, length and margin. A short lane that follows its
  layout guide closes on the calculator row and the vendor checklist. Only tier 3 takes the full two-solver chain. The hand-off
  lists the tiers, and §15 item 54 judges each lane at its tier.
- Requirement census: `scripts/traceability.py` fails when a SPEC R-ID has no entry with a check, or has no T-nn row and no
  NOT-INCLUDED entry that cites a real decision row. It waits while the SPEC still has slots. The test plan template names
  the R-ID. The smoke runs the census.
- Blind hand-off: `templates/REVIEW_HANDOFF.md` has a reviewer part and a verifier annex. `scripts/handoff_header.py
  --reviewer-copy` writes the reviewer part to its own file, and its selftest proves no annex text is left. The review workflows
  make that copy first and point every reviewer at it only. The verifier reads the full hand-off and the errata.
- Python 3.11: two f-strings with nested double quotes no longer stop `project.py` and `release_report.py` from parsing.
- Bound approvals: `scripts/gate_check.py` and `project.py gates-required` share `gate_status()`. A cell names its artefact as
  `commit <sha>` or `md5 <md5-8>` (`--md5 <gate>` prints it). G1 covers every sheet, and M1, M2 and the case order the STL set.
  A delegation binds to the commit that wrote it. A change gives STALE APPROVAL, and a cell with no token gives UNBOUND.
- Delegations: a `> delegated:` line counts when the owner committed it. The quoted owner words name no gate.
- Review rounds: one table in `SKILL.md` §5 defines the gate, milestone and fix-check rounds. Each seat runs on two model
  families. A fix-check stops at 0 new BLOCKER or MAJOR, or after two rounds. `project.yaml` `reviews:` caps the roster (8)
  and the runs per gate (32). `workflows/blind-deep-review.js` and `delta-audit.js` run that shape and throw over the caps.
- Waits: the workflows, `agent-ops.md` and a pitfall line wait on the completion notification or the `^EXIT` line.
- Wording: a solid reference plane in kickoff B1, the BER bound for a zero-error run, the verifier reads the errata, and one
  review round before a public push.

## 0.12.2 - 2026-11-06 - Worker briefs, sceptic passes, power traps and verdict paths

Source: the project log after the 0.12.1 cut, to the end of 2026-11-06. The general lessons of that day's decisions are folded too.

### Added
- `templates/AGENT_BRIEFS.md` (new): an eight-part brief, 18 broad worker personas with guards and done means, and four
  development loops.
- `references/agent-ops.md`:
  - §1.1 (new): worker briefs. Every persona is at the top of its field. Guards fence changes, and FLAGS carry what the agent notices.
  - §4: a browser upload of about 300 KB per chat. Read the whole reply thread before you log a failure.
  - §4.1: a sceptic pass before the owner sees a claim. A finding from several model families counts as confirmed. Misses
    cluster between disciplines, so the review loops without personas run beside the panel.
  - §5.2: smoke-run each licensed tool end to end. Check on a job rather than wait for it.
- `references/schematic-phase.md` §7: a single-ended sense across a return path and an RC delay with no reset on supply loss.
  Also an eFuse reverse block against a forced-PWM converter, and the life of wear parts in units tested.
- `references/high-speed-si.md` §9.1: map the signal direction from the pin table before you judge mode conversion. A
  five-step fix when a judged direction proves wrong.
- `references/software-track.md` §5: every init reason reaches a table row. An exact test decides at every floor count. A
  low-floor branch judges the unit's count alone. §8: an optional control read-back.
- `references/pitfalls.md`: dated lines in process, agents, si and software.
- `SKILL.md` §5: a pointer to the worker briefs.

### Changed
- `templates/REVIEWER_PERSONAS.md`: every persona is at the top of its field. A slice is about 300 KB or less. Ten personas
  added (P18 to P27), from interface contracts to software QA. Eight review loops without personas, with their schedule.
- `references/high-speed-si.md` §3.3: the void-to-neighbour gate runs at the registration corners, not at nominal.

## 0.12.1 - 2026-11-06 - Coupled models, an independent solver, the order gate test, shared licences

Source: the project log after the 0.12.0 cut, to 2026-11-06. The general lessons of that period's decisions are folded too.
The SI playbook and the review and gate rules come first. About 60 rule lines and 20 pitfall lines are added.

### Added
- `references/high-speed-si.md`:
  - §0.1: two rows. A neighbour left out of the model, and a thin margin trusted on one open solver.
  - §0.2 step 7: a coupled model per loop with a routed neighbour. Step 11: an independent solver and the licence check.
  - §0.3: one-knob controls (boundary, wall, mesh) separate an artefact from physics.
  - §3.2: normalise a model file before you hash it.
  - §3.3 (new): neighbours, voids and pours. A void-to-neighbour clearance check on every row. Probe keys default to off. Fall
    through on a null. Name each derived threshold in yaml.
  - §6.3 (new): independent-solver correlation, the same-copper proof, a solver of record, and the licence feature as step 0.
  - §11: a margin within about 2 dB from one solver class needs §6.3. Judge on the worse method corner.
  - §14: a cut tail in a vendor file, the vendor port map, and the limit of a shunt-capacitance de-embed.
  - §15: checklist items 45 to 48.
- `SKILL.md` §1: the board-order gate test. Could it change the board, and is the margin thin? Also the G2 bring-up readiness review.
- `references/agent-ops.md`:
  - §4: split a web review by discipline and redact it. Reviewers verify values by a live search. Triage as a realistic sceptic.
  - §4.1 (new): persona panels. Each persona has a mindset, a method and a slice, and runs on two model families, blind. Values
    are checked at the source. The coordinator verifies each BLOCKER and MAJOR. A disagreement is settled against the datasheet.
  - §5.1: a stale queued batch, held slots, a job that never started, and the fetch checkout.
  - §5.2 (new): shared licences and borrowed compute. Headroom before a seat, lowest priority, a private folder, a cleanup table.
  - §5.3 (new): shells, scripts and worktrees. Two writers on one file. An exact-replace helper asserts a non-empty anchor.
- `references/pcb-layout-dfm.md` §4: space rules judged with nets, and pad trials against neighbours. The current of a via on its
  inner plating, and stale study boards. In §5, a via in an SMD pad and the dangling-via gate.
- `references/schematic-phase.md` §7: error budgets, a monitor before a protection part, and threshold corners. The hold one-shot
  arm latch, chained supervisors, fan start current, and a checksum span.
- `references/vendor-review.md` §7: process combinations through a DFM upload, tolerance text in the reading of record, few rounds.
- `references/pitfalls.md`: dated lines in process, si, mechanical and documentation.
- `templates/REVIEWER_PERSONAS.md` (new): a roster of 17 reviewer personas, the common closing text and the model families.
- `SKILL.md` §5: a pointer to the persona panels.

## 0.12.0 - 2026-11-05 - SI playbook additions and five checks on every owner option

Source: a field-solver study of a multi-Gb/s board-level channel, two solver classes, the official COM code, and one review round.
The owner asked for the SI playbook first. Case, slicer, bench and firmware lines of the same period are not folded here; a later harvest takes them.

### Added
- `references/high-speed-si.md` takes the playbook additions. It stays the one home of the SI rules:
  - §3.2: read the generated board back into the model, every via included. Prove it with a negative control. A per-channel model
    draws the board union of vias.
  - §6: YAML 1.1 numbers and the float check of every override.
  - §7.1: converge on the judged quantity. The medium-mesh bias has no fixed sign. §7.4: the same copper growth in both solvers.
  - §9.3: calibrate on public channels and on the channels you judge. Leave the reference sheet unedited. Strip cell edge spaces in
    a loader. Let the eye search report a closed eye. Freeze the reference run with a noise band. Every case in every table, with
    absolute values.
  - §11.1: delegated SI decisions with complete tables, provisional until the fine mesh confirms.
  - §15 checklist items 42 to 44. §16: a yaml key per row of a copied per-channel table.
- `SKILL.md` §3, five checks on every option given to the owner:
  1. No hardware gate below the part's real capability. A protection trips below the damage rating, with its tolerance and response
     time inside it. Policy limits live in firmware with a lab override. A removed physical stop is listed.
  2. Both bounds of every min / max window.
  3. Yields that multiply, when the gates are independent.
  4. The value proven on the previous revision.
  5. A label on every number.
- `references/agent-ops.md` §4: measure each reviewer claim on the model before you act on it.
- `references/pitfalls.md`: process, agents, tooling, SI and FEA lines.

### Changed
- `references/high-speed-si.md` §0.2, §6 and §7.1: keep every conductor clear of the absorbing boundary. A solid wall is a labelled
  simplification, checked once against the real fence. The symmetric-pair proof uses a mirrored mesh and reads well below the
  judged limit.
- `references/high-speed-si.md` §0.1 and §9.3: an uncalibrated evaluator reads 1 to 3 dB high.
- `references/high-speed-si.md` §0.2 and §14: prefer passivity enforcement to the deletion of Touchstone points. Keep the grid
  uniform, record each changed point and tell the vendor.
- `references/writing-style.md` §3: one label bullet: simulated, calculated or measured, with the bench quantity beside a software metric.
- `references/pitfalls.md`: the solid-wall and evaluator-bias lines carry the review fixes. Lines that both branches held stay once.

## 0.11.28 - 2026-11-03 - Copy sweeps, power start-up checks, fan sizing, loop maps, milestone rounds

Source: the last study and review work of 2026-11-03 on a two-ended test product. The input is the project's log for that day.

### Added
- `references/schematic-phase.md` §6: an RC-gated window comparator counts its lag against the gate FET spread. A divider is checked
  at the TVS clamp voltage. The sink request current and the PD under-voltage alert get their own rules.
- `references/schematic-phase.md` §6: size a fan by pressure through the real flow path. Model the side path beside the sink.
  Check the fan in its duct and its PWM window.
- `references/schematic-phase.md` §7: a decision gets a copy sweep. A live lift of a mezzanine connector needs sequenced pins.
- `references/case-pipeline.md` §Chain: generate the case envelope from the board yaml.
- `references/high-speed-si.md` §4: map the common mode along a loop, and probe each knob on its own. §9.3: a fixed transmitter
  setting cannot beat COM. The §15 checklist gains items 39 to 41.
- `references/agent-ops.md` §3: the copy sweep. §4: list a CLI's models, split a web upload, milestone rounds with one
  disposition per discipline. §5.1: no `--delete` push of records, and lent hosts that reboot.
- `references/software-track.md` §18: hold stops inside a high-power loop.
- `SKILL.md` §5: milestone rounds.
- `references/pitfalls.md`: dated lines in records, power, safety, agents, si, mechanical and software.

### Changed
- `evals/core_rules.yaml` and its manifest: the guard lists of `schematic-phase.md` §6 and `software-track.md` §18 carry the new
  sentences.

## 0.11.27 - 2026-11-03 - Direction groups, short-loop TDR, coupon fixtures, queue hygiene

Source: the later study work of 2026-11-03 on a two-ended test product. The input is the project's log for that day.

### Added
- `references/high-speed-si.md` §0.1 and §4: one-sided contact tails break the mirror. Solve one loop per direction group.
  Set each skew target from its own solve. §0.2 step 7 says to read the tails first.
- `references/high-speed-si.md` §9.5: a TDR window on a short loop stays inside the launch reflection. Read the line impedance
  from the 2D cross-section.
- `references/high-speed-si.md` §7.1: bound a dispersive dielectric by analysis over the launch, with the sign of the RL error.
- `references/high-speed-si.md` §10: save every Monte Carlo sample set with its run.
- `references/high-speed-si.md` §12: one coupon per panel with clamp-on edge launches. The delta-L pair runs in both weave
  directions. Each replica follows its board loop. Key coupon data by the board's unique ID.
- `references/high-speed-si.md` §16: label every figure and number simulated, calculated or measured. The §15 checklist gains
  items 33 to 38.
- `references/software-track.md` §13: an emulated I2C target never stretches the clock behind a bridge. A debug header row
  holds the signals and a ground.
- `references/agent-ops.md` §5.1: purge queued jobs, never rewrite a live queue file, one output folder per job, offline
  firmware builds. §3: check the worktree base, read files from another branch. §4: map review severity scales.
- `references/writing-style.md` §3 and §4: label figures for a reader, read times from the time column, check chat replies.
- `SKILL.md` §0 step 6: label each figure for a reader.
- `references/pitfalls.md`: dated lines in si, agents, software, documentation and records.

## 0.11.26 - 2026-11-03 - SI to layout, despiked vendor files, test planning for module testers, lent hosts

Source: the next-revision study days of a two-ended test product, 2026-11-02 and 2026-11-03. The input is the project's log for those
days, and a survey of public high-speed design practice. This version also carries the Unreleased entry of 2026-11-02 below.

### Added
- `references/high-speed-si.md`: a new §3.2, from the solved geometry to the layout. The solved geometry gets a fab check that fails.
  The layout draws the solved region from the solver's yaml. The routed launch is solved again before sign-off. A compensation jog
  keeps its solved corners.
- `references/high-speed-si.md` §0 and §4: a port construct can flip the sign of a skew. Compare the measured p/n delay with the
  SCD21 delay. Solve every lane group, or prove sameness with numbers. A new stop rule keeps screening settings out of conversion
  and crosstalk work.
- `references/high-speed-si.md` §2 gains an anisotropy corner and the glass weave as a skew term.
- `references/high-speed-si.md` §3 gains a void edge near the trace and a rule of thumb for a discontinuity.
  It also gains the plane cavity with its stitch pitch.
- `references/high-speed-si.md` §6 gains MPI slots under a container cpuset. §6.2 gains the memory slots of a host.
- `references/high-speed-si.md` §6.2 adds bit-identical results on the same CPU. §7.1 gives the cost of a looser end criterion.
- `references/high-speed-si.md` §14 adds despiked vendor files.
  The §15 checklist gains items 28 to 32.
- `references/agent-ops.md` §5.1: a pinned image on a host with no Docker, and the purge at loan end.
  Inner commands of a `bash -s` script take `</dev/null`. In §3, run the main checkout's lint on worktree files.
- `references/software-track.md` §13: read the PRBS capability matrix before the loop topology. A loopback plug with an emulation
  EEPROM tests a host port. Keep a module-side debug header.
- `references/part-verification.md`: a datasheet table that contradicts its own figure.
- `SKILL.md` §0 step 6: three ledgers from day 1 (study cost, prediction against measurement, dead ends).
- `references/pitfalls.md`: dated lines in si, agents, sourcing, software and records.

## Unreleased - 2026-11-02 - The SI convergence playbook and the next-revision learnings (no version bump)

Source: the next-revision study days of a two-ended test product. One SI loop took eight iterations to converge. The days also held a
power study, an architecture study, a front-panel study, the live parts reads and the review rounds. The input is the project's log from
2026-10-29 on, with the SI study, its run records, its decision rows and the review dispositions.

### Added
- `references/high-speed-si.md` §0, the SI convergence playbook. Its first table lists what cost the iterations: the symptom, the cost and
  the check that catches it first. Twelve day-1 steps follow in order, then the stop rules. Sections 1 and 4 point at it. Section 4 adds
  the measured p/n delay and the real contact. The §15 checklist gains items 22 to 26.
- `references/part-verification.md`: every part fact read live, BLOCKED otherwise. The maker field, the drawing over a distributor
  attribute, the file check, the stock day, the rating that applies, curves of an example design, the media list, the exact size.
- `references/agent-ops.md` §1: an id number range per agent and a scratch folder per agent. In §3, append-only logs take `merge=union`,
  then a duplicate and collision check. In §4, reviewers are sceptical and recompute, the author recomputes a reviewer's number,
  and the cheap checks run before each fix-check round.
- `references/schematic-phase.md` §2: a symbol the CLI cannot load, pin types against the datasheet, two output pads on one net. A new §7:
  first-time and reproducible success, the connector contact limit first, the reason a board exists, the user-interface height stack, a
  removed switch, a part change.
- `references/pcb-layout-dfm.md` §2.1: fab tolerances against vendor limits. The extremes, the unstated tolerances, inner copper and the
  prepreg, an alignment budget from the contacts, tooling holes in one drill program, angular levers, pin maps by position, the bottom-face
  mirror.
- `references/fab-dfm.md` §5: tolerances named in writing when the public pages disagree. `references/vendor-review.md` §7: quote
  questions before the gate that rests on them.
- `references/pitfalls.md`: dated lines in si, process, agents and sourcing. `SKILL.md`: the Where-to-look row names the playbook.
- `references/high-speed-si.md` §6.2: choose a simulation host by the solver bottleneck, measure a short run per solver class, and
  prove a new host against results of record. It names the usual causes of a cross-host difference. Images are pinned by digest and
  by package snapshot. A §0.3 stop rule and checklist item 27 point at it.
- `references/agent-ops.md` §5.1: a shared remote simulation host. Containers with no port, no network and the caller's uid, jobs
  that outlive the link, retries on link errors only, and a login test with SSH multiplexing off. In §3, a duplicate row id check after
  a union merge. `references/pitfalls.md`: dated lines for each.

## 0.11.25 - 2026-10-24 (candidate; the tag date follows the review rounds of 2026-10-25) - Measurements that check their own counters, the studies before a next revision, the public export, side pockets and feet

Source: the bench, case and study days of a two-ended test product after the 0.11.24 cut. The days held a long two-end
pattern campaign, a first meter session and a printed-case DFM round. They also held a public release and four studies for the next
revision. The input is 105 entries of the project's log: 96 dated in the window and nine older lines folded from agent memory.
Classes of those 105: GENERAL 92 folded, 7 already carried by 0.11.24, 3 near duplicates, 2 project-only, 1 meta line. Ten more items
came from the coordinator and sit outside that count. They are six tool review findings, the studies, one blocker filed for a file
already in the tree, and two owner rules. The project keeps its copy of the map; the skill repo carries no retro report.

### Added
- `references/software-track.md` §23, a measurement checks its own counters, the norm and never a mode. Raw reads per window, the
  counter unit and FEC point, the lane rate, the linear bit law, one reset epoch. The window bound against a wrap, computed
  against reported BER, the deaf-checker check, lock loss, the settling rule, run totals, the confidence bound. Each unit as sender and
  receiver. The rule-out list. Unit numbers. The record name before high power. One handler at the command dispatch.
- `references/software-track.md` §18: the first meter session. The low-impedance mode, the ground point, an "off" rail fed through the
  pull-ups, the laptop port's current from the CC pin. The fan check, the health poll, the two gates, the heat of pattern traffic.
- `references/software-track.md` §19: a flag that latches again, a success status is not "applied", a low-power pin is not a guard, leaving low
  power does not start the data path.
- `references/software-track.md` §20: the bit counter points at §23, the settling rule, each lane against its enable map, the host
  loop as a far-end loopback and not a media-link result.
- `references/software-track.md` §22: a browser's private-network rule by version, credentials over a radio provisioning link.
- `references/schematic-phase.md` §6, studies before the next revision's spec: the shape, live parts, the bench first. Rules on power, the
  USB power sink, thermal, heat capacity, units, loops on a connector, pads and the stack, the controller.
- `SKILL.md` §5: the next revision gets one blind pass per discipline before each gate. Field findings are named checks. §9: one
  sentence on the measurement norm.
- `references/release-and-cut.md` §15, a public export. The leak gate and its id formats, the public address, data keys. Docstrings and
  comments ship. Pages from the yaml and the renders, the printed word, the user drawing, screenshots, Pages before the first push.
- `references/dfm-printed-enclosure.md` §8.7, side pockets, bosses, screw wells and feet. The magnet wall budget, the full wall behind a
  pocket floor, the roof over the whole depth, the inward option first. The boss run to the bed, the hulled pad, the saddle at a step.
  The light baffle as a wall, the counterbore bridge, a foot beside its screw. A local exception after the shared rule, the shear key.
- `references/case-pipeline.md`: a preset nobody rebuilds goes stale. The stability row after every foot move. One yaml block per bought
  part. A cache keyed on what its output reads, and export timestamps.
- `references/fdm-print-optimisation.md` §3: the finish block row; hole sizing in one place; a three-bore coupon.
- `references/part-verification.md`: the fab's keyword search endpoint; search the tree before a BLOCKED row; other paths to a PDF; the
  stocked sibling's own drawing.
- `references/pcb-layout-dfm.md`: connector pads over thin prepreg (§3). Fab capabilities move (§2). A single-reflow part on the side
  reflowed last (§9). Test point names on the silk (§11).
- `references/agent-ops.md` §2: `.venv` ignored before a venv symlink, the merge race before a tag, `gh pr checkout`, stacked pull
  requests.
- `references/agent-ops.md` §3: one home per rule. §4: a reviewer's measurement fix re-tested on real captures.
- `references/agent-ops.md` §5: the browser profile and the screenshot roots.
- `smoke/README.md`: a mesh-dependent check carries `needs-mesh:` and runs in both venv kinds.
- `references/pitfalls.md`: 34 dated lines.
- `evals/evals.json`: eval 19, a pattern-test verdict that checks its counters. Its checks run the whole rule file against its
  manifest, the attack fixtures, the mutation proof and a shrunk-manifest fixture. Its assertions still need an agent run and a
  human grade.
- `smoke/run_smoke.sh`: `rule_check.py --mutate` and `--attacks` over every group, and one grep for the search-before-BLOCKED rule.
- `scripts/rule_check.py`, `evals/core_rules.yaml`, `evals/core_rules_manifest.yaml` and `evals/rule_attacks.yaml`: software-track
  §18, §20 and §23, schematic-phase §6, release-and-cut §15 and dfm §8.7 are guarded sentence by sentence, headings included.
  Also guarded: the SKILL links and §9 sentence, banned phrases and patterns in the pitfalls and eval 19. The proof covers only
  the guarded text; the rest of the skill has no such guard.

### Changed
- `references/software-track.md` §20: the bit-counter bullet no longer says "judge the ratio and ask the vendor"; it points at the law
  check of §23. The settle bullet no longer says "let the link settle"; it says measure the settling time and keep the first windows.

### Not done
- The measurement rules live in a project's tool; the skill carries them as rules, an eval and the rule check.
- Past versions of `scripts/generic_lint_terms.yaml` in the git history still hold project names. A history rewrite is the owner's call.

### Review round
Four blind reviews (two Claude, one GPT, one Grok) merged in `docs/reviews/REVIEW_0.11.25.md`. Each row carries its disposition.
Three confirmation reviews (round 2), three more (round 3) and a final fix pass (round 4) found open gaps. Their sections in the same file list them and their
dispositions. Round 3 changed:
- §23: each window's own baseline and time; BER_max 1 when undocumented (about 20 ms for 32 bits at 106.25 Gb/s); a challenge
  passes only when the error counter rises while lock holds; the run passes only when every required lane and direction passes;
  the settling is a predeclared prefix from observable state; clustered errors make the lane INCONCLUSIVE; wrap, reset,
  read-clear and re-enable told apart; a pre-FEC limit beside a post-FEC one. §18 and §20 are sentence-guarded too.
- Default USB Power by version and configuration, Type-C Current as a separate grant, the RDO against its PDO or APDO and the
  cable. The lane map challenged on every lane, AC coupling from both endpoint schematics, a conservative heat capacity, the sink
  for every supported load, the radial and axial magnet stacks, the bar's degrees of freedom.
- `rule_check.py`: a sentence must equal its guard entry, a glued qualifier is its own sentence, a hidden or duplicate section is
  refused, the heading is guarded, an independent manifest catches a shrunk rule file, `--attacks` runs hand-written attacks.
- `generic_lint.py --export`: refuses an empty or patternless private file, a missing or empty folder and a `.git`; sorts files
  by type; reads UTF-16 and PNG text chunks; reports every match; typed allow entries. Round 3 read only the raw strings of a
  PDF or a zip; round 4 decodes them (below). No CI template runs it; it is a manual step before each public push.
Round 4 (the final fix pass) changed:
- §23: a reset verified by stopping the count, waiting the update time and reading a time-consistent fresh baseline; a window
  longer than its cap is invalid, and a read cycle longer than the cap makes the run INCONCLUSIVE; every documented clearing
  event ends an epoch; a lower bound only from a proven saturation or wrap; the challenge anchored to a known physical lane, in
  its own epoch; an unproven lane INCONCLUSIVE; the start-up judged on its own; no pre-FEC waiver; one-sided limits, the Šidák
  level, clustering INCONCLUSIVE without a predeclared test. §19 and §22 are sentence-guarded too.
- The USB tiers, the CC pin, the thermal poll period from margin and latency, a heat capacity that allows for sensor lag,
  coupling stages from the interface specification, signed axial and radial stacks, the PD soft-reset sentence, SKILL §9.
- `generic_lint.py --export`: zip, 3MF, Office, gzip, svgz, bz2 and xz members and PDF Flate streams decoded; an undecodable
  part is a hit; Unicode NFKC and cross-line matches (also in the plain lint); `binary: <path> <sha256>`; an allow value with a
  term inside, or an unused entry, fails; every promised group required; `--terms` refused.
- `rule_check.py`: a heading, comment, fence or HTML tag inside a guarded section is refused; the `## ` headings of
  software-track are pinned; eval 19's answer and assertions are pinned by sha256; the manifest hashes each whole entry.
- **Leak.** `scripts/generic_lint_terms.yaml` keeps only generic shapes: id formats, path shapes, a refdes and fab-code scheme. Every
  project, person, company, order, part, preset and dimension term moved to a private file outside the repo. `generic_lint.py` reads it
  from `--private-terms`, `$HWFS_PRIVATE_TERMS` or `~/.config/hw-from-spec/private_terms.yaml`; without it the generic patterns run.
  The selftest uses synthetic terms. The smoke's own project-name grep is gone; the lint covers it. One old review lost a private path.
- **§23 rewritten as general rules.** The opportunity counter grows at the lane rate × T in its own unit. Each error ratio has
  a matching denominator. Deltas within one verified reset epoch, each counter on its own. Every window capped by the modulus at
  the worst lockable ratio, whatever the window before. A proven saturation, or a proven wrap outside the cap, gives a lower
  bound; inside the cap one wrap is unwrapped and the count is exact. A lower bound over the limit is a FAIL that wins over
  INCONCLUSIVE. A predeclared settling rule with a maximum time. Run totals per lane and direction,
  judged by Poisson bounds. A stated ratio tolerance. Lock loss bears on the verdict. A challenged checker on every lane, else
  "checker unproven". The lane rate at the counting point. The record name checked before high power.
- **Leak gate.** `generic_lint.py --export` is fail-closed: it needs the private terms, reads every file, name and symlink, skips
  nothing and flags unreviewed binaries. An exact-string allow file. A named but missing term file exits 2. The lint prints which
  terms it used.
- **Folklore removed.** The one-bit dark lane, the 5 s window minimum, the cold-start reading, T²/2 as a law, the host rate over the
  media lane count, the single-controller PD buffer and soft-reset claim (Get_Source_Cap first).
- **Corrected.** The USB-C CC bands, the Default current by USB version and state, the RDO under a contract. Get_Source_Cap as
  the query; a soft reset only as the controller's recovery. The lane map: an identical-pattern lock cannot prove it, a
  lane-unique pattern or one injected error can. The thermal claims: C from the initial slope, the whole detect-to-airflow time.
  Back-power: a rated Ioff covers only its own paths. The cell wall and the boss tip at `wall_gate + design_margin`; depth +
  proud = disc + bondline; the bridge layers from the validated process. The API metadata is not authoritative. The leak-gate
  allow rule strips an exact string. The ground point, the rail switch, the data path, the application by descriptor.
- **Navigation.** SKILL.md links release-and-cut §15 and dfm §8.7 by their full paths. The routing rows name the studies, §8.7 and the public export. The
  software-track intro names §3 to §23, §18 has its new title, schematic-phase names the studies in its title. The pitfall lines name
  their home section. The CHANGELOG headings and source lines no longer name the source product type.

## 0.11.24 - 2026-10-21 - The bring-up and test rounds of a two-ended test product: the register map as data, pattern tests between two ends, the command block and a firmware download, the browser page

Source: the first boards of a two-ended test product. Three bench days with the owner at the keyboard and no instruments.
Four module types, a two-end optical pair, a vendor firmware update over the command block, seven browser-page rounds, a printed case
round. 67 learnings of the project's log, read GENERAL 52 and PROJECT 15; the project keeps the project ones. Also folded: the three
rules and five pitfall lines of an earlier open branch (0.11.17), which no later merge had carried.

### Added
- `references/software-track.md` §18, bring-up without instruments. The power order, the pull-up LEDs, the no-load hum. The identity in
  the bridge chip's EEPROM: an all-zero base image, the board-info area in the unread span, the read in the open path, the re-plug. The
  module EEPROM before the part search. Passive parts as EEPROM-only tests. The throttle path once per build. The latched-input
  recovery. The power-source sense for the next revision.
- `references/software-track.md` §19, the register map as data. One table per page, gated on revision and advertisement. The lower-page
  buffer and the checksums. The flags read before the pin sense. Staged versus active application. One data path per lane group. The
  init state that waits for a host signal, and the cross-connect lever. The feature matrix that finds hollow features. "Unknown" as
  not advertised. The rotated application table after a firmware update. Two updates per two-ended cable.
- `references/software-track.md` §20, pattern tests between two ends. The latched lock-loss flag. The arm, gate and disable steps. The
  counter unit. The per-second lock view for a loopback. Settling before the gated measurement. The host-side generator on a
  cross-connect. The gating timers.
- `references/software-track.md` §21, the command block and a firmware download. The command shape and the check code. The reply-header
  bytes. The password as step 0. The two halves of a download, every guard a refusal, the first hardware run a written gate. The
  module-bound download time. The clock ramp gate after the identity read. The feature bitmap families. A 400 kHz functional pass
  against a scope measurement.
- `references/software-track.md` §22, the browser page. The say queue over server-sent events. The instance id. Screens from the
  user's questions, task-named tabs, one label module. The pre-check instead of a switch checklist. The boundary normalisation. The
  step card with a timer. Events kept by step, results per tab. The pin badge. The writing standard with a lint over the page text.
  The check on real units. A second front end's cost. The derived criteria's two guesses. The proposed file's verdict. The kind rule.
  The end-name literals.
- `references/agent-ops.md` §3. Union merges with one latest mark. Selftest parts named in the brief, the main guard at the end. The
  bare pipe and the missing closing pipe. A one-file move as a reorg row. A merge that moves a block out of its owner. The worktree
  without a venv.
- `references/print-kit.md` §1. Text checked in the pose of use (PR #20). Every fit part names its fit on its sheet, and the fit parts
  print alone.
- `references/release-and-cut.md` §11. The cut script writes the check counts it measured. Design values from the code, not the
  comments (PR #20).
- `references/dfm-printed-enclosure.md` §8.1. The unit number field stays on every enclosure that holds a serialised board.
- `references/pitfalls.md`. Eleven software lines, four agents and records lines, two case lines, the five lines of PR #20.

### Fixed
- `scripts/generic_lint.py`: in a worktree `.git` is a file that carries the user's path; the lint read it as prose and the smoke failed. Skipped.
- `evals/run_evals.py`: a bare `--python python3` resolved against the temp cwd and the smoke failed its evals step on every tree with
  no venv beside it. The name now resolves on PATH.

## 0.11.23 - 2026-10-15 - The printed-case fit rounds: the parting line, the slot ends, the inlay strokes, the seams, the deep guide, G-code as evidence

Source: a 10-board two-colour printed shipping case (PLA, 0.4 nozzle, 0.20 layers, printed face down with a two-colour inlay on the plate
face), 20 learnings of two print rounds. The classification read GENERAL 20 and PROJECT 0. Every number was measured on exported meshes or
sliced G-code. The reports were folded, then deleted (SKILL §13); the project keeps its copies under its reviews folder. The first round
printed a lid that came off only with a wedge, two fit rings that left the plate mid print, inlay letters that printed scratchy, and boards
that bound between the end blocks. A scratch clone of the skill lost files twice. The second round printed a lid that bound at 3° of tilt,
teeth that caught leaning boards, boards that rattled, a seam bump on every rib's contact corner, and a lid that closed one way only.
The third print jammed on its twenty spring fingers, which passed every nominal-mesh check; the owner broke them off.

### Changed
- `references/dfm-printed-enclosure.md` §8: elephant foot applies only to features that start on layer 1; list them before you blame it;
  measure a slot from the G-code at the root layer and higher.
- `references/dfm-printed-enclosure.md` §8.1 mark rows: an inlay stroke on the plate face is at least three first-layer lines wide, read as
  2 × area / perimeter per piece; the inter-glyph gap is the minimum distance over ALL piece pairs, never x-neighbours only; track the glyphs
  apart so inter-letter gaps stay ≥ 0.9. A lobed mark: scan size × erosion with the real processing function.
- `references/fdm-print-optimisation.md` §3 brim row: a thin tall coupon needs an outer-only brim, proven from the layer-1 brim segments
  (0 inside either ring); the kit text says to cut it off.
- `SKILL.md` §8 step 5: two sentences pointing at §8.6 and the G-code evidence table.
- `references/dfm-printed-enclosure.md` §8 seam rule: a seam on a sliding contact face is a bump; a 90° V-notch 1.0 × 0.5 down each rib end
  face takes the aligned seam (9 of 9 ribs, every layer); the notch stops at the lead-in chamfer; the placer continues a seam string from a
  neighbouring island (3 of 9 teeth at 1.0 from the fingers, 0 of 9 at 2.0), so 2 mm between islands whose seams differ; a coupon sliced with
  the production seam already carries the bumps.
- `references/dfm-printed-enclosure.md` §8.6: a deep guide binds at atan(2 × clearance / engagement) (24 mm pillars at 0.65: 3.1°; the 6 mm
  lip at 0.35: 6.7°); the pillars end flush at the lip; 1.0 × 45° lead-ins on the lip and the lid rim.
- `references/fdm-print-optimisation.md` §3 seam row: the per-rib notch count as the proof. §5: the seam read is the first extrusion after
  the travel; a sliding tip's line count; five reader rules (`; Z_HEIGHT: `, the feature marker after the travel, full-length windows, probe
  away from other features, the preview is not the read).
- `references/case-pipeline.md` §Interference: a lid that closes either way (a palindrome slot pattern, the same magnet pole up at both ends).
- `SKILL.md` §2 clean tree: `git describe` runs inside the release script, so commit the design, release, then a second commit for the release files (an amend changes the hash the manifest names).

### Added
- `references/dfm-printed-enclosure.md` §8.6 parting-line fit: printed PLA walls grow and cavities shrink about 0.1 per side, so 0.35 per
  side (fallback 0.45 in the README). Only one short feature locates a parting line; everything taller is relieved. Four fit-test checks for
  the relief. A 25-minute fit coupon of the parting line before the 3 h parts. A clearance change moves every derived feature.
- `references/dfm-printed-enclosure.md` §8.5: end play ≥ 0.8 per end for a routed board held by a comb and teeth; every slot open at both
  ends (comb and raised floors stop 1.5 short of the stop walls; gap-fill moves near the slot ends 70 → 22); the "does not go in" diagnosis
  with two caliper readings before a value changes.
- `references/fdm-print-optimisation.md` §1: one plate for a two-part two-colour set (changes 10 → 5, time and mass measured, a failed print
  loses both, the first-layer sequence de-duplicated). §2: infill is not where the mass is; give the measured split. §5: G-code is the evidence
  for every print claim, one table of reads (purge, changes, mass, per-layer x range, brim, gap fill, slot width, seam).
- `references/print-dfm.md` §3 (e): rerun print DFM on every body after a clearance change; prefer shortening the approaching feature.
- `references/case-pipeline.md` §Interference: fit-test shifts from the read values; a `NAME = value` reader strips comments and anchors with `\b`.
- `references/agent-ops.md` §2: `git status` on a scratch clone before its scripts run; delete and clone again on deletions.
- `references/print-kit.md` §4: the parting-line coupon in the kit.
- `references/dfm-printed-enclosure.md` §8.5: a tip that must slide past an edge is at most two line widths with a 45° lead (flat 1.2 tips
  at a 2.9° funnel caught boards leaning 1.1); end play needs a spring: cantilever fingers from the lid ceiling, k = E w t³ / (4 L³), about
  0.2 N per finger, the wedge low point at the outer edge, 30° (a 45° wedge is a knife edge under rule K).
- `references/case-pipeline.md` §Interference: a preload feature is tested with the parts shortened by the interference plus 0.2, plus
  positive held-at-both-ends checks; a slab probe caught the wedge that sloped the wrong way.
- `references/dfm-printed-enclosure.md` §8.5 and `references/case-pipeline.md` §Interference: the printed fingers jammed the lid (a board
  end 0.2 inside a finger corner, under the print tolerance of a tall thin island; the fingers reached 14 mm below the teeth) and were
  removed. A printed spring keeps a margin above the print tolerance (≥ 0.5 on FDM) or reaches the part after it is guided; guide before
  hold; passive fixes (foam, less play) before printed springs in a one-motion lid; a tolerance-shifted (± 0.3) fit check when a margin is
  under 0.5. The fit test went 29 → 24 checks; the lid lost 2.5 g and 17 min of print time.
- `references/agent-ops.md`: a second agent writes the user guide from the geometry and the values; it caught the magnet-pole contradiction.
- `references/pitfalls.md`: twelve dated case-print lines, then nine more (seam, seam island, coupon seam, deep guide, tooth tip, spring
  finger, either-way lid, release manifest, G-code reader), then the spring-finger jam.
- `smoke/run_smoke.sh`: four greps on the first-round rules, eight on the second, one on the spring-finger jam.
- No script changed.

## 0.11.22 - 2026-10-11 - The software track before the boards: the runbook, the re-judge, the live screen, the checklist revision

Source: the same project's software rounds after the package round, 6 learnings of one day. The classification read GENERAL 6 and PROJECT 0.
One of the six is a near duplicate of a folded rule, carried as one line. The report was folded, then deleted (SKILL §13); the project
keeps its copy under its reviews folder. The day held a hardware runbook written before the boards and a calibration tool that re-judges
old records. A technician screen on a live terminal page followed. One blind review of the two tools and a spec revision closed the day.
The re-judge lost the runner passthrough and called an INCONCLUSIVE cable "caught". A candidate came out looser than the record. The
live page took no typed input.

### Changed
- `references/software-track.md` §1: item 9 points at the checklist revision. Item 10 points at the runbook and the cloned-record
  calibration. In §2, under the patched sleep two samples share one timestamp, so assert the temperature. Section 10 points at the checklist form.
- `references/software-track.md` §6: the fake's default is the field default. Carried from the package round; no new text.

### Added
- `references/software-track.md` §14 to §17, each rule with its reason and one example:
  - §14 the hardware runbook: written from the code of record before the boards arrive. Four cells per row (command, expected
    lines, record file, pass rule by id). The primitives' printed strings verbatim in the expected column. The reviewer's
    "first things the boards hit" list as the closing checklist. A fix-list template with its columns. Open questions as
    decide-after lines.
  - §15 re-judging records and calibration: rebuild every input the live judge saw, the interrupt passthrough included. Diff the
    live observed dict against the rebuilt one key by key. One real session judged PASS under the file of record before any statistic.
    Fixture clones of that session, one per live status. A candidate never loosens a limit of record (cap at the record, "the lower
    wins"). It skips dry runs (marked in the manifest) and refuses the record path as output. Adoption only through a decision row.
  - §16 a live screen: stop the page, print a static copy bounded to the terminal height, read, restart. The page feeds from the
    session events through one hook. A screen hook never raises into the flow. A hook attribute set in `__init__` is absent on an
    `attach` through `__new__`. The real terminal goes on the hardware list.
  - §17 the spec revision as a checklist: the rows' "deltas for the next revision" lines are the items. Never a rewrite. Grep the
    code for every name. Keep the open questions table and the PROPOSED tags; new questions as rows with a recommended answer. Lint
    the added lines alone at the 20-word cap.
- `references/pitfalls.md`: six dated software lines.
- `smoke/run_smoke.sh`: four greps on the new sections.
- No script changed.

## 0.11.21 - 2026-10-11 - The software track grown from the package round

Source: the same project's software rounds, 11 learnings of one day. The classification read GENERAL 11 (3 of them carried in part) and
PROJECT 0. The report was folded, then deleted (SKILL §13); the project keeps its copy under its reviews folder. The day held a package
carved from a working tool, a criteria engine, a technician flow and a lot loop. Two blind reviews, a wheel and a spec revision
followed. The judge
passed 31 hand-made probes and failed on the first real record. A fake that inserted itself after the open hid the normal case. A brief
asked for a register the standard does not have.

### Changed
- `references/software-track.md` is a reference, not a list. Its §1 Order gains the package, the spec revision and the hardware phase. Its §2 names
  where the selftest patches `time.sleep`.
- `references/kickoff-questionnaire.md` G2 carries two sub-answers: who owns each criteria number, and which standard tables the tool decodes.
  No new question id, because batch 10 is at four.

### Added
- `references/software-track.md` §3 to §13, each rule with its reason and one example:
  - §3 carve a package: move code verbatim, the tool's selftest byte-identical as the proof. A module loaded twice has two copies of every
    class: load once or rebind. A `__file__`-relative data path, no stdlib module names, the parity diff.
  - §4 one `say` callback per primitive, never a captured log. The console wrap in a pipe. A quoted `off` in yaml.
  - §5 the judge and the runner: a missing value is INCONCLUSIVE NOT-MEASURED, never 0. Judge the runner's own record through JSON before
    any hand-made probe. One case per judge path. A slope needs two samples.
  - §6 fakes: the fake's default is the field default. Test the pre-inserted and the never-present paths. A dead end ACKs once.
  - §7 a flow on the primitives: read each edge first. A report page before `close()` lists only final hashes.
  - §8 read the standard's table before you name a register. Every decoder cites its table in a notes file.
  - §9 one process, one open. A post-close verdict goes to the lot file, never the closed manifest.
  - §10 revise the spec to the code after the review round. One dated OPEN row carries the veto hash and the deltas.
  - §11 the wheel: a symlink inside the package, no path that climbs out, a throwaway venv. Remove the build leftovers.
  - §12 entry-point isolation: no register-access import, no override flag, proven with `sys.modules` in a fresh interpreter.
  - §13 the hardware list: the reviewer's untested paths, written into the record before the boards arrive.
- `references/agent-ops.md` §5: rerun a flaky gate once before you read it as real; the two-copies trap.
- `references/pitfalls.md`: thirteen dated lines (twelve software, one process / gates).
- `smoke/run_smoke.sh`: the software-track contract (four greps).
- No script changed.

## 0.11.20 - 2026-10-11 - The colour 3MF read in its own format, the fuse rows, the cutter that runs past the face

Source: the same printed-case project, 18 learnings of the day after the cut. The classification read GENERAL 18 (3 of them carried in
part) and PROJECT 0. The report was folded, then deleted (SKILL §13); the project keeps its copy under its reviews folder. The day held a
colour-3MF seam read and a probe round of four knob variants. Two vendor rounds and a quote reload followed. The order file read yellow where its body
STL had read grey. A zero-width double wall under a mark outline had passed every index read. A 0.001 overlap box on a slot cutter had left
a step ring that the map painted.

### Changed
- `references/dfm-printed-enclosure.md` §7 step 4: every order file is read in its own format. A colour 3MF gets its own six captures
  beside its body STL. The viewer pointers gain the capture md5 check and the visible toolbar element.
- `references/dfm-printed-enclosure.md` §7 step 5: a probe file that becomes the file of record is read again under its record name.
- `references/print-kit.md` §5: the kit mirror is a superset of the kit folder, never a sync with delete.

### Added
- `references/dfm-printed-enclosure.md`:
  - §7 step 8: replace a quote line by upload first, delete after; the Select All trap.
  - §7.1 items 6 and 7: the knob-variant bisect in one vendor session, and the loaded file re-read when a new md5 reads badly.
  - §12: the fuse check on every colour 3MF (coincident opposite-normal pairs 0, zero-area triangles 0, area within 0.1 mm² of the
    fused body, watertight on the recorded file, the sliver count as INFO). The area gate is derived: a seam adds `2 × w × L`. So
    0.1 mm² is a 0.3 deep seam 0.17 mm long, read with one kernel for both files. One identical 2D cuts and fills a colour pocket. The
    6-decimal writer weld, one weld in the canonicaliser, and the cache key salted with the canonical version.
  - §13.1: the map paints a 3MF and its body STL apart; a 0.001 step ring paints the floor beside an opening; the legend fill draws white.
- `references/case-pipeline.md` §Process rules: a through-opening cutter runs past the face. The faces under 0.002 mm tall (twice the
  0.001 overlap) are gated at 0 before an export. §Census: an item text carries no preset or derived value; a changed item text moves the traceability greps.
- `references/release-and-cut.md` §3.1: a physical gate opened by delegation carries pending pins with a record template tested per pin.
  §10: an owner row that only a model closes gets an arrival row.
- `references/fea-stage.md` §Thermal / §Drop: the owner rows close by test at arrival. The coupled / free ratio cancels `A` and the
  absolute `h`, not a probe offset. The drop row runs on the spare set. §Pitfalls: a brief's row id is checked against the yaml.
- `references/pitfalls.md`: thirteen dated lines.
- No script changed. The skill has no colour-3MF script, so the fuse check is a rule with its numbers. A project's canonicaliser carries it.
  Open for a later fold: bring the fuse check in as a script with a selftest.
- Blind review B of this entry (6 REQUIRED, 12 RECOMMENDED, 5 NOTE) is folded: the 0.11.19 sentences that contradicted the new rules
  are rewritten, every bare gate number carries its derivation or its source, and the thermal physics names what the ratio cancels.

## 0.11.19 - 2026-10-10 - The vendor map read by its thinnest sample, the derived drop stop, gate pins before the gate opens

Source: one printed-case project's fourth case version, 154 learnings of one day. The classification read GENERAL 147 (7 of them carried
already) and PROJECT 7. The report was folded, then deleted (SKILL §13); the project keeps its copy under its reviews folder. The day held a
double-blind review, nine fix branches and nine chain passes. It held seven vendor DFM rounds with a probe round, a bisect round and a corner
round. Five fix rounds along a painted band missed its cause. One slab pair named it. The gate pins ran for the first time when the gate
opened, and 34 read FAILED. An assumed drop stop asked for twice the drop's energy. A `--only` subset wiped the other FEA cases of the record.

### Changed
- `references/kickoff-questionnaire.md`: thirteen batches. Batch 8 holds E3, E4, E4a and E4b; the bought-parts questions F1 and F2 are batch 9.
  `SKILL.md`, `README.md`, the answers template and eval 8 say thirteen.
- `references/print-dfm.md` §1 keeps the `--bodies N` rule only. The ray reads that over-read moved to `dfm-printed-enclosure.md` §13.3.
- `scripts/vendor_gate.py`: `--help` prints the usage to stdout and exits 0.

### Added
- `references/dfm-printed-enclosure.md` §13.1 Reading the map:
  - The vendor's map paints a whole triangle by its thinnest sample, so a band is read at its end.
  - At this checker's line a 2.0 × 2.0 bar reads grey and a 1.2 land yellow; the length rule of §7.1 still holds near the line.
  - Regions are named by landmarks, never by pixel box; the frame is recorded per round.
  - How to read a pixel-identical count after a fix, a count that does not move, and a fix that adds a face.
  - Mirror pairs do not read alike; every corner is read.
  - The print frame before any section read.
- `references/dfm-printed-enclosure.md` §13.2 Geometry at the gate:
  - A land at the vendor's bound is painted; gate free-face lands at the margin line.
  - The chamfer band, the corner-round run-out, the hanging wall at a rounded end.
  - `w_in` defined as the design wall; `2 × w_in` for a free-standing block, the ring-corner formula, the opposing-face pairing across a seam.
- `references/dfm-printed-enclosure.md` §7.1 The bisect method:
  - Plane-cut slabs of the mesh of record, uploaded one by one; the suspect feature cut out of one slab. The cut clearance derives from the gate.
  - The slab mirrored, not the body; the feature named by a section at the painted Z; what a slab read cannot tell.
  - A slab or probe from `trimesh` alone (the tensor grid), with the cap and validate traps.
- `references/dfm-printed-enclosure.md`, the rest:
  - §1: the quote form's 2 × 2 × 10 mm minimum box for the plain and the full-colour MJF material.
  - §7 step 0: the licence clause. Step 1: the STL of record is the cached canonical export; a worktree's re-export is proof only; the
    ten-upload tab. Step 2: the re-poll for the heat-map URL. Step 4: the poles at h/4; the viewer mechanics as a pointer list.
  - §2: a wedge and a chamfer read alike at the face; a second ray from the host face in a section tells them apart.
  - §13.3: the ray reads that over-read (a project's own census), with the opposing angle of each measure named.
  - §8.3: support enforcers headless. §8.4: flush and lands exclude each other.
  - §12: two colour bodies that touch leave a host wedge; `--bodies N` from the design.
- `references/print-dfm.md` §1: rule M counts bodies against the design (`--bodies N`).
- `references/fea-stage.md`:
  - The tie gap is a mesh-resolution rule: the lap clearance plus 0.75 × the surface edge, proved by mesh independence.
  - The St. Venant gate runs off the load, support and tie bands, a yaml distance wide; the band peak is INFO.
  - An INFO above the limit, or a 2× move of the gated value, is an owner line. Every threshold is re-checked after a material change.
  - §Drop: the energy balance on the real STL with a rigid-perfectly-plastic contact at yield; a bounding model, not a drop test.
  - §Thermal: state what the model can credit; the pass target in the model's variable; a bench row for the rest.
  - Pitfalls: the mesh cache as the determinism anchor, worktree runs, report-only rebuilds, the drop sliver, the mm–t–s unit system.
    The `--only` subset rule is CARRIED from step 3; the dated line is its second occurrence.
- `references/release-and-cut.md` §3.1:
  - Exercise every gate pin against the evidence before the gate opens: `--only <family>`, every `now k/n` a failure in waiting.
  - An owner row at an open gate reads `PENDING(<row>)` through the entry's `pending:` text, never a waiver.
  - The record round stops at FAILED > 0, and the second report pass does not run.
  - Every generator the cut lists runs before the round; SUPERSEDED entries land in the batch of the first export.
  - The DECISIONS cell count and the unmapped count are checked before the round.
  - §10: never add a row to a generated checklist by hand.
- `references/agent-ops.md`:
  - §2: a chain agent can end between its last gate and its record commit; the gate logs live under `build/_check/<chain>/`.
  - §2: a fresh worktree has no gitignored caches; its re-export is proof only, the STL of record is the cached canonical export;
    `git checkout --` restores the STLs; chains run after every merge.
  - §3: the DECISIONS row cell count; untracked evidence before an adopt-gate FAIL; the style gate right before the round.
  - §4: the closing pass of a merged review by a blind verifier.
  - §6: the browser that outlives its driver; file arguments inside the workspace roots. §8: a queued holder holds no slot; an upload
    session runs outside the pool, a PDF render does not.
- `references/case-pipeline.md`:
  - §Feature views: one section per designed asymmetry. Flat faces render in one shade, and six faces do not show a recess. Measure
    before you promise a picture. Legends read upside down on a top face. A render-only mode. The flags are the worked example's.
  - §Presets: pin a new key in every override; compare the volume of every untouched body.
  - §Process rules: partial chain runs; a census VERSION bump; the preview that aborts past 100 000 elements.
  - §Process rules: a physical gate carried by the record; the dealer API read before the order sheet.
- `references/part-verification.md` §Bought hardware: dealer API reads. A short numeric MPN is not a stable keyword; check the next price
  break; the maker-class hardware gap is a BLOCKER.
- `references/vendor-review.md` §4: quote-page recipes change between rounds; the recipe that worked goes into the round record.
- `references/kickoff-questionnaire.md`: E3 owner input (who calipers the bought hardware before the case order); E4a the drop case's
  stop with the owner's drop inputs (height, pose, floor, drops); E4b what closes the thermal row. Each has an answer row and a
  `kickoff.*` key in the two templates.
- `references/pitfalls.md`: twenty-six dated lines (dfm, process, agents, tooling, mech, fea, documentation, records).
- `scripts/vendor_gate.py --newest '<glob>'`: the newest round folder by version sort (`_r2` < `_r10`), exit 2 on no match. A round folder
  name ends in a digit, so a suffixed sibling (`_r10_corner`) never outranks the round; a later date wins over a higher `_r`. Selftest rows for
  both. The template's commented adopt line shows it.

### Not done
- `traceability.py` has no `--assume-stage` flag. The pin check before a gate opens reads the `now k/n` cells of `--only <family>` instead.

## 0.11.18 - 2026-10-09 - Bare move keys refused, the dated style baseline, exact gate ids in a delegation

Source: one project's one-pass move to the numbered tree (835 moves) and its ten learnings of the same day. The rewriter turned a bare key into
prose edits. The proof read trims on pre-move paths. The answer pages failed on a mapping in a plate sidecar. A lint with 1,569 frozen hits
could not gate. A delegation of `G0` covered a later gate of the same name.

### Added
- `scripts/style_gate.py`: the writing-standard gate for a project with old records. It keeps a dated baseline keyed on file md5
  (`paths.style_baseline`, default `90-log/STYLE_BASELINE.json`). An unchanged file keeps its frozen hits, and every new or edited file lints at 0.
  `--write` freezes, the plain call gates, `style_gate.exclude` skips generated records. Linked from SKILL §0 step 9, `writing-style.md` §4, the
  template's `gates.adopt` (a commented line) and the README.
- `references/pitfalls.md`: eleven dated lines (layout, case, records, gates) from the re-layout.
- `references/dfm-printed-enclosure.md` §7.2: every chain writes the canonical STL, and a print aid's tessellation change is a baseline update
  with a determinism proof. `references/case-pipeline.md` §Process rules: the export cache keys on the SCAD text, so a layout change re-exports
  every STL, and the stop rule keeps the ordered set safe.

### Changed
- `scripts/reorg_paths.py`: a move key without a slash that is not a root file name exits 2 and prints the keys, in the constructor and so in
  `--plan`. `--apply` maps a trim or untrack entry through the moves, and `--proof` accepts either spelling. The docstring and
  `release-and-cut.md` §9 put the trims and untracks in their own commit before the BEFORE dump. The `project-yaml.md` worked example spells
  its two bare keys per subfolder. Selftest covers both.
- `scripts/now_pages.py`: `filament_changes` is a number or a mapping `{designed, counted, ok}`, read as `counted`, else `designed`. Selftest
  covers both forms. `references/print-kit.md` §4 names the mapping.
- `scripts/project.py`: `gates-required` matches a `> delegated:` line by its full gate id, one id per comma field, so `G0` and
  `G0 (case v4 spec)` are two gates. Selftest case.
- `references/project-yaml.md` §Layout and `references/case-pipeline.md`: the SCAD of record stays tracked at the set root, not under `build/`.

## 0.11.17 — 2026-10-09 — The re-layout checker keeps `<rev>:<path>` forms and dashed siblings

Source: one project moved to the numbered tree in one pass (835 moves). The apply rewrote fourteen `git show <tag>:<old path>` literals to paths that
do not exist at that tag, and a key `case/v3` matched inside `case/v3-fdm`. Both needed hand repair.

### Changed
- `scripts/reorg_paths.py`: the old-literal and the dangling-literal regexes skip a path that follows `<word>:` (a git revision prefix names the path at
  that revision) and stop at a `-` after a key (`docs/x` is not `docs/x-old`). The selftest covers both forms through apply and check.

## 0.11.16 — 2026-10-09 — Vector arrows from pins, the open coupon slot, no copied design values in the picture tools

Source: the same printed-case project as 0.11.11, after the owner's reads of the guide and a question about a wider case. The second
half of the 0.11.11 work was never folded: its pull request closed with only the first commit folded.

### Added
- `references/release-and-cut.md` §8: arrows and dots are vector shapes on the page, placed from transparent pins in the scene that one
  more pass reads back by hue; one solid colour, no halo; a hidden pin is an error. No picture tool keeps its own copy of a design value:
  the board count, the magnet positions and the lifted index come from the design file, and a count change in that file alone is the test.
- `references/print-kit.md` §4: a fit slot on a coupon is open at one edge of the block, so the mating part at hand goes in part way.
- `references/pitfalls.md`: three dated one-liners (the closed coupon slot, the 3D arrows and the halo, the copied board count).

## 0.11.15 — 2026-10-09 — The owner's eight decisions from the 0.11.13 review

Source: the owner decided the eight OWNER rows of `docs/reviews/blind_review_0.11.13_verified.md` on 2026-10-09 (A-9, A-11, B-1, B-7, B-13,
B-23, B-24, B-30). Each row now says DECIDED with the chosen option.

### Added
- Agents commit under their own identity: `git -c user.name='<agent>' -c user.email=<agent>@localhost commit …`. The owner's commits keep the
  owner's identity. `scripts/gate_check.py --release` holds only while this rule holds (`templates/CLAUDE.md` rule 13, SKILL §1, agent-ops §2) (A-11).
- A delegation line under the gate table: `> delegated: <gate>, <owner>, <YYYY-MM-DD HH:MM>, "<owner words>"`. The line names its gate, so a
  G1 line does not cover G0. `scripts/project.py gates-required` (and so `adopt_gates.sh`) fails when a next-phase artefact exists and its gate
  has neither a cell nor that line. The pairs: schematic → G0, board → G1, fab package → G2, STL set → G0, `ORDER_<rev>.md` (mech) → M1
  (`templates/90-log/GATES.md`, SKILL §1) (A-9).
- A census MARGIN row: a nominal wall cluster outside the legend boxes under `wall_gate + design_margin − 0.05` FAILs. The 0.05 is the
  census's sampling noise. A wall drawn at the gate therefore FAILs before the vendor upload. Only an `accepted` entry of class `margin` passes
  it; `design_margin` 0 adds no row (`scripts/thin_wall_census.py`, `templates/CENSUS_GATE_ROWS.md`, SKILL §8, dfm-printed-enclosure §2) (B-1).
- `scripts/vendor_gate.py <round dir> --stl <stl>...`: the vendor round's grader. For every STL md5 of record, the filed reply
  (`<md5-8>_analyze.json` or the saved `getFileAnalyzeResult` response) must show `success` true, every `parseStatus` 2, every `thinWall` false,
  `modelBrokenFace` 0, an empty `errorMsg` and a `fileMd5` equal to the STL's md5. The six captures (`az000 az090 az180 az270 poleA poleB`)
  must count 0 yellow / 0 red by `heatmap_count.py`. Exit 1 on any problem. Its line waits commented in the `gates.adopt` template until the
  first vendor round (SKILL §1.2, dfm-printed-enclosure §7, the GATES Case order row) (B-24).
- One per-preset `fits.ef` knob (elephant-foot compensation, default 0.15) in `templates/project.yaml`. The clearance row and the slicer yaml read
  it; dfm-printed-enclosure and fdm-print-optimisation name the knob instead of a literal (B-30).

### Changed
- In-box (legend box) wall and void clusters gate on the 10th percentile of their samples, not the median. A median hides a thin minority, and
  the vendor colours it. The row label reads `WALL p10` (`scripts/thin_wall_census.py`, dfm-printed-enclosure, print-dfm) (B-7).
- The rule "top shell ≥ recess depth + 1.0" holds. Its worked example is now `top_shell_layers 8` = 1.6 under a 0.6 recess (B-13).
- One glyph-gap rule: fill the gaps in the polygon at the printer's MEASURED closing width + 0.1, and at least `gate + 0.05` on the mesh. The
  former 0.7 (a 0.45 gate) and 0.95 (a 0.9 gate) are instances of the rule (dfm-printed-enclosure, pitfalls, `templates/project.yaml`) (B-23).
- The 0.11.14 text "no script reads `design_margin`" and "no skill script reads the vendor API flag or the heat map" no longer holds. SKILL and
  dfm-printed-enclosure §2 now name the census row and `vendor_gate.py`.

### Upgrade
- The census record `VERSION` is 0.10.0. `thin_wall_census.py --gate-dir` refuses a 0.9.0 record, so every project must rerun its census.
  The rerun can bring new FAILs: MARGIN rows on walls drawn at the gate under `design_margin` 0.3, and p10 rows inside legend boxes.

### Interpretations for the owner to check
- The case order file is `<orders_dir>/ORDER_<rev>.md`, the file written at the order (release-and-cut). It pairs with M1.
- A delegation line names its gate. Without that rule, a G0 delegation would also pass G2.
- The 10th percentile applies to in-box voids as well as walls, for symmetry.

## 0.11.14 — 2026-10-08 — Double-blind review of 0.11.13 applied: measuring scripts, gates, one design margin, the sentence lint that counts sentences

Source: a double-blind review of the frozen 0.11.13 tree (`docs/reviews/blind_review_0.11.13_*`): two Claude Opus reviewers (cold user, domain
expert), two GitHub Copilot CLI reviewers (GPT-5.6 Terra cold user, GPT-5.4 domain expert), one Opus verifier with record access. 64 findings:
49 CONFIRMED, 12 PARTLY, 1 ALREADY DECIDED, 2 REFUTED. The 24 REQUIRED rows are applied here; the owner rows stay in `_verified.md`.

### Fixed (scripts)
- `scripts/style_lint.py` counts SENTENCES: wrapped prose lines join into a paragraph before the split, a hit names the first line, the marker on
  any line of a sentence exempts it (A-7 / B-9). `--project` filters build / vendor / .git on the root-relative path and exits 2 on a missing root
  or zero files (A-8). The selftest holds a three-line 92-word sentence that hits and a wrapped 20-word sentence that does not.
- `scripts/print_dfm.py` rule H (holes) fires on every process row: voids up to max(void limit, `hole_min`); selftest Ø1.0 flags, Ø2.0 passes on
  the MJF row (B-6).
- `scripts/heatmap_count.py` reads yellow and red in HSV (stdlib `colorsys`): shaded yellow, amber and shaded red count; on the project's 120
  captures 25 views change, one body view read 0 / 0 while it held 11 shaded-yellow pixels (B-8).
- `scripts/thin_wall_census.py`: legend boxes take the print_dfm 6- or 8-value form with its Z band (a sample outside the band is outside the
  box); a 4- or 5-value box spans every Z and warns; any other length exits 2 (B-4 / B-5). The pure gate re-matches an accepted cluster by class
  and bbox (1.0 mm), not only by reason / date / evidence (D-1).
- `scripts/thin_wall_check.py`: the pinch-path floor is an absolute 0.5 mm (`--path-min`), not 5 % of the perimeter (B-27).
- `evals/run_evals.py` exports `PYTHON`; `scripts/clone_gate.sh` accepts `$PYTHON` then `$PY`, stops early when no interpreter imports yaml, and
  uses `${TMPDIR:-/tmp}` (A-1 / C-2 / A-20). `scripts/gate_check.py` reads `TBD`, `pending`, `n/a` and any `not yet` form as NOT approved (A-6).
  `kickoff --check` accepts only a `D-` row as the owner row and flags an A0 answer that differs from `project.scope` (A-5). `now_pages.py`
  lists every OPEN row in BLOCKED_ON_OWNER (A-18). `scad_lint.py` rejects an unknown flag with exit 2 (A-10). `stability.py` exits 2 without a
  `limit` (B-34).

### Fixed (text and templates)
- One `design_margin` (≥ 0.3) across `templates/CENSUS_GATE_ROWS.md`, kickoff D3, `KICKOFF_ANSWERS.md`, the enclosure reference, pitfalls and the
  smoke yaml; home FDM targets stay at 0.0 (no vendor map) (B-2 / B-33 / D-2). The census gates `wall_gate`; no script reads `design_margin`; the
  case generator applies it and the owner's heat-map read checks it (B-1). SKILL §1.2 names who enforces each bar item: skill scripts,
  `kicad-cli`, the project's slicer wrapper, or the owner at the case-order gate (B-24).
- The wedge `band` is an axis-aligned measure: 1.0 along X reads 28.28 at 45°; a diagonal or ring wedge FAIL is re-measured across the edge (B-3).
  The colour print target's `wall_gate` is colour layers × layer height (default 0.4) (B-11).
- Pre-layout `design/` and `out/` paths that survived the 0.11.0 sweep map to the numbered tree; `smoke/run_smoke.sh` fails on a new one and on a
  design margin under 0.3; a reorg example line carries `<!-- legacy-path: ok -->` (A-12).
- GATES M1 and Case order list the double-blind drawing round (B-29). `templates/project.yaml` carries `kickoff.sourcing.attrition` and
  `kickoff.software.posture` (A-13 / B-26). The rating key is `hdt_c` (HDT at 0.45 MPa, the PA12 value tagged [K]), not `tg_c` (B-14). Empty
  citation fragments in pitfalls are removed (B-32). The datasheet-notes template has no slot (A-4). README runs the kickoff before the copy
  block, in SKILL §0 order (A-2 / A-15).
- The skill's prose rewritten to the sentence rules now that the lint counts sentences: 441 sentences over 40 words split across SKILL.md, README,
  the references and the templates; every number, tag, path, condition and step order kept; a blind meaning review of the diff (Opus + GPT-5.6 Terra,
  `docs/reviews/blind_review_0.11.14_meaning_*.md`) found no unintended rule change; three wording drifts were repaired before the tag (B-10, the
  owner's standing rule 'this applies to the skill').

### Owner decisions (open, proposed text in `docs/reviews/blind_review_0.11.13_verified.md`)
A-9 gate-cell backstop vs the delegation rule; A-11 agent commit identity; B-1 gate the margin itself; B-7 percentile in-box gate; B-13, B-23,
B-30 one number each; B-24 a pure gate on the vendor API JSON and the six captures.

## 0.11.13 — 2026-10-08 — style_lint: a file argument resolves against the working directory

Source: CLAUDE.md rule 12 of one project tells the agent to run `scripts/style_lint.py <files>` from the project. A relative path was joined
to the skill directory and reported MISSING.

### Fixed
- `scripts/style_lint.py`: a file argument is resolved with `os.path.abspath`, so `style_lint.py docs/x.md` lints the file under the current
  directory. Hits are reported relative to the working directory. The selftest covers it.

## 0.11.12 — 2026-10-08 — The writing standard: Google developer style, ASD-STE100 sentences, Zinsser's four principles

Source: the owner's rule for the skill and for everything the skill produces: "Follow the Google Developer Documentation Style Guide. Use
ASD-STE100 derived precision rules. Apply Zinsser's four principles: clarity, simplicity, brevity, and humanity."

### Added
- `references/writing-style.md`: the three sources as checkable rules (sentences, voice and person, clarity / simplicity / brevity / humanity,
  where the rules apply, how to fix a hit).
- `scripts/style_lint.py`: fails on clutter words and Latin abbreviations and on a sentence over 40 words (the target is 20 for an instruction,
  25 for a description; the cap tightens); `--report` prints per-file counts; `--project ROOT` lints a project's READMEs, records, orders,
  release texts and kit texts; `<!-- style: ok -->` marks a quoted line. The smoke runs it on the skill.
- `SKILL.md` §0 step 9 and §12, `references/agent-ops.md` §6, `templates/CLAUDE.md` rule 12: the standard applies to the skill's output.

### Changed
- The skill's own text rewritten to the rules where the lint tripped: every sentence over 40 words split (CORRECTED in 0.11.14: the 0.11.12 lint measured physical lines, so wrapped sentences were never counted; 441 sentences over 40 words remained and are rewritten in 0.11.14), every clutter word and Latin
  abbreviation gone, in `SKILL.md`, the references and the templates (facts, numbers, paths and tags unchanged).

## 0.11.11 — 2026-10-08 — The assembly guide as a document: vector pages, line drawings, recesses, section insets, numbers from the parameters

Source: one printed case whose first guide shipped as one raster per page in a dark marketing look; the owner's first read: "the text is not
selectable", "very low contrast", then "the coupon rendering is not exact" and "the staggered view is not clear" on pictures built from the right
meshes, and "if the design changes, do the doc scripts change too?".

### Added
- `references/release-and-cut.md` §8: pages are vector with real text (SVG / HTML → PDF, merged), a title page with a parts table, one step per
  page with badge / frame / instructions / note / caution / footer; illustrations are shaded line drawings from two passes over the meshes of
  record; a recess is shown by a height split of the mesh (dark inside, light skin, inner column 1 mm inside the walls) and a steep view; an
  arrangement a perspective hides gets a partial load plus an orthographic thin-slab section inset, colour outside the boolean; every number in
  the text from the design parameters, counts as words and dimensions as digits; wording for the reader with the part in hand.
- `references/pitfalls.md` documentation: seven dated one-liners (raster pages, marketing renders, the deboss that read raised, the hidden
  stagger, the boolean that drops colours, hand-typed numbers, axis names).

### Changed
- `SKILL.md` §10: the guide bullet names the page format, the drawing style, the recess and section rules, and the parameter source.

## 0.11.10 — 2026-10-08 — Repository layout, folder READMEs, release by use, order records

Source: one project with a board and a printed case that adopted the skill late and spent six restructuring passes, one per owner question,
on the layout, the release folder, the file names, the order record and the READMEs. The point: do all of it on day 1.

### Added
- `SKILL.md` §0 step 8: the repository conventions as one day-1 step (one home per product, `assets/`, a README in every folder, build output
  ignored, release folder by use, order record, clean tree) with the six owner questions that each cost a pass. §2: the clean-tree rule. §10:
  the release folder and the order record bullets. Where-to-look: one row.
- `references/release-and-cut.md` §12: the release folder holds copies only, written by the cut; its README is the manifest (build date,
  `git describe`, design values, checks with counts, MD5 + size per file, procedure); subfolders by use, files by filament role, a single-colour
  variant of every multi-material part, test prints as single-colour projects; a CLI-written slicer project's MD5 moves every run, so geometry
  identity comes from the mesh checks. §13: the order record (every option as set on the order page, price, cart line, uploaded file + MD5,
  reproduction from the release asset, batch deviations; downloaded asset MD5 = local MD5). §14: restore rewritten files of record after a
  non-release build, rebuild from empty before a release, CI compare gated on the release tag.

### Changed
- `references/project-yaml.md` §Layout: `assets/` in the tree; `gen/` and `tools/` split per product; three new rules (one home per product,
  build output ignored and deletable, a README in every folder with its content and voice). The old "no README is needed" sentence is gone.
- `references/release-and-cut.md` §8 and `SKILL.md` §10: the illustrated guide is an assembly and use guide (parts, magnets with polarity,
  loading, closing orientation with the keying feature, taking a part out, care), a PDF in the release folder beside the drawing.
- `references/print-kit.md` §1: START_HERE points to the guide PDF and the single-colour projects; §3: the kit text gate reads every folder README.
- `references/kickoff-questionnaire.md` H3 and `templates/10-spec/KICKOFF_ANSWERS.md`: the day-1 conventions are the recommended default.
- `templates/CLAUDE.md` layout block: `assets/`, one home per product, build output ignored, a README in every folder.

## 0.11.9 — 2026-10-08 — Fit-test degrees of freedom, double-blind drawing review, CSG order traps, generator outline test

Source: one two-part FDM case for ten standing boards (Bambu Studio 02.08.02, an OpenSCAD 2026 snapshot) whose 14-row fit test and print DFM
passed while a double-blind drawing round found a board free to slide 6.6 mm in its slot and ceiling bosses cut away by the cavity; and one
shipped board whose placed marks sat 1.68 mm outside the outline.

### Added
- `references/case-pipeline.md` §Interference: fit rows per degree of freedom (shift, lift, the 180° turn of a symmetric part) with a positive
  and a negative control each; a rib between parts guides, a face across the slot stops; an open pocket probed by a part-tall body (empty) and a
  thin body under the floor (overlap). §Drawings: the sheet generated from the exported meshes (CAD projection, numbers from the parameter
  block or one echo run, end points on the linework within 0.03, outer sizes = mesh bbox, REV from `git describe`, clean tree), section planes
  through plain regions, one numbering convention. §Process rules: CSG construction order (positives after the cavity cut, the pocket through
  boss and plate; `hull()` lead-in confined to the last 0.4 mm), with mesh acceptance rows.
- `SKILL.md` §5: the double-blind drawing round (reviewer A with only the sheet + intent, verifier B measuring every claim; VERIFIED / REFUTED /
  DRAWING DEFECT / JUDGMENT; about one agent-hour) as the M1 round of a printed part beside `case_dfm`; §1 M1 lists it and the DOF rows; §8 the
  DOF bullet. `workflows/README.md`: the round in the template table.
- `references/dfm-printed-enclosure.md` §8.5: comb slots straight-walled (2 mm lead-in, mouth ~1.2 wider), pads over staggered slots fill the
  pitch, neighbour ribs 0.04 narrower. §8.3: `curr_bed_type` from a CLI export is the machine default — set it.
- `references/pcb-layout-dfm.md` §11: placed art inside the outline by point-in-polygon + distance, a build assertion, and the per-layer Gerber
  copper bbox inside the Edge.Cuts bbox.
- `references/agent-ops.md` §4: four parallel blind reviewers on different models with fixed inputs, no edits, measured vs judgment; act first
  on findings two agents share.
- `references/pitfalls.md`: [case/fit-dof], [case/csg-order], [case/comb], [case/engine-of-record], [case/seam], [tooling/slicer-project],
  [layout/art-outside-edge], [review/drawing], [review/orchestration].

### Changed
- `references/dfm-printed-enclosure.md` §8 seam rule: ONE groove per part, every part's groove on the same assembled corner (two grooves split
  the seams of mating parts). §8 slicer projects: a project from stock presets starts with an empty `different_settings_to_system`; every
  override goes into it.
- `references/case-pipeline.md` §Process rules: a third Manifold sliver construct (straight rib faces meeting an end plane; CGAL one watertight
  body), and mesh repair afterwards is not a fix.
- `references/fdm-print-optimisation.md`: asymmetric flush pair (dark→light ~450, light→dark ~160), the pristine colour first in
  `first_layer_print_sequence`, 5 bottom shells behind a first-layer colour mark.

## 0.11.8 — 2026-10-08 — Regenerating after an order, and the stock the fab consumed

Source: the same assembled order, once its engineer rows went into the rotation table: the export pack, the panel cross-check, the package
check and the one-tree-per-board rule had to agree again, while a live stock refresh showed the connector the fab had consumed.

### Added
- `references/pitfalls.md`: [process/post-order-regeneration] (export + next dated package, the ordered tree to git history, a
  `--allow-stock-shortfall` build with a NOT ORDERABLE banner when live stock refuses), [sourcing/consumed-stock] (refresh stock right after
  every order).

## 0.11.7 — 2026-10-08 — The fab's placement-confirm step, and the rotation table that grows from the fab's own rows

Source: one assembled order whose fab added an order-history "Confirm Parts Placement" step with a silent timer after three engineer mails; its
engineering file listed every change the engineer made against the customer's CPL, and those deltas now live in the project's rotation table.

### Added
- `references/vendor-review.md` §5 round 4: the placement-confirm step (timer, viewer, the engineering file's `oc` / `ec` rows), the order of
  checks (CPL and BOM identity, then the `ec` − `oc` diff, then the picture with a mounting-hole calibration and a pad-1 overlay for every
  polarity-flagged part, pad-1 meaning from the footprint), agent read-only, owner submits.
- `references/pcb-layout-dfm.md` §10: the rotation table grows from the fab's engineer rows with a selftest that regenerates the CPL against them;
  vendor footprints `-BL` / `-BR` carry different offsets; the fab's package origin is not the pad-bbox centre (`shift` rule in the footprint
  frame); passives normalised 180° are ignored; the board file needs no change.
- `references/agent-ops.md`: the DevTools browser is its own signed-out profile — the owner signs in per session, the agent never enters
  credentials; user-centre pages are read through text and data requests.
- `references/pitfalls.md`: [fab/placement-confirm], [fab/rotation-table], [tooling/browser].
- `SKILL.md`: the placement-confirm step in the fab-round bullet.

## 0.11.6 — 2026-10-07 — FDM colour case: the CLI writes the project, seam by geometry, mesh hygiene, fit by boolean; the colour file is one shell

Source: one two-colour FDM case whose hand-written project the slicer GUI refused ("invalid config, load geometry data only") while the CLI sliced
it, whose aligned seam wandered over filleted corners, whose exports failed the manifold rule on flush faces, and whose glyph closing left
corner spikes the void rule caught.

### Added
- `references/dfm-printed-enclosure.md` §8.3: the GUI's config loader throws on any unknown key, the CLI tolerates it — write a plain 3MF and let
  the CLI `--export-3mf` write the project (bare file name into `--outputdir`, machine and process presets in separate files, `inherits` flattened
  by the caller, `--export-settings` not a project-settings source), then patch `filament_colour` and the flush matrix to n × n / 2n (the CLI
  writes 4 × 4 / 8 and its own `--slice` then fails). §8 seam rule: a full-height 0.7 mm V groove down a hidden filleted corner snaps an aligned
  seam. §8 colour bodies: per-glyph closing then erosion, round joins, never close a mark defined by its negative space; §8.1 the inter-glyph gap
  row (≥ 0.84). §8.5: flush faces export zero-area triangles and T-junctions under Manifold — overlap unions by 0.01 into the neighbour, one
  `difference()` for a cavity, accept at 1 body + watertight.
- `references/fdm-print-optimisation.md` §1 prime tower: height from the g-code (`WIPE_TOWER_START`), never from the Prepare view;
  `wipe_tower_no_sparse_layers` clearance validation. §3 seam: the proof row from `; FEATURE: Outer wall` starts per layer.
- `references/case-pipeline.md` §Interference: the fit test by boolean on the exported meshes with a negative control, a touch control and a
  volume read before a FAIL; §Board mesh of record: `kicad-cli pcb export stl --board-only --no-components` as the board body (core thickness
  1.46 → scale Z to nominal and to the fab's upper tolerance).
- `references/pitfalls.md`: GUI vs CLI on project files, the flush-matrix size, macOS debugging aids (encrypted logs, dialogs invisible to
  System Events, `recent_projects` as the record of what was opened, plain mesh parts in a sub-folder), flush-face slivers.

- `references/dfm-printed-enclosure.md` §12 (second source: the full-colour MJF insert order of the previous release at the vendor's file
  review, and the owner's look at the colour deck): the colour file is ONE shell per file with the colours on the triangles (export recipe,
  canonical bytes, the four gate rows: shells / watertight / every colour / volume = the fused body); one legend cap flattens the type hierarchy
  and a cap change re-admits dropped labels that hang over the insert's edge (read the piece's land, read the dropped list); the switch-well
  layout rule (two word columns, one cap per row, band words when nothing fits beside the slot, no rotated column, marker legend in the
  marker's direction) and the scratch-copy prototyping of a layout change.
- `references/vendor-review.md` §4: a print-orientation sheet with every print order line (the vendor asked for the picture the remark
  described); §5 round 3: the fab answers with pictures — crop every round side by side, release on the picture that shows the change, the
  inline images of a reply thread are your own attachments quoted back, re-ask skipped confirmations as non-blocking.
- `references/pitfalls.md`: [3mf/one-shell], [case/legends], [case/legend-layout], [vendor/orientation-picture], [fab/engineer-questions] round 3.
- `SKILL.md` insert bullet points to the one-shell file, the legend rules and the orientation sheet.

### Changed
- `references/dfm-printed-enclosure.md` §8 legend closing: ROUND joins (`quad_segs` 16) replace the mitre closing — a mitre leaves spikes at
  acute corners that read as sub-gate voids.
- `references/dfm-printed-enclosure.md` §12 Files: the previous release's "one `<object>` per colour" recipe is withdrawn — the vendor refuses
  it as multiple shells; one watertight mesh with per-triangle colours replaces it.

## 0.11.5 — 2026-10-05 — Colour inserts, the vendor's map at the gate, and the fab's second round

Source: one case moved its whole UI face to a full-colour MJF insert (owner: "design the entire UI with the full color inserts that I can glue in.
there should be guides for repeatability ... professional and clean"), the vendor's heat map rejected a wall the API had passed, the full-colour
line refused a 1.5 mm plate at the form, and the PCBA fab's "updated DFM" was the first render re-titled.

### Added
- `references/dfm-printed-enclosure.md` §12 **full-colour / multi-material inserts**: the insert is the whole functional face; the host keeps a
  frame ≥ gate, a lip ≥ gate × ≥ gate, a sill; glue gap 0.3 self-centres, the hanging block keys rotation; the **edge budget** (host wall + gap +
  land ≥ 2 × gate + gap) and the way out when the span is short (features run out through the insert's edge); files (fused STL for the analyser
  and the census, colour 3MF with basematerials and fixed zip timestamps for the order, colour-split bodies never censused, the insert routed
  through the inlay path); the full-colour line facts (min bbox 2 × 2 × 10 at the form, colours read, 14-day build, HDT 80 = cosmetic only, tone
  judged on arrival with a designed fallback); a pocket over cuts from the other face; a logotype is never a deboss. §13 **the map at the gate**:
  a wall at the gate reads yellow (`design_margin` ≥ 0.3 in §0 and the yaml knobs; §7 step 4 is the one home of the six-view read, counted by `scripts/heatmap_count.py`), the opposing-sample metric reads convex steps
  (slice the mesh before changing geometry; remove the step, never thin), the odd-one-out pass on repeated features.
- `scripts/heatmap_count.py`: yellow / red pixel count of a vendor heat-map capture outside the legend box (`--legend-x/-y` fractions),
  exit 1 on any; `--selftest`.
- `references/vendor-review.md` §5 **round 2**: the "updated DFM" diffed pixel-wise against the first, the ambiguous picture (labels turned,
  marks unchanged) answered with a request to state the cathode position and the fab's picture marked red / green, skipped confirmations
  re-asked, no release on an ambiguous picture; §4: signing in empties the quote (reload all lines in one upload), the order-detail page as the
  record of line ids by text capture.
- `templates/20-design/arrival_checklist.yaml` FA-3b: colour / cosmetic inserts dry-fitted before glue, legends crisp, tone judged beside the body.
- `references/pitfalls.md`: jlc / fab (at-the-gate yellow, full-colour min bbox, round-2 re-title, sign-in empties the quote) and mechanical /
  case (insert edge budget, inlay ≠ piece, pocket over the other face's cuts, odd-one-out, two OpenSCAD traps: `[0:-1]` on an empty list, a
  `//` comment swallowing a one-line module's brace). `SKILL.md`: one bullet for the insert + the gate rule, one sentence for round 2.

## 0.11.4 — 2026-10-05 — PCBA fab after the order: engineer questions, the production-file package, and pre-answering both before the order

Owner: "do it. but also make it so that we proactively do things upfront as well whenever possible". Source: one board order whose assembly
engineer asked for a connector placement picture and the polarity of sixteen parts (two of one footprint family were drawn 180° off in the
fab's picture), then sent the CAM production package for approval.

### Added
- `references/vendor-review.md` §5 **engineer questions**: the snapshot convention (`+` anode, `−` cathode, dot pin 1, flag, bottom mirrored),
  read against the board's pad-1 positions and nets, never the CPL rotation; answer per part class; a body-on-their-snapshot picture for a
  custom-footprint connector; the reply format and the follow-up rows. §6 **production-file package**: what the package is (CAM Gerbers, ODB++
  job, the upload, the order-parameter file), the per-layer XOR method with difference components mapped to the drill table, the compensation
  read from the aperture headers, the list of expected CAM differences (compensation ring, inner non-functional pad removal, rail-slot mask
  relief, via-plug layer, code placeholders, drill oversizes), the order-parameter comparison, the APPROVED-with-two-confirmations reply.
  §7 **upfront**: the same questions answered in the package before the fab asks.
- `references/fab-dfm.md` §9: the `ASSEMBLY_NOTES` contract (project-side generator; renders with the cathode end / pin-1 corner per part
  class, custom-footprint connector bodies with pin 1 and mating direction, empty / unplated holes with finished sizes and tolerances, keyed on
  the board md5 + models). `templates/production_cut.yaml`: deliverable `assembly_notes` (MFG-004, `{{ASSEMBLY_NOTES_CHECK}}` slot, ee / both).
- `templates/20-design/arrival_checklist.yaml` §A: A-0 (production-file package reviewed the day it arrived, before the fab's approval reply),
  A-5 (the engineer-question answers seen in the fab's final photos); B-2 checks the rotated parts first on the bench. `templates/90-log/GATES.md`:
  G2 prerequisite "fab's-eye polarity pass", board-order row `ASSEMBLY_NOTES` in the package and the order remark pointing at it. `templates/VENDOR_REVIEW_RECORD.md` §7: the per-part and per-layer tables.
- `references/pcb-layout-dfm.md` §10: the fab's-eye silk pass (a mark only on the bottom at an odd rotation, a mark under mask, a custom
  footprint without a body outline = a production-hold question) and the pointer to the notes. `SKILL.md` §10: one bullet for both halves.
- `references/pitfalls.md` jlc / fab: two rows (snapshot reading; CAM package review).

### Changed
- Nothing measured; no script changed.

## 0.11.3 — 2026-10-04 — the skill is generic: no project, part, board, order or person named anywhere in the repo, project retros removed from the repo, the generic lint covers the whole repo

Owner: "clean up the skill, not to refer to specific projects, but to be a generic skill". A wording and naming pass: no measured value,
threshold, rule or code path changed.

### Changed
- Every reference, script docstring and comment, template, smoke fixture, eval note and workflow comment that cited the project the skill was learned on (or
  a project, board, case or part by name) now states the rule generically and attributes the number to its kind of evidence ("a measured first
  article on a 0.4-nozzle desktop printer", "one vendor-MJF tray", "a six-leg desk walker"); the numbers are unchanged. Part labels become their
  generic kind (sliders, feet, bearing necks, pins); the two worked-example block markers lose their project tag.
- The smoke fixture set is renamed `40-case/vendor_mjf/` (the fixture's print-target key; the geometry is unchanged), and the
  `project.py` selftest's set likewise; the smoke's leak grep keeps the preset patterns and leaves project names to the lint's term file.
- **`scripts/generic_lint.py`**: default file set = every text file of the repo except `.git/`, `.venv/`, `__pycache__/`, `LICENSE` (the
  copyright holder is a legal notice) and the term file — `CHANGELOG.md` and `docs/` are no longer skipped; a worked-example block still skips the
  number groups but NOT the `*_names` / `*_ids` groups (a block may not carry a project name); a marker counts only when it opens a line (so the
  lint can read its own source); CHANGELOG and `docs/` keep their measured numbers and the skill's own review finding ids (`design_dimensions`,
  `review_ids_as_citations` do not apply there). Selftest: whole-repo walk, a name inside a block is a hit, history keeps numbers, LICENSE /
  `.venv` / term file skipped.
- **`scripts/generic_lint_terms.yaml`**: regrouped — `project_names` (every project, board and case name the skill was learned on, and the
  phrase that stood for them), `part_names` (one project's part labels and body ids), `project_ids` (board md5s, order / account ids),
  `people_names`, `machine_paths`, plus the existing parts / refdes, record-id, review-id, preset and dimension groups.
- `CHANGELOG.md`: history kept, names removed — the three projects are "a hand-crank engine model project (mech scope)", "a desk-walker project
  (mech scope)" and "a board-and-enclosure project (both scope)"; part names became their kind; decision, order and account ids removed.
- `docs/reviews/*.md`, `docs/superpowers/*`: project nouns scrubbed the same way (the layout spec's example set and kit names are neutral;
  scratch paths read `$SCRATCH`).
- SKILL §13, README, `skill_retro.py` docstring: the retro report in `docs/retro/` is working material — fold it, then delete it.

### Removed
- `docs/retro/` — `INDEX.md` and the six per-project retro reports (three board-and-enclosure retros of 2026-09-28 … 2026-09-30 plus its 0.7.1
  retro, one engine-model retro of 2026-09-30, one desk-walker retro of 2026-10-01). Their learnings are already in the references; git history
  keeps the files.

### Not done
- The lints stay word lists: a new project's names enter `generic_lint_terms.yaml` at its retro, before the fold.

## 0.11.2 — 2026-10-04 — the assembly model is gated, not looked at: every placement det +1, a fit row per mating pair, an orientation row per one-sided part; mirror bodies are a parts-list decision; parts named by their marks

Source: a desk-walker project's first article (mech scope, home FDM), its `LEARNINGS_LOG.md` entries of 2026-10-03 and 2026-10-04 and three of
its decision rows. The owner, assembling from the 3D guide, held a printed lower triangle against the guide's view: "the L piece
seems to be mirrored … either the print is wrong or the guide is". The print was right. The assembly model's flat-part placement for the +y
side (`print XY → machine XZ, print +z outward`) had determinant −1 — a mirror — and so had the standing-part placement for that side: 28 of
the machine's placements (14 flat + 14 standing) drew a right side no plate can print, in every render and the walking GIF for three days.
Written after the fact, a pin-to-socket check failed 12 of 12 D ends (each 180° from its web socket) and reversed the hands of the two
chiral twisted pins, which had been chosen by eye from the mirrored drawing. The day before, the foot had sat sole-up with its slot toward
the desk in every render. Cost: four plates and six triangles reprinted. The owner's question — *why were these issues not identified
before?* — has four answers, each now a rule:
1. The model was only ever LOOKED AT (renders, GIF), never checked for being physically realisable; the per-side 2D sweeps run in the part
   plane where a mirror is a no-op, and a mirrored flat part looks plausible → every placement is a proper rotation, one CHECKS row, FAIL.
2. Nothing compared a MATING FEATURE to its counterpart in 3D → a FIT row per mating pair through the real transforms.
3. Print orientation ≠ assembled orientation and the transform is the only record of the turn → an ORIENTATION row per one-sided part type.
4. The parts list never asked whether a flat part with a one-sided feature serves BOTH sides of a symmetric machine → the parts-list decision
   (turn over / mirror body with its own mark / separate pin) before the first plate, asked at kickoff.

### Added
- **`case-pipeline.md` §Assembly model** (before §Stability): (1) every placement det +1 — a CHECKS row, FAIL, with the five-line inline form and
  why the mirror is invisible downstream; (2) a FIT row per mating pair (D shaft ↔ D socket ≤ 1°, peg ↔ hole, tab ↔ slot) computed through
  the placements from the geometry of record, with a generic `fit_rows(pairs)` — a pair = (feature direction, placement) vs (mate direction,
  placement) → angle ≤ tolerance (the project's own fit-row helper abstracted; the walker appears only in one labelled worked example per section);
  (3) an ORIENTATION row per part type with a one-sided feature (slot opening, peg direction, sole normal → its mate or the ground); (4) renders
  and GIFs are previews, rows 1–3 are the evidence. The interference bullet points at it (a per-side sweep in the part plane cannot see a mirror
  or a D turned in its socket).
- **`scripts/stability.py improper_placements([(label, M)])`** → `[(label, det)]` for every placement that is a mirror (det < 0) or not rigid
  (|det| ≠ 1); the JSON CLI fails on one; selftest: a flat part laid print +z → +y flagged at det −1, the same part turned over passes, a 90°
  turn passes, a scale is flagged. The module already weighs the CoG through these transforms, so the det row lives beside it.
- **`dfm-printed-enclosure.md` §1.5 "One-sided parts on BOTH sides of a symmetric assembly"**: a decision-row TABLE (part type | one-sided
  feature | serves both sides? | turn-over / mirror body / separate pin | mark for the mirror body) filled before the first plate; a mirror body
  carries its own distinct mark, and marks on narrow members stay short (two glyphs side by side on a 4 mm member read as a tapering land to the
  census — the project used one glyph twice side by side). Kickoff **C1–C2 owner input** asks it.
- **`print-kit.md` §1**: parts are named by the mark pressed into them, never by the generator's body id; every display name derives from the
  marks table in one place; a mirror body is listed under its own mark; a bare body id in owner text is a kit-text-gate hit (the project's kinked
  bar had one letter in the yaml and carried another as its mark — "bar I (k, …)" read as a mix-up; the reference states the rule without the letters).
- **SKILL §8 "Assembly model"** bullet (the three rows, the mirror-body decision, renders are not evidence).
- `pitfalls.md`: four 2026-10-04 rows (mirror transform, unchecked mating features, print-vs-assembled orientation, one-sided parts on both
  sides), each with its detection rule, phrased for any mechanism (the project nouns stay in this entry).
- `smoke/run_smoke.sh` §0: greps for the assembly-model rows, §1.5, the mark-naming rule and the SKILL bullet.

### Not done
- No generic script computes fit or orientation rows: the mating pairs and one-sided features are the project's (its segment lists, its
  outlines), so the rows live in the project generator as the reference's worked example shows; `improper_placements` is the one rule general
  enough for the skill.
- No yaml key for the mirror-body decision; it is a decision row (the kit lists hands as plates), as the reference says.

## 0.11.1 — 2026-10-02 — a desk-walker project's first-article plates 1 / 1b folded: raised legends gate air gaps at 0.9 (the 0.9.2 "lands ≥ 0.45" withdrawn), the gap metric is an opening of the complement, coupons bracket the KNOB, filament slots keyed by role, a measured hole-shrink row

Source: a desk-walker project's `LEARNINGS_LOG.md` entries of 2026-10-02 and three of its decision rows (mech scope, a desktop FDM printer,
0.4 nozzle, 0.20 mm, PLA Basic, 4 walls; two coupon plates printed and read by the owner). The gap metric ships as the required shapely test with
its three fixtures (the skill has no legend script; the legend gates live in the project generator). One script change so that ONE part can carry
both kinds of legend under the new numbers — a legend box may carry its OWN limits: `print_dfm.py` `(x0, y0, z0, x1, y1, z1, land_min, void_min)`,
`thin_wall_census.py` `[x0, y0, x1, y1, gate]`; boxes without them take the row's `legend_land_min` / `legend_void_min` (now the raised 0.9 / 0.9)
or `--box-min`, so a coupon's always-debossed labels (0.45 / 0.45) sit beside a raised colour word on one STL. Records of plain boxes are
byte-identical to 0.11.0 (selftests in both scripts).

### Changed
- **`dfm-printed-enclosure.md` §8 "Legends RAISED"**: cap ≥ 5.1 / stroke ≥ 0.9 / **air gap between strokes ≥ 0.9** (two 0.42 perimeters + margin;
  a Latin capital is three strokes and two gaps; a closed "4" needs 5.6). The printer closed every 0.5–0.6 mm gap of the cap-4 bold letters (E / B /
  S / 8) the 0.9.2 rule allowed. Font by measurement at the cap (Avenir Next Demi Bold the only pass of 24 system fonts at cap 5.2 / pad 0.08; DIN
  Alternate Bold / Helvetica / Arial / Verdana bold fail on gaps); pad ≤ 0.1 — it trades stroke for gap one-to-one. The same numbers in the
  "small cap" bullet, the coupon self-documenting bullet (raised: cap ≥ 5.1 / stroke ≥ 0.9 / gap ≥ 0.9; debossed unchanged), `case-pipeline.md`,
  SKILL §8 item 5, and `templates/20-design/dfm_processes.yaml` `legend_land_min` 0.45 → 0.9 and `legend_void_min` 0.4 → 0.9 on both home rows
  (the raised numbers; a debossed label's box carries 0.45 / 0.45 itself) / `templates/project.yaml` colour-body `void_gate` 0.45 → 0.9.
- **The gap METRIC** (new bullet): a closing of the glyph (`buffer(h).buffer(-h) − glyph`) saturates at ~0.45 because every concave corner reads as
  a gap above that — it could never enforce a stricter gate and silently passed the labels that printed closed. Required test: the complement's
  thin regions under an opening by g/2 (`C − C.buffer(−g/2).buffer(g/2 + 0.02)`), parts with area > 0.5 g² (corner slivers are ~0.2 g²); the
  pad around the complement scales with g. Fixtures stated: an E at cap 4 bold FAILs at 0.9, a 1.2 mm slot passes, a bare concave corner counts
  0 (run at the merge with shapely 2.1.2 on synthetic polygons: 2 / 0 (1 at g = 1.3) / 0).
- **Second-order legend rows**: the legend body inside the LENGTH of its surface (a rail word at 3/4 of the rail would have run off the end as the
  cap grew); label pitch derived from the measured label width (pitch 19 nearly touched at cap 5.2 — 20 mm labels need ≥ 23).
- **Coupons bracket the KNOB, not the mating feature** (§8 new bullet, §8.5, `print-kit.md` §4, SKILL §8 item 5): three variants OF THE PART THAT
  CARRIES THE KNOB (three caps with three holes, three sliders with three slots) on ONE production-size mating feature; press / push brackets centred
  on zero nominal clearance until hole shrink is measured; variants too small for text marked by SIZE (outer Ø 9 / 10 / 11, ski 28 / 31 / 34).
  Plate 1 varied the pegs and tabs for one production hole / slot, both production values were outside the bracket and the plate said "none".
- **Hole shrink, measured** (§8 "Hole shrink", dated, printer named): Ø5 hole +0.3 free pivot; D6 socket +0.2 snug / +0.3 falls out; 3 mm plate
  in a slot +0.1 snug lap / +0.0 push-fit stays / +0.3 falls off; Ø5 press cap hole +0.0 by thumb and holds, −0.15 would not go on.
- **Filament slots keyed by ROLE** (§8.3, `case-pipeline.md`, `print-kit.md` §1 header, kickoff C5 owner inputs): structure / kinematics / accent /
  legend with colour name + hex as values; a palette change is a yaml-only edit (two palette changes touched 11 files while colour names were the
  keys). Roles matched to SPOOL SIZE (structure ~60 % of the grams = a full spool; accent ~5 % fits a small one); the kickoff colour question asks
  which spools are full and which are small.
- `pitfalls.md`: five 2026-10-02 rows (gap rule, saturating metric, bracket-the-knob, role-keyed filaments, second-order legend rows); the
  2026-10-01 "counters ≥ 0.45" row marked superseded.

## 0.11.0 — 2026-10-02 — the navigable layout is the default: a numbered lifecycle tree, revision-named folders, the five answer pages of `00-now/`, the kit of record, the case set shape

Spec: `docs/superpowers/specs/2026-10-02-navigable-layout-design.md`; plan: `docs/superpowers/plans/2026-10-02-navigable-layout-skill.md`
(owner: "a better organization of the output from the skill that is intuitive to navigate … without a README").

### Added
- **`scripts/now_pages.py`**: `00-now/WHERE_THINGS_STAND.md`, `BLOCKED_ON_OWNER.md`, `WHAT_TO_PRINT.md`, `WHAT_TO_ORDER.md`,
  `WHAT_TO_CHECK_ON_ARRIVAL.md` — each the answer to its own name, derived from the gates, decisions, status log, blockers, the arrival yaml, the
  procurement table and the kit plate sidecars; `--check` fails the gates when a page is stale (template `gates.adopt`, smoke step 5e, the record
  chain in `release-and-cut.md` §3.1, eval 18). Scope-aware: an ee project's print page says so; an empty project says "nothing" on every page.
- **`project.revision`** (`Project.rev()`, default `rev0`) names the fab package (`30-board/fab/<rev>/`), the cut (`70-release/<rev>/`),
  collateral and marketing folders; the record hash stays inside each (`board_id.txt`, `RENDERS.md`, `MANIFEST`); packages are still selected by
  the md5 in `board_id.txt`, never by a folder name or an mtime.
- **The kit of record** (`references/print-kit.md` §1): `50-kits/<kit>/` per print target with `START_HERE.md` at the root, `plates/` (+ `.3mf.json`
  sidecars with `print_time_s`, `filament_g`, `objects`, optional `filament_changes`, `proves`, `order`), `parts/`, `sheets/`; mirrored
  byte-identical to `~/Downloads/<project>_kits/<kit>/`; superseded kit folders reduced to a one-line `SUPERSEDED.md`.
- **The case set shape** (`references/case-pipeline.md` Chain): `40-case/<set>/` per print target with `parts/` (STL of record), `checks/` (the only
  place the census / print-DFM / interference gates look), `pictures/`, `build/` (gitignored, `templates/.gitignore`).
- `templates/project.yaml`: the commented `paths:` block listing every default; `templates/CLAUDE.md`: the tree as the project's map.

### Changed
- `scripts/project.py` `DEFAULTS["paths"]`: every default under the numbered tree (`decisions: 90-log/DECISIONS.md`, `mech_record:
  40-case/*/parts/*.stl`, `kits_dir: 50-kits`, `reports_dir: 70-release/reports`, …); an explicit key still wins unchanged.
- Every path SKILL.md, README, the references, the templates, the scripts' fixtures, the smoke and the evals spell is the new tree (the sweep
  table is in the plan, Task 3); the templates folder mirrors it (`templates/10-spec/`, `20-design/`, `60-orders/`, `90-log/`); the design
  reports are written to `reports_dir`.
- `scripts/reorg_paths.py`: whole-directory moves with frozen content, `--map` for sub-paths; the `reorg:` reference carries the migration from
  a `docs/`-style layout to this tree as its worked example.

### Review round (double-blind, before the merge — `docs/reviews/blind_review_0.11.0_{A,B,C,verified}.md`)
Three blind reviewers on two model families and three setups (an Agent-tool reviewer without the mesh libraries, one with them, and the GitHub
Copilot CLI on gpt-5.4) got the committed tree and a checklist only; a verifier with the spec, the plan and the tree classified the 61 finding
ids into 39 rows (20 CONFIRMED, 10 PARTLY, 4 ALREADY DECIDED, 5 REFUTED). All five reviewers' agreements were real: the smoke assumed a git
checkout; `iteration_gate.sh --selftest` found no yaml-capable Python; the README copy-and-scaffold path was broken (lost scaffold line, dead
`design/` glob, the arrival yaml copied on day 1); pre-layout `design/` / `out/` literals survived the sweep in templates and references (plus
a container image and two domain tags rewritten as paths); and a fresh project was not green on day 1 — the template's two order cells shipped
prose that both parsers read as an approval. Fixed: GATES cells `_not yet approved_`; README step 4 scoped by `A0` and ending with scaffold +
slots; SKILL §0 step 6 runs `now_pages.py`; one records spelling `40-case/<set>/{parts,checks/census,checks/dfm}` everywhere and the gates
locate `parts/` from `checks/`; set and kit folders are named by the `print_targets` key (non-target sets pass `--target`); `gates-required`
demands a gate line per set; `SPEC_ERRATA` has one home; `ARRIVAL_CHECKLIST_<rev>`; cut deliverables per scope; `project.revision` validated;
new `paths:` keys for the DFM mirror files and the kit mirror; `tools.geometry_cli`; plate sidecars carry `stl_md5s` + `case_version` and
broken plates are listed as such; the smoke runs on a non-git copy, fails on a `SyntaxWarning`, and greps for the old roots; `stability.py`
exits 2 without the mesh libraries. Acceptance: fresh `ee`, `mech` and `both` projects from the README block are green on day 1 (adopt + clone
gates, five pages present, no gate approved).

### Not done
- Existing projects are migrated by their own `reorg:` block (two phases: documents / kits / release / now-pages, then the `out/` split); this
  release changes no record's content, md5 or rule-set version.

## 0.10.7 — 2026-10-02 — the inner-tier runner only; standard / release are the existing adopt-gates commands

### Changed
- `scripts/iteration_gate.sh` drops `--tier`: it is the INNER tier (`scripts/iteration_gate.sh [-- <command> ...]`, the standing set in
  `gates.iteration.inner` plus this change's commands, read-only guarded, empty refused). The `--tier standard` / `--tier release` aliases of
  0.10.6 added no capability over `scripts/adopt_gates.sh --no-clone` (`make gates`) and `scripts/adopt_gates.sh` (`make check`) and are gone
  (owner: "do we even need that alias?" — no). README, SKILL §2, `project-yaml.md`, the template, `agent-ops.md` §8 item 9 and the Makefile
  target comments name the three tiers as three existing commands.

## 0.10.6 — 2026-10-02 — explicit fast validation tiers

### Added
- `scripts/iteration_gate.sh`: one entry point for the three validation tiers. **inner** runs the changed generator's `--check` and its
  direct grader — the project's standing set in `gates.iteration.inner` plus this change's commands after `--` — under the adopt gates'
  read-only guard (status + tracked-diff hash before and after), through the host pool when the project has one; an empty set is refused,
  so an unconfigured fast path cannot report success. **standard** and **release** are aliases of `scripts/adopt_gates.sh --no-clone` and
  `scripts/adopt_gates.sh` (= `make gates` / `make check`): the `gates.adopt` list is the one list of record, no second yaml list to drift
  (the PR's `standard:` / `release:` yaml lists were folded into these aliases in review). Template and reference carry `gates.iteration.inner`;
  SKILL §2, README "Fast, safe iterations", `agent-ops.md` §8 item 9 point at it.

### Not done
- Tier selection is explicit rather than inferred from a diff: the agent names the generator and grader a bounded change affects, on the
  command line or in the project's standing inner set.

## 0.10.5 — 2026-10-02 — execute every tool selftest in smoke

### Changed
- `smoke/run_smoke.sh` executes every script's `--selftest` (21 scripts, Python and shell), rather than only verifying that the flag is
  declared and running eight of them; `print_dfm.py` / `stability.py` run when the mesh libraries are present (the census selftest carries its
  own pure-core path without them). The two explicit selftest lines the loop made redundant are gone.

### Fixed
- Eval 17's second check ran `stability.py --selftest` unconditionally and failed the no-mesh smoke path (the check is `needs-mesh:` now, as the
  runner's skip rule requires).

### Not done
- The smoke fixture still skips mesh-dependent execution when its optional mesh stack is
  unavailable; the full documented environment runs those selftests.

## 0.10.4 — 2026-10-02 — first-article learnings of two mechanical-only projects (2026-10-01): raised features in the moving-part sweep, operating side vs viewing window, coupon labels in the body's own colour

### Changed
- **`dfm-printed-enclosure.md` §8**: coupon labels are ALWAYS debossed (the self-documenting coupon rule now says debossed, not "debossed or
  raised"), unless the coupon also tests colour — then ONE short raised word in the second colour proves the colour path and the values stay
  debossed (the raised-label coupon plate cost 3.9 g of the second colour and 8 changes for 0.4 g of letters); nothing that moves may sweep a
  raised feature (a crank arm scraped its plate's legends and jammed with 0.5 mm of play to the flat face); the operating side of a display
  mechanism is the side away from the viewing window. **`case-pipeline.md` §Interference**: static raised features (legends, bosses, lugs) are
  bodies in the moving-part sweep, with the axial play added. **Kickoff C4**: a hand-held / stands-on-its-own-face alternative tied to C12, and
  the window-vs-operating-side rule. Three pitfall lines.

## 0.10.3 — 2026-10-01 — static stability as a gate (owner rule: anything that stands, rocks, walks or is set down free carries a CoG-vs-support row at its worst pose); print-DFM rule P ignores tessellation detours (rule set 0.10.3)

### Added
- **`scripts/stability.py`**: centre of gravity of an assembly from the STL set of record (volume centroids through the assembly transforms, a
  density / infill factor per body) and the signed margin of its ground projection against the support polygon (convex hull of the footprints);
  `sweep()` over poses names the worst one; `--selftest`. SKILL §8 bullet, `case-pipeline.md` §Stability, kickoff **C12** "does the piece stand
  free" (→ `kickoff.enclosure.stands_free`, a commented slot in `templates/project.yaml`, a row in `templates/10-spec/KICKOFF_ANSWERS.md`), one pitfall.
  Owner rule: anything that stands, rocks, walks or is set down free carries a CoG-vs-support row at its worst pose; a render cannot show it.
  Found on a desk walker: drive behind the legs, CoG 21 mm behind the hip, −17 mm margin at a third of the crank angles; fixed by moving the drive
  over the feet and the frame forward, then proven by the row.

### Fixed
- **`scripts/print_dfm.py` rule P** read a tessellation detour as a neck: where a section plane crosses a plate's bottom edge at a slant, the ring
  carries two vertices ~0.02 mm apart two steps along the ring, facing away from each other, and every such plate FLAGged "neck 0.006". The pair
  now also needs the shorter ring path between the two points to exceed 10 × `neck_max` — a neck has material on both sides of it. Selftest: a
  slab turned 7° produces no P finding; the touching-cube and hairline constructs still FLAG.
  The measure changed, so the rule-set `VERSION` is 0.10.3: the gate refuses records of the old rule set and every body is re-recorded
  (`references/print-dfm.md` rule P names the condition).
- **`scripts/stability.py`** (review of PR #2 before merge): the mass centre is `center_mass` (the VOLUME centroid); trimesh's `centroid` is the
  area-weighted average of the triangle centroids and read 8.2 for a body whose volume centroid is 6.0 — an asymmetric selftest body now
  separates the two, and an open mesh is refused (its volume is undefined). Smoke runs the selftest; eval 17 asks the question.

## 0.10.2 — 2026-10-01 — two mechanical-only project retros folded (2026-09-30 and 2026-10-01): census OPP rows honour legend lands, `embreex`, legend geometry, colour-body target, linkage sweeps, arranger facts; `--gate-dir` resolves STLs in its own tree

Sources: two retro reports (since removed from the repo) — a hand-crank engine model project (mech scope; 11 bodies, 3 plates, scope `mech` on 0.8.0 → 0.9.0; 15 learnings,
10 NEW / 5 PARTIAL; two host restarts and three census rounds) and a desk-walker project (mech scope; 36 bodies, 7 plates, three
AMS colours, scope `mech` on 0.9.2; 25 learnings, 14 NEW / 7 PARTIAL / 4 CARRIED — three CARRIED rows folded because the number they carry is new;
three census / print-DFM rounds on the colour bodies and two aborted slices). Opened as PR #1 against 0.9.2 and merged onto 0.10.1 here;
`generic_lint_terms.yaml` lists the project names now.

### Fixed
- **`scripts/thin_wall_census.py --gate-dir`** followed the ABSOLUTE `stl` path stored in a record, so a gate run from another checkout path read
  the other tree's STLs (`git archive` scratch copy): the gate resolves the sibling `stl/<basename>` of the record set first, then a
  project-relative path, and honours a stored absolute path only inside this project's root; new records store the path project-relative.
  Selftest: a record pointing into another tree passes on this tree's STL, fails on the other body's md5, and an absolute path outside the tree
  without a sibling is "not found". Record VERSION unchanged (no rule changed; old records still gate).
- **`scripts/thin_wall_census.py`**: opposing-face rows honour `--boxes` legend lands (`in_box_frac`, gate = `--box-min` inside a land) — a 1.3 mm
  raised stroke is two faces 1.3 apart, not a thin wall; the WALL / VOID rows already did. Selftest case added.

### Changed
- **README / SKILL §0 install**: `embreex` joins the mesh stack — trimesh's rtree ray engine needs > 12 GB for a 15 000 mm² body at 10 samples/mm²
  (it took a 24 GB host down); with Embree the same census runs in 2.7 s at 755 MB. `agent-ops.md` §8 item 1: mesh checks and offscreen renders
  are pool jobs too; item 6: with the fast engine the slots go to the mesh checks and the slicer.
- **`agent-ops.md` §5**: long chains run in the background with an `EXIT` line per job and are waited on by the harness (completion notification
  / monitor primitive), never by a foreground `sleep` loop (current harnesses refuse it; where allowed it is bounded by the per-call timeout).
- **`dfm-printed-enclosure.md` §8**: legend geometry meets the void gate (closing at the gate after placement, inter-letter gap row, letters along
  a curved band anchored by polar angle); a legend at a small cap — `text(size=)` vs cap height (one H per font), font chosen by measured stroke /
  counter, SVG glyph holes by ring coverage, morphology OPEN → CLOSE → neck thickening, gaps filled ~0.05 over the gate (the mesh tools read under
  the polygon), thin-REGION rows instead of an erosion area ratio; **colour bodies as their own print target** (`print_targets.home_fdm_colour`,
  a commented example block in `templates/project.yaml`, → process row `home_fdm_04_colour_body`) with the body's thickness as the wall gate.
  **§8.3**: the arranger nests concave outlines ("gcode path conflicts" → pre-place with `--arrange 0`), a self-placed multi-colour plate hits the
  wipe tower (leave those to the arranger), `result.json` empty for pre-placed plates, `M620` counted against the designed number.
- **`case-pipeline.md`**: Interference — planar linkage levels as a conflict-graph colouring, the 360-step body-PAIR sweep per level with pins /
  pegs / caps as discs; Process rules — the fast engine makes sweeps and animations affordable as previews while the exports of record keep the
  preset's `engine:`; its two watertightness traps (hull of thin slabs, unioned D-shafts) are what the engine rule's watertight row catches.
- **`pitfalls.md`**: 28 lines (legend fonts and glyph geometry, curved-exit feather edges → flat flange blocks, ring-shaped wedge clusters and the
  `band` metric, concave-bore floor margin, hairline junction notches → closing + `simplify(0.02)`, census memory, process-table exhaustion, arc
  anchoring on a concave waist, tip-limited internal gears → running-clearance row, the eccentric-shaft inequality, full-height flank dishes,
  cap height vs `size`, font measurement, erosion ratio, ring coverage, morphology order, under-reading, colour-body gate, the arranger, graph
  colouring, pair sweep, local-vs-machine frame, chirality + ratchet facing, centroid bistability rows, sagitta / kinked slot, Manifold traps,
  absolute paths in gate records).
- `scripts/generic_lint_terms.yaml`: `other_source_projects` (the two projects' names, bar / joint labels, local paths) — 0 hits.

### Not folded
- The twisted-band motor vs spool-and-loop energy budget (a drive choice for one piece, not a skill rule), the Homebrew cask coexistence note
  (install trivia), the project-created / selftests-green bookkeeping line, and the O-rule cantilever bevel (`print-dfm.md` rule O carries it).

## 0.10.1 — 2026-10-01 — a board-and-enclosure project's measured performance round folded (its PERF analysis of 2026-09-30 and decision row, `jobs.sh`, `make record-round`, the perf / tools / cache learnings)

### Changed (corrects 0.10.0's engine rule)
- **Manifold caveat** (`agent-ops.md` §8 item 6, `case-pipeline.md` Presets + Process rules, `pitfalls.md`): the snapshot's Manifold backend is
  measured 100–270 × faster per body and byte-deterministic — the speed claim is [V] with the numbers in the worked example — but on one earlier
  design's bodies it was NOT rule-equivalent to CGAL (odd edges = not watertight on two bodies in every export format, a membrane, sub-minimum
  regions under print DFM, a 18.6 mm³ spurious intersection, with bbox and volume equal). Rule: Manifold for every PREVIEW / PNG; STL exports OF
  RECORD stay on the engine that passes the chain's own mesh gates (watertight, census, print DFM, interference) — an engine is judged by those
  gates, never by bbox / volume agreement; `engine:` is a per-preset yaml key (`case.presets.<name>.engine`); re-test per OpenSCAD release.
- **Caching policy refined** (§8 item 3, SKILL §11, CLAUDE.md template): previews regenerate every run; expensive geometry of record may be
  cached ONLY on an inputs + engine key with the sidecar md5 as a determinism check (canonicalise the mesh, then record; `--no-cache` forces);
  slicer / PDF / index caches behind `--check`; one locked record round per batch (`make record-round`); regenerating everything once with the
  caches off is the best audit of the records (it found an unseeded census sampler and a non-watertight body the caches had hidden).
- **Measurement method** (§8 item 2 — the rules are in the order applied): measure serially in a detached worktree replica (`nice`,
  `/usr/bin/time -l`), audit redundancy from sidecar diffs per commit (slices on unchanged inputs, byte-identical re-renders, record rounds per
  day), then change one knob per commit and name each gain correctly; a multithreaded tool counts as a whole slot and still exceeds it — the load
  gate, not the slot count, is the control that sees it (item 1). Concurrency budget = `host.jobs_max` writing agents (item 5), no fixed number.
- **Agent-ops block in the project's CLAUDE.md** (`templates/CLAUDE.md` "Agent operations"; §8 item 10): heavy jobs only via the wrapper, at most
  `{{JOBS_POOL}}` writing agents, one record round per batch, the caching + engine policy, one-knob changes inline — the pool and floor are slots
  filled from `scripts/project.py env`.
- `agent-ops.md` carries its one fenced worked example (the measured round: panics at load ~40 from stacked cores-2 pools, chain / plate / round
  timings, 24 of 93 slices and 755 of 1119 kernel runs redundant, the engine test's gate failures, the two latent record defects, the steady state).

### Fixed (the skill shipped one of the pitfalls)
- `scripts/thin_wall_census.py` and `scripts/thin_wall_check.py` seeded only `np.random`; trimesh ≥ 4 ignores it, so every census was one random
  draw. The sampler takes `seed=` now and the census selftest asserts two runs of one STL are byte-identical. <!-- voice: ok -->
- `dfm-printed-enclosure.md` §7.2: gate watertightness AFTER canonicalisation, on the recorded file (a sliver-dropping canonicaliser can open a mesh;
  snap the closest vertex pair first, then drop what collapsed).

### Added
- Six pitfalls lines (Manifold rule-equivalence, the cache key + canonicalise-then-record, regenerate-everything as the records audit, the trimesh
  seed, the sliver canonicaliser, stacked pools + multithreaded tools under a process-count pool, the .3mf UUID churn named as a records fix).

## 0.10.0 — 2026-09-30 — the fifth retro folded, the skill audited and made generic

### Added (retro of the board-and-enclosure project's landing round)
- **Arrival / first-article checklist, generated** (`scripts/arrival_checklist.py`, `templates/20-design/arrival_checklist.yaml`; SKILL §10.1,
  `release-and-cut.md` §10; cut deliverable REC-002; `project.py gates-required` demands the `--check` line once the yaml exists): before shipment
  (the fab's photos), bench checks in gate order with what each row opens, software gates with their closing commit, case first article, owner
  decisions still OPEN with their trigger; status grammar + evidence enforced; smoke step 5d, eval 15.
- **SPEC errata** (`templates/10-spec/SPEC_ERRATA.md`, `release-and-cut.md` §11): a frozen spec's deviations as OPEN E-rows, never an edit; the
  hand-off's §3.3 and the arrival checklist §E carry them.
- **`[K owner-read]`** tag (SKILL §4, `part-verification.md`, CLAUDE.md rule 1).
- **Review protocol with a record-reading verifier** (SKILL §5, `agent-ops.md` §4, `blind-deep-review.js`): reviewers of a second model family get
  artefacts + checklist only; one verifier with record access classifies CONFIRMED / ALREADY DECIDED / REFUTED / PARTLY / UNVERIFIABLE with a
  `rev_impact` column; every finding is verified; nothing is applied without the verifier's row; a CONFIRMED bench item becomes a checklist row.
- Kickoff **C10** `fit_result` landing key (an owner-picks-after-a-print answer has a home) and **C11** slicer optimisation target.
- **`references/fdm-print-optimisation.md`** (owner addition): waste / strength / quality knobs, each with what it buys, costs, when it applies, how
  it is PROVEN from the g-code / sidecar, and the slicer keys; default knob sets per C11 answer; flush-into-infill only where the change sits above
  the first infill layer. Sources fetched (Bambu wiki, Prusa KB) tagged [V] / [K]. Linked from SKILL §8, `print-kit.md` §4.1, the enclosure
  reference §8. Eval 16.
- **`print_dfm.py` rule B**: an open-ended ceiling's span by rays from the inscribed-circle centre (bounded all round → inscribed circle; one axis
  with both ends on material → that chord; never a bbox extent or a raster run); constructs: pi 32 FLAG / pi 6 silent / tunnel 2 + 15 /
  lands-split rebate ~6 / relief ring + open groove 1.4 / debossed word letters separate. Rule-set VERSION 0.10.0.
- **Resource budget** (owner addition; `agent-ops.md` §8, `scripts/jobs.sh`, `templates/ci/Makefile`, `project.py env`, ENV host row): one heavy-job
  pool per machine sized from the host (cores // 4, memory floor max(2 GB, 15 % RAM), nice, load gate, wall + RSS logged), caching policy
  (regenerate geometry, cache only slicer / PDF / index steps with a `--check`), serialized record round, Manifold backend (`--backend=Manifold` [V]),
  previews not renders for pictures, inline edits for one-value tweaks.
- 18 pitfalls lines (generalised by hand); the two project-named process rows of the retro were not carried (the template's `home_fdm_04` rows
  are the generic equivalents).

### Changed (audit — `80-reviews/AUDIT_0.10.0.md`)
- **One home per rule**: SKILL §8.1 items 1 / 4 / 5 trimmed to commands + pointers; `vendor-review.md` §3 / §4, `fab-dfm.md` §4 / §6 and
  `case-pipeline.md` §Census shortened to pointers at their homes.
- **Present tense, no history in rules**: `scripts/doc_voice_lint.py` (changelog voice + version numbers in prose; 47 hits → 0) runs in the smoke;
  README carries one version line and no counts.
- **Generic, not one project**: `scripts/generic_lint.py` + `scripts/generic_lint_terms.yaml` (project names, parts, record ids as citations, owner /
  machine, preset names, this design's dimensions; one fenced worked-example block per file; 181 hits → 0) runs in the smoke; pitfalls.md's evidence
  pointers replaced by dates; the enclosure reference keeps one worked-example block (§7.1).
- Stale mentions fixed: `print_dfm.py --gate` beside the census line in CENSUS_GATE_ROWS, GATES M1 / Case order, RELEASE_NOTES, DFM_ROUND, the
  `case_dfm` verifier; ERC wording in G1/EVIDENCE; `tools.slicer` key; the fab's grade names ("Danger / Warning") no longer the vocabulary; CAD-neutral
  CI image placeholder (`{{PROJECT_CAD_IMAGE}}`) and ENV row; `{{GEOMETRY_CLI_PATH}}` in every mech file; `doc_id_prefix: {{PROJECT}}`; the smoke's
  record path without `<board>/`; workflow README lists every `{{BRIEF_*}}` and the shared wrapper / blindness paragraphs; `{{SILK_METRICS}}`.
- Scripts: `Project.find` exits 2 (ten scripts at once), every usage / missing-input path exits 2, `print_dfm --processes PATH` that does not
  exist is an error, `handoff_header` takes one package, `collect_renders` has a description, the shell gates answer `-h` and refuse unknown flags,
  `run_evals.py --selftest` + absolute `--python`, `release_report` reads `fab_dfm.report`, `scratch_links` default `[]`, defaults in `DEFAULTS`,
  `thin_wall_check` imports its core from `thin_wall_census`, `skill_retro` uses `project.split_row`, dead imports / no-op lines removed.
- Evals 2 / 3 / 4 / 5 / 7 / 10 gained mechanical checks (16 of 16 carry them); eval 8's batch count corrected.

### Not done
- No shared `_common.py`: the duplicated helpers net under 100 lines once written; `decision_status` moved into `project.py`, the rest stays.
- `print_dfm.py`'s selftest keeps naming template rows (a data table under test by design).
- The two lints are word lists, not grammars: a sentence can narrate history without a listed word; the blind review reads for that.

## 0.9.2 — 2026-09-30 — self-documenting coupons

### Added
- Owner rule: every test coupon and bracket variant carries its identifier and the value it tests as printed text on the part (ironed top face or
  face-up plate, legibility thresholds FAIL-gated, generated from the same yaml value) — `references/dfm-printed-enclosure.md` coupon block,
  `references/print-kit.md` §4, one pitfall line.

## 0.9.1 — 2026-09-30 — print DFM rule set mirrored from a board-and-enclosure project (its M-B blind review + two decision rows; `scripts/print_dfm.py` VERSION 0.9.1)

That project's `gen/print_dfm.py` (rule set 2026-09-30f) was revised in parallel with 0.9.0 after a blind review tested the tool against
constructs its author never built (a plate, a pin, a 50° ridge, a tunnel, a sealed void, two touching cubes) and found a dead measurement behind
a green gate. Every rule change below is physics, not vendor tuning; 0.9.0's enforcement (record signature, `--open` only against an OPEN
decision row naming the piece, STL-set and `print_targets.<t>.dfm_process` checks, `fix:` on every FLAG row, project-root paths, the cantilever test) is kept.

### Mirrored (`scripts/print_dfm.py`)
- Ray origin nudged INTO the material — already fixed in 0.9.0 (blind review F1 = the project's own decision row); verified, now asserted finite and near 0.8 on the 0.8 plate with R SILENT.
- Knife-edge field `COS_K` 0.05 (any face that faces back) + rule K by the tip band `feature_min / (2 tan(a/2))` > `KNIFE_BAND × feature_min` (included angle < 53°) over ≥ `slender × feature_min`: ridges 30 / 40 / 50° FLAG, 60 / 90° read but pass; the former 45° cone cut-off is gone.
- Sliver exemption needs the aspect test: area < `sliver_area` AND extent ≤ 2 × thickness; a Ø0.4 × 3.5 or Ø0.3 × 2.9 pin is rule F, a Ø1.2 pin passes.
- 3-D legend boxes `(x0, y0, z0, x1, y1, z1)` in the print frame: `--boxes file.json`, the `<piece>.boxes.json` sidecar written / removed beside the record, `--land` kept as the every-Z spelling; W and R respect the boxes like every other rule; non-manifold edges and point contacts inside boxes listed in row L.
- No run time inside the record (`_seconds` printed, not written, not signed): a CLI rerun reproduces the gated record byte for byte (asserted).
- Process fields `media` (powder / resin / none), `layer` + `skin_min_layers` -> rule **Z** (a horizontal skin is a layer count: 0.6 flat = 3 layers PASS, 0.4 -> Z, 0.6 stood up -> W); FDM `void_min: null` = no long-slot rule, with the rule stated in the row and the yaml.
- Bridge span = the shortest crossing between SUPPORTED edges (inscribed circle of a footprint bounded all round, the supported axis of one open at the ends): a 2 × 40 tunnel roof bridges 2 mm, a 15 mm tunnel FLAGs B with `supports: none`, a 32 mm pi roof open at the ends is a 32 mm bridge (not 10); steep overhangs judged by reach ≤ `bridge_max` (a 2 mm slot top is bridged, a 24 mm one FLAGs O); `--supports none|interior|any` per body overrides the row; 0.9.0's cantilever (< 2 supported ends) kept under O.
- Rule **C** sealed cavity: FLAG on powder / resin (escape hole ≥ 3.5 mm [V Hubs]), INFO on FDM.
- Rule **M** merged with 0.9.0's: non-manifold / open edges located (in-box exempt), inconsistent winding, solid count vs `--bodies` (cavities not counted as bodies); two cubes touching at a vertex (2 solids) or along an edge (a 4-face edge) FLAG, `--bodies 2` passes the vertex case.
- Gate: `--expect <tag>/<piece>=<reason>` for bodies that FLAG by design (coupons, dummies), printed on every run; record-only dirs (no sibling `census/`) checked the same way; `*.boxes.json` skipped; a stale `--open` / `--expect` entry noted; the 0.9.0 signature / version / threshold / process-row checks kept.
- `--validate` groups the labelled files by GEOMETRY (faces equal, volume 0.05 mm³, area 0.5 mm², bbox 0.01) and counts agreement on unique geometries; §3a coverage per mechanism, §3b thresholds with their `[V]` / `[K]` tags + the tool's judgment constants; exit 1 on any LOOSER geometry (kept).
- Selftest: a positive AND a negative construct per rule (plate / rib / root / pins / ridges / sheets / slot / tunnels / tee / pi / pitched roofs / cavity / touching cubes / gate incl. `--expect` and the sidecar / validate incl. twin grouping); 45 s.
- `--list` shows `media` and `layer × skin_min_layers`; `[K]` "slenderness heuristic" replaces the Kirchhoff citation (the L/t ≥ 10 of plate theory is a validity condition, not a manufacturability number).

### Templates / references
- `templates/20-design/dfm_processes.yaml`: `media` on every row, `layer` / `skin_min_layers` / `void_min: null` on the FDM rows with the rule stated, `home_fdm_04_colour_body` (skin_min_layers 1, supports none), header fields for media / layer / skin / boxes / supports-per-body, sliver aspect test and slenderness heuristic in the comments.
- `references/print-dfm.md`: rules table (M C W R Z F K P V H O B S + L Y), legend-box sidecar, `--expect`, the geometry grouping and coverage reading; `references/pitfalls.md` +3 (negative selftest case, sliver aspect test, validation deduped by geometry).

### Not done
- The project's record paths (`out/<board>/...`) and its 42-file validation set stay in the project; the skill ships the schema and the selftest constructs.
- `thin_wall_census.py` VERSION stays 0.9.0 (no census rule changed).

## 0.9.0 — 2026-09-30 — gates enforced by scripts, every documented command runs as written (closes blind review S of 0.8.0)

Blind review S (`80-reviews/OPUS_blind_review_S_skill_0.8.0_2026-09-30.md`, Opus, cold personas: EE user, mech user with a bracket STEP, sceptical
manager, skill maintainer): 28 findings, every one reproduced with a command. Owner's bar for the release: gates enforced by scripts not prose, "no
waivers" true in code, a cold user runs README + SKILL.md as written. Every finding re-run before and after the fix (`smoke/run_smoke.sh` section 0e
and 0d carry the negative cases as permanent checks).

### Per-finding disposition

| # | Sev | Finding (short) | Disposition |
|---|---|---|---|
| F1 | MAJOR | README Quick start smoke fails without a skill venv; SKILL says pyyaml-only venv | FIXED — ONE venv (the project's, mesh libs included); the smoke falls back to the caller's `.venv`, skips the mesh section with a NOTE when the libs are absent |
| F2 | MAJOR | `scripts/project.py scaffold` fails on a stock python3 (`import yaml`) | FIXED — lazy import; the smoke runs scaffold with `python3` |
| F3 | MAJOR | five scripts not executable | FIXED — all 100755; smoke asserts mode, shebang and `--selftest` on every `scripts/*` |
| F4 | MAJOR | `skill_retro.py` default `--skill` resolves through the symlink to the project | FIXED — `realpath(__file__)` in every script (smoke greps `abspath(__file__)`); retro selftest runs through a symlinked `scripts/` |
| F5 | MAJOR | census / print-DFM gates check the records that exist, not the STL set; a deleted acceptance keeps passing | FIXED — both gates glob the sibling `stl/` + `paths.mech_record` under the tag and FAIL on a body without a same-md5 record; the census gate re-matches `accepted_fails` against the live `print_targets.<t>.accepted` |
| F6 | MAJOR | `dfm_process` read by no script; record version / thresholds not compared | FIXED — `--gate` requires `record.process == print_targets.<t>.dfm_process`, `record.version == VERSION`, `record.thresholds ==` the current row |
| F7 | MAJOR | `--open <tag>/<piece>=<anything>` accepted | FIXED — the id must be an OPEN row of `paths.decisions` (topic printed); any other string, an APPLIED row, or no decision log = exit 1 |
| F8 | MAJOR | non-watertight and multi-body meshes PASS | FIXED — rule **M** (watertight, consistent winding, body count = `--bodies N`, default 1); selftest: open box, two plates |
| F9 | MAJOR | CI recipe writes into the submodule; workflows never init it; three scripts missing | FIXED — project-owned `ci/` (`project.env` + copied scripts), `submodules: recursive` on every checkout, `setup_linux.sh` / `nightly.sh` / `release_archive.sh` shipped |
| F10 | MAJOR | kickoff answers have no machine-readable home | FIXED — `kickoff:` mapping + `board:` block in `templates/project.yaml` (every class a slot); `scripts/project.py kickoff --check` fails on an answered row without its key or D row |
| F11 | MAJOR | ERC warnings waived in prose; mesh / DRC gates are opt-in comments | FIXED — `scripts/erc_gate.py` + `design/erc_accept.yaml` (typed entry naming a live decision row; stale entries and GUI exclusions fail; `ERC_WAIVERS.md` removed); `adopt_gates.sh` fails when a schematic / board / STL set exists and its gate line is missing or commented (`project.py gates-required`) |
| F12 | MAJOR | gate cells and the release line unenforceable; regex matched anywhere in the file | FIXED — `scripts/gate_check.py <gate>` reads the cell per row; `--release` = the Release row's cell AND `git blame` author == `project.owner`; `release_report` banner reads the Release cell only; generators of the next phase call it |
| F13 | MAJOR | no route for an existing STEP in mech scope | FIXED — `scripts/step2stl.py` (cadquery / FreeCAD CLI / `--canonical`, canonical STL, provenance sidecar, the OPEN decision row printed); `references/case-pipeline.md` §0; M1 row accepts an imported body under its row |
| F14 | MINOR | the `{{` grep cannot pass right after copying | FIXED — `scripts/project.py slots` replaces the grep; two passes (records now, SPEC / KICKOFF after the spec), 0 before the G0 ask; STATUS skeleton between `<!-- skeleton -->` markers is excluded |
| F15 | MINOR | scope leaks after scaffold (KICKOFF rows, CLAUDE rules 4 / 9, GATES header / bar, MFG-003) | FIXED — tagged per scope; out-of-scope KICKOFF rows are dropped; `evals/run_evals.py` checks evals 11 / 12 on a real scaffold |
| F16 | MINOR | scaffold mangles its own explanatory comment | FIXED — the comment names the tags without spelling them |
| F17 | MINOR | batch 5 has five questions, C10 in no batch, A4 beyond the option limit, "accept all" unspecified | FIXED — twelve batches of ≤ 4, C8a / C9 / C10 / D3 in batch 6, A4 folded to four options, accept-all = first option of the batch's first question; eval 8 checks the table mechanically |
| F18 | MINOR | SKILL §0 step 2 copy block differs from README, misses VERIFY.md | FIXED — SKILL points at the one README block (incl. `design/VERIFY.md`, `design/erc_accept.yaml`) |
| F19 | MINOR | retro ignores `ids.owner_prefix`, drops `* YYYY-MM-DD (domain)` bullets silently, hard-codes ids / paths | FIXED — prefix and `paths.dfm_processes` from project.yaml, `- * +` bullets with `[ ]` / `( )` domains and bold dates, unparsed dated bullets listed in §0 + a stdout WARNING, any id prefix generalised, 30 domain tags |
| F20 | MINOR | every fold is a hand edit | FIXED (bounded) — `--apply`: pitfalls lines, NEW process rows with citations (`validated_on: []`), a CHANGELOG stub, idempotent; PARTIAL / CHANGED / evals / questions stay listed candidates by design |
| F21 | MINOR | missing file exits 1, docstring says 2 | FIXED |
| F22 | MINOR | no `mech` role set in the review workflow | FIXED — `ROLE_SET = 'mech'` (case_dfm, mechanical intent, hardware, gates) |
| F23 | MINOR | §1.2 before §1.1; "the owner writes D rows" contradicts §0.1 | FIXED — reordered; "the agent transcribes the owner's words into D rows, quoted" |
| F24 | NOTE | 119 / 122 / 151 hand-filled slots | ACCEPTED, made visible — `scripts/project.py slots` lists them per file and exits 1 while any remain; the smoke proves a trivially filled project reads 0 (the kickoff / board slots added for F10 raise the raw count: every answer now has a key) |
| F25 | NOTE | cantilevers reported as bridges | FIXED — a ceiling with < 2 supported ends (horizontal ray from each end) is a cantilever under O; B keeps two-ended bridges; selftest: T-section 2 cantilevers / 0 bridges, inverted U 1 bridge |
| F26 | NOTE | project residue (openscad default, port_a / port_b, absolute paths in retro reports) | FIXED — mech CLI is a slot, generic `channel_a` / `channel_b`, retro prints basenames; the three shipped reports scrubbed |
| F27 | NOTE | evals not executed | FIXED — `evals/run_evals.py` runs `checks:` (8 evals carry them), lists 6 as manual |
| F28 | NOTE | pure gates trust the JSON | FIXED — every record carries `sig = sha256(canonical body \| VERSION)`; both gates refuse a record that fails it (tampered FLAG→PASS = FAIL) |

### Blind review of 0.9.0 (`80-reviews/blind_review_0.9.0.md`, one cold EE-user + enforcement-sceptic lens, 10 findings + 6 notes, all reproduced)
Both MAJORs fixed before the tag: SKILL §0 step 6 was written as bare `scripts/<tool>.py` while the shebang is the system python (now `.venv/bin/python …`
everywhere a script reads project.yaml); the RELEASED banner flipped on a release cell an agent had committed (now the banner reads `gate_check.release_ok()`
— cell + git author = owner; the clone gate exports `HWFS_GIT_ROOT` so the archive regen can blame). Also: an unfilled project.yaml says "run `slots`" instead
of a YAML traceback, `scaffold` fills `{{SCOPE}}`, the smoke prefers the caller's `.venv`, `--apply` folds rows whose name line carries a comment, the DRC
token is word-start, `kickoff.answers` is read, `--open` rows must name the piece, no `__pycache__` in the submodule. Dispositions per finding in the review file.

### Added
- `scripts/gate_check.py`, `scripts/erc_gate.py`, `scripts/step2stl.py`, `evals/run_evals.py`, `templates/20-design/erc_accept.yaml`,
  `templates/ci/{setup_linux,nightly,release_archive}.sh`; `scripts/project.py` `slots` / `kickoff --check` / `gates-required` + `record_sig` /
  `verify_sig` / `open_decisions`; `print_dfm.py` rule M + `--bodies` + `--target`; `skill_retro.py --apply`; `blind-deep-review.js` `mech` role
  set; `project.owner`, `paths.schematic`, `paths.erc_accept`, the `kickoff:` mapping and `board:` block in `templates/project.yaml`.
- Smoke: section 0e (enforcement without mesh libs: missing / tampered census record, commented gate line, empty gate cell, uncommitted and
  agent-authored release lines, slots → 0, kickoff --check negative + positive) and the 0d negatives (uncensused body, laxer row, free `--open`,
  tampered record, open mesh, missing file); mode / shebang / selftest / `abspath` / stock-python3 scaffold checks; `run_evals.py` in the smoke.

### Changed
- `print_dfm.py` rule-set `VERSION` 0.9.0 (rule M, O / B split) — every record is re-made; `thin_wall_census.py` records carry `version` + `sig`.
- The release line counts only in the Release row's approval cell (`release_report.py` banner); `templates/90-log/GATES.md` says so.
- `ERC_WAIVERS.md` is gone from templates, paths and docs; `paths.erc_waivers` → `paths.erc_accept`.

### Not done
- `--apply` does not touch PARTIAL sections, CHANGED numbers, evals or questionnaire questions (a human reads the report; deliberate).
- Evals 2, 3, 4, 5, 7, 10 stay manual (they need an agent run against the prompt).
- `print_dfm.py` has no `--target <t>` shortcut for the process row on analysis (the gate reads it; one flag, add when asked).
- `step2stl.py` ships no converter: it calls cadquery or FreeCAD when present and prints the routes otherwise.

## 0.8.0 — 2026-09-30 — print DFM: a vendor-independent manufacturability check for printed bodies, and the loop that improves it

Owner: "since the tool is reusable for future designs, should it go into the skill repo and we leave commands in there to self improve as the
skill is used and new things are identified?" — yes. Source: the fourth retro of a board-and-enclosure project (one of its rounds: 44 bodies, 32 labelled
vendor verdicts, 0 looser / 24 agree / 8 stricter).

### Added
- **`scripts/print_dfm.py`** (project-agnostic; paths default to the nearest `project.yaml`, the process table falls back to the skill template):
  ray + opposing-face tangent-ball thickness (a root under a rim that every ray misses), regions linked at an absolute 2.5 mm, rules W wall / R
  root / F feature / K knife edge / P point contact (section planes) / V void / H hole / O overhang / B bridge / S size + INFO rows L (legend lands,
  slivers) and Y (the vendor's yellow band = the design margin the census owns); per-face MIN heat maps in the vendors' palette (`--render`);
  `--gate` PURE adopt gate (record md5 = STL = census, PASS or `--open <tag>/<piece>=<decision>`); `--validate` against every labelled vendor
  verdict → `PRINT_DFM_VALIDATION.md` (confusion matrix, rules fired, hand-written reading kept) with **a vendor FLAG we PASS printed as `RULE
  DEFECT`, exit 1**; `--list`; `--selftest` (eval 14's pair among its cases). Rule-set `VERSION` keys the validation cache.
- **`templates/20-design/dfm_processes.yaml`**: seven rows (JLC3DP MJF / SLA / FDM, home FDM 0.4, Xometry MJF, Protolabs MJF, HP guide BLOCKED),
  every number `[V]` with URL + date or `[K]` with the source named, `validated_on: []` each. **`templates/docs/quotes/dfm_verdicts.yaml`**: the
  verdict row schema (stl, md5, process, vendor, date, verdict, evidence, note).
- **`scripts/scad_lint.py`**: a statement after a mid-line `//` in generated OpenSCAD is dropped silently (a plate lost its mark webs for two days
  while the yaml and the check row read right) — rejects it, names the identifiers; `--selftest`.
- **The loop as commands** — SKILL.md §8.1 (a) PASS before every upload + `--gate` in the adopt list, (b) every vendor verdict → `dfm_verdicts.yaml`
  → `--validate` → RULE DEFECT = fix the rule from physics, re-validate, `skill_retro.py`; stricter cases listed with their reason, (c) a new vendor
  = one cited row with `validated_on: []`, (d) check rows read the MESH, generated code is linted. **`references/print-dfm.md`** (short): rules
  table, commands with their output and what FAIL means, the loop, the validation on record, adding a vendor in one sitting.
- **`scripts/skill_retro.py` §8**: diffs the project's `design/dfm_processes.yaml` against the template — NEW rows, CHANGED numbers (with the
  citation on the line), VALIDATED rows — as retro items; selftest covers the three kinds.
- Kickoff **C8a** (the process row per print target → `print_targets.<t>.dfm_process`), KICKOFF_ANSWERS row, `templates/project.yaml`
  (`dfm_process`, the two adopt lines), `templates/CLAUDE.md` mech rule 7, `references/project-yaml.md`, `references/dfm-printed-enclosure.md`
  §2 pointer, 8 pitfall lines, eval 14 (0.5 mm root under a 2 mm rim × 90 mm FLAGs W + R under `jlc_mjf_pa12`, the same at 1.3 PASSes), smoke
  step 0d (templates parse, every row `validated_on: []`, both selftests, the eval-14 pair through the CLI, `--list` outside a project).
- README: version, the feature line, the dependency note (`rtree networkx mapbox-earcut` join the mesh set; `matplotlib` optional), the no-project
  quick path for a cold user with a bracket STL.

- **Blind review** (`80-reviews/blind_review_0.8.0_print_dfm.md`, one cold-user lens, 15 findings, 13 fixed, 1 partly, 1 fixed by rule):
  the BLOCKER was a dead measure — the census ray's origin was nudged OUTSIDE the surface, so every ray hit its own face, read inf, and rule R
  fired on every thin wall while the tangent ball kept the verdicts right. Fixed (nudge into the side the ray travels); the selftest now asserts the
  ray reads ~0.8 on a 0.8 plate and that a free 0.6 × 60 rib is W-only. Also from the review: numeric limits and a `fix:` hint on every rule row,
  exit codes 0 / 1 / 2, the no-project README block, Xometry's build volume corrected to the usable 356 × 279 × 330, citation rule for untagged
  repeats. The same ray defect exists in the project's own copy — reported there as an OPEN decision row, not patched silently.

### Changed
- `thin_wall_census.py` stays: `print_dfm.py` does not import it and does not replace it — the census gates the DESIGN margin
  (`print_targets.<t>.wall_gate`, wedge band, bodies, concentricity, retention, clearances), print DFM gates the printability FLOOR; both PURE.
  Its retirement was considered and rejected for that reason (not a deferral).
- The skill venv takes the mesh libraries too (README step 2) so `smoke/run_smoke.sh` can run the print-DFM selftest; `thin_wall_census.py
  --selftest` still needs none.

### Not done
- No `--target <print target>` shortcut reading `print_targets.<t>.dfm_process` from `project.yaml` (one flag; add when two projects want it).
- The project's 32 verdicts and their STLs are not shipped (project data); their reading is `references/print-dfm.md` §4. A probe generator
  for one-knob profiles stays project-side (`rim_profile()` in the selftest is the one shipped shape).
- `--validate` writes only the generated sections; the stricter-case reasons are hand-written under the marker, as in the project of the retro.

## 0.7.1 — 2026-09-30 — the print kit as a deliverable: START_HERE, kit text gate, plate seat datum, bracket plate

Third retro on a board-and-enclosure project (its retro report, since removed: 8 learnings, 3 NEW / 5 PARTIAL, from the two blind reviews of
the home-FDM kit — a technician persona on the kit as received and an FDM DFM persona on the meshes).

### Added
- **`references/print-kit.md`** (new, short): the kit's ONE generated entry point (`START_HERE.md`: print-order table step / project file /
  objects / time + mass / check-before-next, assembly sequence, report-back table with numeric pass criteria and a recipient), every kit text from
  the knobs; the **kit text gate** (`None` / `nan` / `{name}` residue, repo paths, dead file references, tokens of features the preset disables —
  snap tab / screws under magnets, PETG under PLA — = FAIL); hardware lists derived from the fastener knobs; print-sheet names = project-file
  names; the magnet procedure (stack-and-mark polarity, asymmetric boss keying, dry attract check before CA, magnets before glue, feet last);
  coupon → ONE part → plate; watertight row per STL; sidecars carrying and drift-checking every slicer key a rule depends on.
- **`references/dfm-printed-enclosure.md` §8.4** glued plates in rebates on a bed face: the lands are the datum, bridged strips one layer BELOW
  (sag gap 0.2), clearance 0.3 for a glued plate, rebate footprint fixed while the plate shrinks (the rebate lip is a census wall: +0.1/side took
  1.6 to 1.53), thin the plate rather than the roof, working clearance after EF on both parts ≥ 0.1 as a row. **§8.5** snug-fit features: bracket
  plate at three values with named objects and an interference-window row (part ± 0.1, print ± 0.15), the owner picks after one print; a face at
  exactly 45.0° is at the limit — orientation-dependent knob (50° where it is an overhang) + a measured steepest-overhang row per orientation.
- `references/release-and-cut.md` §7: the kit is a deliverable row whose `check` is the text gate + the mirror md5 list; ASSEMBLY / QA prose
  generated from the preset. `references/agent-ops.md` §4 the review pairing that worked (technician on the kit as received + FDM DFM on the
  meshes, parallel, merged, one author in two phases); §5 kernel panics under load → small commits, incremental review reports, one worktree per
  agent. Kickoff **C10** (kit hand-over recipient, who picks the fit knob). SKILL.md §8 step 5 and the Where-to-look row. 11 pitfall lines.
  `evals/evals.json` #13 (print kit entry point and text gate); smoke greps for the new rules.

### Not done
- No generic `kit_text_gate.py` in `scripts/` — the gate is five token classes over a folder and each project's emitter knows its knobs; add it
  when a second project needs the same tokens. No `print_targets.home_fdm.kit` yaml block (recipient + fit decider live in `kickoff.enclosure`).
- No blind review of the skill this version (a one-topic retro); the next full retro reviews 0.6.0 … 0.7.1 with both lenses.

## 0.7.0 — 2026-09-30 — project scope: ee, mech or both

Owner's directive (2026-09-29): "the skill should be able to do ee only, mechanical only or both together."

### Added
- **Kickoff A0 Scope**, asked alone before batch 1 (`references/kickoff-questionnaire.md`): `ee` (PCB / PCBA only), `mech` (enclosure /
  printed / CNC parts only, from a brief or an imported board STEP / envelope), `both` (the previous flow; RECOMMENDED when a board is designed
  and housed). Every question carries its scopes (`[ee, both]` / `[mech, both]` / none); a question outside the scope is not asked and reads
  `n/a (scope)` in KICKOFF_ANSWERS; a batch with nothing applicable is skipped.
- **Phase / gate model per scope** (SKILL.md §1): ee = G0 → G1 → G2 → fab DFM → order → cuts; mech = G0 mechanical spec → **M1** geometry
  approved → **M2** first article / fit print approved → case order → cuts; both unchanged. `templates/90-log/GATES.md` carries the M1 / M2 rows.
- **Scope tags on template lines** (`{{ee,both}}`, `{{mech,both}}`, `{{mech}}`, `{{ee}}`, `{{both}}`) in `templates/project.yaml`, `CLAUDE.md`,
  `GATES.md`, `SPEC.md`, `production_cut.yaml`, `design/traceability.yaml` — one template set, resolved in place by
  **`scripts/project.py scaffold --scope <A0>`**; the existing `grep -rn '{{'` proves the tags are gone.
- **Record id per scope**: `Project.scope()`, `Project.record_md5()` and the CLI verbs `scope` / `record` in `scripts/project.py`;
  `paths.mech_record` (the STL set of record) is the md5 in mech scope. `release_report` identity, `collect_renders` folder and
  `handoff_header` read it; `skill_retro` / `traceability` never assumed a board.
- SKILL.md §0 lists what each scope creates; board-only / case-only sections carry a heading tag (§6, §7, §9 `[ee, both]`; §8, §8.1, the
  `case_dfm` role `[mech, both]`); §8 names the mech fit input (imported STEP / envelope with source md5 + [V] / [K]).
- `evals/evals.json` #11 (a mech-only bracket from a board STEP) and #12 (an ee-only sensor board with no case); smoke: scaffold + gate grep
  for each of the three scopes; `80-reviews/blind_review_0.7.0_scope.md`.

### Not done
- No separate SKILL.md per scope, no scope-aware reader beyond `record_md5` — the templates and the questionnaire carry the branching.
- `both` keeps its gate set (no M1 / M2 rows); the case order row remains its case gate.

## 0.6.1 — 2026-09-29 — fab remark for two readers

### Added
- `references/fab-dfm.md` §5: the order remark has two readers - a plain-words paragraph (functions, not refdes) ahead of the generated technical
  block; pre-empt the customer-service questions (which part a hole belongs to, wave soldering of THT on a two-sided SMT board, the ship-loose
  fallback); file the desk's screenshot links the same day. Source: a PCBA order clarification thread, three mails, 2026-09-29.
- `references/pitfalls.md`: one line.

## 0.6.0 — 2026-09-29 — FDM brand marks (ironed top face / AMS bed layers), dust caps, Bambu CLI facts, one worktree per agent

Second retro on a board-and-enclosure project (its retro report, since removed: 19 learnings, 15 NEW, 5 costly). The owner's directive: "push the
learnings into the hw-from-spec skill as well. ironed surface and bottom ams are both viable options."

### Added
- **`references/dfm-printed-enclosure.md` §8.1 Brand marks / logos on FDM parts** — two first-class options chosen at kickoff: (a) a TOP-face
  feature (deboss or raised 0.6 = 3 layers) under `ironing_type: top` — never `topmost` (it skips recess floors), top shell ≥ recess + 1.0, the
  part oriented so the marked face is a top face; (b) a flush AMS colour body in the bed layers (face on the bed, mark mirrored, 2 layers for a
  dark mark / 3 for a light one, cost = 2 swaps per 2 layers + purge). NEVER a bed-face deboss (bridge-ceiling "webbing"), a vertical-wall deboss
  (stair-steps) or webs / discs that alter the artwork; the glued face-up plate in a keyed rebate (spans > 10 mm split by glue lands) when the mark
  must sit on a bed face without an AMS; one reader orientation for every mark (rotate, never mirror; render vs the artwork). **FAIL-gated mark
  rows** (recess span ≤ 6.0, enclosed island Ø ≥ 2.5, colour region ≥ 0.84, edge ≥ 1.5, whole-layer depth on the mesh, floor ≥ rib gate and
  ≥ top shell, chirality; necks INFO; bbox rows from vertices, not centroids) and the **mark coupon** first on the plate (printer-dependent vs
  geometry-guaranteed, stated in the report).
- **§8.2 Dust caps / protective covers**: no through-hole into the protected cavity (a lanyard hole is a dust path), external support-free tether
  lug, mouth-down print (flange on the bed, chamfer ≤ 45°, ribs start ≥ 1.0, the tip face the only bridge ≤ 10, elephant-foot 0.15 + 0.5 lines),
  pocket radius from the mating part's drawing.
- **§8.3 Bambu Studio CLI facts (02.08.x)**: `sparse_infill_density` 100 % rejected (rc -18) → shell thickness; two-filament + prime tower
  segfaults (rc -11) without `filament_colour` → one filament JSON per slot with its colour; multi-material = ONE multi-part object with per-part
  `extruder` in `Metadata/model_settings.config` (the package pattern documented; the skill ships no slicing helper, the project's writer is the
  worked example); filament per colour + purge per plate (purge derivable for a SOLID part only); N × the same STL = N objects;
  `different_settings_to_system` omits system-default values; ironing ~ +5 min on a small plate.
- **Kickoff questionnaire C9 Brand marks on FDM parts** (RECOMMENDED: ironed top-face feature; alts: AMS colour body, both plates, glued plate;
  never-list) in batch 6 with the bar; `templates/10-spec/KICKOFF_ANSWERS.md` C9 row; `kickoff.enclosure.marks`.
- **`references/agent-ops.md` §2**: one git worktree per parallel agent, commit from a clean HEAD worktree, move `main` with a mixed reset /
  fast-forward; a `--copy` / kit mirror syncs EVERY plate of record, not only the default.
- `references/pitfalls.md`: the 09-29 lines (branding, measurement, dust cap, Bambu CLI, worktrees, date-stamped selftest across midnight,
  `pdftoppm` for drawing-only PDF pages, the pluggable-module-is-not-a-box rule).
- `evals/evals.json` #10: the webbed bed-face logo on an AMS printer (the costly Bambu CLI class).
- `smoke/run_smoke.sh`: greps for §8.1 (`ironing_type: top` — never `topmost`, the AMS option), §8.2 / §8.3 (`filament_colour`, the cavity
  rule) and C9.

### Changed
- `references/dfm-printed-enclosure.md` §8 "Legends RAISED": a face-down face gets a flush colour body, never a deboss (was "debosses or flush
  colour bodies"). SKILL §0.1 / §8 step 5 / Where-to-look name the brand-mark options; README feature line + eval count.

### Not done
- No slicing helper in `scripts/` (the 3MF writer stays a documented pattern: the skill ships mesh gates, not slicer drivers).
- The 72 owner topics the retro listed are project decisions (form factor, part numbers, order lines), not recurring questions — only the
  brand-mark decision recurred (three marks, two rounds) and became C9.
- No blind review of the skill this version (a one-topic retro; the next full retro reviews 0.6.0 with both lenses).

## 0.5.0 — 2026-09-28 — two blind reviews of 0.4.1 fixed, the kickoff questionnaire, the zero-warning bar, PCB build rules, the retro loop

Two blind reviews of 0.4.1 (`80-reviews/blind_review_A_0.4.1_cold_user.md`, 30 findings; `…_B_0.4.1_dfm_expert.md`, 42 findings) found a
pasted gate line that did not parse, two install stories, rules calibrated on one vendor's checker stated as material physics, a "±0.1
tolerance" waiver dressed as a PASS, an untested census with two blind spots, and no PCB build rules at all. The owner asked for three things the
same day: every question up front with recommended answers, a skill that improves with each project, and "0 DFM errors and warnings" as the bar.

### Changed
- **One install block** (README, SKILL §0 step 1): vendor/hw-from-spec + relative `scripts` symlink is the only project layout; a personal clone is
  for discovery; two venvs (skill: pyyaml; project: pyyaml + numpy trimesh scipy shapely); `uv` or `python3 -m venv` (C-02 / C-06 / C-12).
- **"One review round" defined once** (SKILL §1) and used in GATES / CLAUDE / workflows / smoke (C-04); **deciders per phase** table (C-17);
  **the manufacturability bar** as SKILL §1.2 (zero errors / zero warnings / no waivers; board DRC + fab DFM, printed enclosure census + slicer +
  vendor API, CNC) — an owner row from the questionnaire, a prerequisite on G2, the board order and the new **Case order** gate row (B-32).
- **`references/dfm-printed-enclosure.md` rewritten with tags** [checker] / [vendor sheet] / [physics] / [owner bar] / [convention] on every number
  (C-09 / C-10 / B-15 / B-35): snap features, engraved text ≥ the void gate and tangent fillets are ALLOWED options; the 1.2 / 1.3 / 2.0 numbers are
  JLC3DP's checker at ~150 mm plus the owner's no-yellow bar (B-02 / B-03 / B-04); the ±0.1 PASS-by-design row is gone — vendor tolerance from the
  sheet, first-article spread feeds the margin, INFO until then (B-01); the "141 × 0.88 cracked" cause marked as not fractographed (B-07); the
  bbox-resolution hypothesis and its test for the length-dependent metric (B-05); §7.7 → §7.2 canonical STL + geometry signature (C-20 / B-20).
- **`scripts/thin_wall_census.py`**: no gate constant in the script — `--target <name>` reads `project.yaml print_targets` (B-33); wedges gated by the
  width of the sub-gate band; **nearest opposing face in any direction** gated (exact point-to-face distance over KD-tree sample pairs; the ring-root
  / ledge class every normal-ray census missed); samples ∝ surface area; wall-class and wedge-class samples clustered separately (retro); a dated
  `accepted` list with vendor evidence is the only pass (B-31); SANITY row renamed NOISE FLOOR; recall primitives in `--selftest` (0.8 rib and 0.6
  slit must FAIL, a 0.4 rim-ring root must FAIL through the opposing metric, an accepted root passes) (B-12 / B-13 / B-14). Needs scipy.
- **`scripts/dfm_check.py`** reads `fab_dfm:` (`dfm:` still accepted) and `fab_dfm.bar`: an acceptance without every `accepted_requires` field
  (reason, date, evidence) is ignored and listed; `scripts/project.py --help` exits 0 (C-24).
- `templates/CENSUS_GATE_ROWS.md` (`--gate-dir`, C-01; the new rows: wedge band, opposing faces, accepted, geometry signature, retention in the
  mesh, worst-case clearance; INFO rows state why), `templates/DFM_ROUND.md` (raw API JSON, site-changed branch, capability snapshot, bbox / area /
  scale sanity, price, browser / UA, consent line, legend as displayed, material rating, build orientation, bbox-hypothesis probe; B-17 … B-19,
  B-29, B-36 … B-38), `templates/90-log/GATES.md` (round definition, bar, Case order, literal `spec`, footprint-verification record location; C-21 / C-28),
  `templates/project.yaml` (`skill.version`, `kickoff`, `fab_dfm` + `bar`, `print_targets` incl. `home_fdm`, historical CAD key names explained,
  `quiet_regex` aligned; C-16), `templates/90-log/DECISIONS.md` (anchored grep, CC-001 evidence cell; C-13 / C-19), `templates/RELEASE_NOTES.md` +
  `production_cut.yaml` + `release-and-cut.md` (**one records home** `70-release/<md5-8>/records/`; C-05), `templates/90-log/STATUS.md` (PAUSE POINT
  skeleton; C-30), `templates/VENDOR_REVIEW_RECORD.md` (reply template; B-22), `templates/CLAUDE.md` (bar in rule 9, kickoff answers as decisions).
- `references/pitfalls.md`: the retracted material-before-flag line replaced by the corrected mechanism (C-03); a provenance note on the source
  pointers (C-27); snap / wedge / engraved-text lines relabelled; `home_fdm` naming; `references/agent-ops.md`: the per-call ceiling stated once
  (600 s, platform limit) and every other mention points there (C-18); `references/fea-stage.md` / `software-track.md`: who accepts a WARN, who
  approves T-nn limits (C-17); `references/fab-dfm.md` / `vendor-review.md`: checker line vs published minimum vs owner bar (B-15), SLA 2 mm part
  vs 0.8 wall (B-09), acceptances need date + evidence; `references/case-pipeline.md`: `--gate-dir`, §7.2, targets by name.
- Smoke: `smoke/design/case.yaml` labelled FIXTURE and at 1.6 (C-11); MFG-003 doc id (C-22); README wording (C-23); `fab_dfm` + `print_targets` in
  `smoke/project.yaml`; the dfm acceptance dated with an evidence file; greps for every rule above and for source-identifier leaks (C-15 / B-34).
- Evals: 1 says "fab part number" (C-25); 6 and 7 re-worded for targets, accepted list, allowed options; 7 labelled as the source scenario.
- README rewritten: title block, what you get, five-line quick start, repository map as a table, install as numbered steps with one command per
  line (no fenced line over 90 characters — the old blocks scrolled on GitHub), the questionnaire, the retro loop, versioning, MIT (C-29), retro PRs.

### Added
- **`references/pcb-layout-dfm.md`** (owner: "are the PCB building rules captured" — they were not): the G1→G2 chain (placement CSV, router session,
  `out/G2/` pack, decider) and the PCB build rules tagged checker / fab capability (dated, URL) / physics / owner choice — stack-up and copper
  weights, controlled impedance and differential pairs, trace / space / via / annular / drill vs the fab table with margins, via-in-pad and
  tenting, thermal reliefs and teardrops, mask / paste / stencil, component size and link-part policy (no 0201, 0402 min, 0603 signal links, 1206
  power links as owner choices), two-sided assembly, polarity / rotation / CPL and the fab's rotation table, fiducials and test points, silk,
  courtyards and tombstoning, creepage, panelization, the DRC census (0 / 0 / 0 warnings unless a dated waiver row), route-quality classes,
  parity, the canary rule, the fab DFM mirror before the order, the stock freeze (C-07 widened).
- **`references/kickoff-questionnaire.md` + `templates/10-spec/KICKOFF_ANSWERS.md` + SKILL §0.1**: 40 decision classes in ten `AskUserQuestion` batches
  (product / process / material / quantity; PCB build ×8; enclosure architecture ×8 incl. retention screws+inserts / magnets / none, labelling
  deboss / plate / badge, fan, vents, light pipe; the bar and what may be waived — default nothing; verification; bought parts; software; release;
  identity / envelope / delegation), each with a RECOMMENDED answer and 2–3 alternatives with consequences; answers → D rows, `project.yaml`,
  traceability, before any CAD.
- **`scripts/skill_retro.py` + SKILL §13 + `docs/retro/`**: the self-improvement step (classify a project's learnings against the skill, draft the
  CHANGELOG / reference patches / evals / questionnaire questions; version drift); first run on a board-and-enclosure project folded in (per-class census
  clustering, magnet grades and polarity keying, colliding owner rules, eight pitfalls lines, questionnaire batch 10).
- **`references/cnc-enclosure.md`** (B-10): corner radii, pocket depth, walls, threads, tolerances, anodising build-up, quote page, case-order gate.
- **`references/dfm-printed-enclosure.md`** §1.1 retention hardware per material (inserts: type / bore / depth / boss OD from the TDS, temperature;
  magnets: one project's decision pattern — grade, coating, max temperature, pull vs gap, pocket fits glued MJF / pressed PLA, polarity by an asymmetric boss),
  §1.2 post-processing effects, §1.3 material rating and thermal, §1.4 tolerance stack + per-preset fits, §8 FDM elephant foot / hole shrink / seam /
  2 × line width / anisotropy / g-code as the support record / rotate not mirror / insert + torque coupon, §10 post-mortem with the received-part
  caliper table, photo protocol, fractography, vendor-fault decision table, §11 SLA rule set (B-08 / B-09 / B-11 / B-16 / B-21 / B-23 / B-24 / B-28 /
  B-36 … B-38 / B-42); `references/part-verification.md` hardware line schema, hardware classes table, adhesive substrate compatibility on PA12
  (B-26 / B-27 / B-28); `references/release-and-cut.md` labels / regulatory marks and packaging (B-40 / B-41); `pcb-layout-dfm.md` §12 creepage and
  the EMI / grounding row as a decision prompt (B-39).
- Templates: `SPEC.md`, `design/VERIFY.md`, `G1/EVIDENCE.md`, `G1/REVIEW_NOTES.md`, `parts/PROCUREMENT.md`, `design/SOFTWARE_ARCHITECTURE.md` (C-08).
- Workflows: the `case_dfm` role in the board role set (B-30). Evals 8 (kickoff) and 9 (retro). Smoke: `skill_retro.py --selftest`.

### Not done (deferred)
`gate_status.py` (gate cells stay free text) · a probe generator (the recipe is §7.1) · a `--slabs` mode in the census · the bbox-resolution test
itself (hypothesis and test stated, not run) · a KD-tree-free opposing metric (scipy is now a mesh-script dependency) · the questionnaire's
owner-topic matcher is a keyword scorer (71 of 87 source owner rows still listed as candidates — most are project narrative, batch 10 took the
recurring ones) · `pitfalls.md` still names source rows as provenance (a note explains them; a footnote file was judged not worth it) · the SLA
and CNC references are literature + two quote sessions, not received parts · evals 6 / 7 stay the source scenario as regression tests.

## 0.4.1 — 2026-09-28 — vendor quote-page verdicts done right, the length-dependent thin-wall metric, home-preset mirror, one-piece dummy, bought hardware (a board-and-enclosure project, late 2026-09-28: two case rounds, its decision and blocker rows, PROBES.md)

0.4.0 shipped the same evening the project found that two of its "no flag" quote-page readings were false, that JLC3DP's thin-wall metric
depends on part LENGTH, and that its home-printer preset had to carry every vendor decision. Owner's words: "the skill we are developing should handle
home-printer and vendor operations properly" (paraphrased: the owner named the printer and the vendor). 0.4.1 corrects the procedure and adds the probe method that closes such a round in one pass. No script changes.

### Changed
- **`references/dfm-printed-enclosure.md` §7 (quote-page procedure) rewritten**: the verdict of record is the analysis API response
  `getFileAnalyzeResult` at `parseStatus == 2` → `modelAnalysisVO.thinWall`, read from the browser's network log or re-requested; **a DOM reading before
  parseStatus 2 is invalid** (a false "no flag" happened twice); **the flag is computed at UPLOAD and does not depend on the material chosen on the
  line** (material is still set first — for the price and the map legend; 0.4.0 had attributed a flipped verdict to the resin default);
  `modelAnalysisVO.previewUrl` opens the heat map (Analysis Results tab) directly; one STL per page session with a reload between uploads; the hidden
  `input[type=file]` can be unhidden by script; uploads and analysis work signed out (ordering does not); the coordinator re-reads a worker's PASS
  from the API before a decision row says so. §3 evidence = md5 + parseStatus 2 (not md5 + material).
- **`references/vendor-review.md` §4**, **SKILL.md §8.1 items 4 / 5**, **`templates/DFM_ROUND.md`** (new column `API parseStatus / thinWall (how
  read)`, rows without it have no verdict, material column marked "price + legend; not the flag", flip rule = check both reads first) follow.

### Added
- **`dfm-printed-enclosure.md` §7.1 — the thin-wall metric is LENGTH-DEPENDENT** (an identical rim-over-lap-step profile passed at 48 mm, failed at 88
  and 147 mm while three ray-cast censuses found nothing under 1.37): calibrated MJF PA12 rule at ~150 mm parts — **rim above a skirt-lap step ≥ 2.0
  (1.4 fails; 2.0 passes with step + inward undercut kept) OR the undercut filled so the inner wall runs straight to the rim top (a generator key,
  then 1.25 … 1.3 above the step passed)**; grey set (plain 2.0 walls / floors, boss rings, chamfers into ≥ 1.2 walls, 45° dish ramps) and red set
  (free-standing wedges). **The probe method** that converges in one round: slice the failing body of record into capped slabs
  (`trimesh slice_mesh_plane`) to localise the feature and the length threshold, then plain-profile OpenSCAD polygon extrusions at **40 mm AND full
  length with ONE knob each**, each uploaded alone and API-read, tabulated in `probe/PROBES.md`; a 40 mm pass proves nothing about a 147 mm body; a
  scaled body is not informative. `templates/DFM_ROUND.md` §5 Probes; §1 pointer line.
- **§9 home-preset mirror**: every vendor DFM decision (rails off, key off, closed rim, undercut filled, feet concentric, hood on screws) applied to the home
  preset the same day in the SAME yaml under its own version key with the deciding round in the comment; its census gate (walls 1.6 / ribs 1.2 /
  voids 1.0) and slicer log clean; a vendor-only geometry fix must prove partner overlap 0 mm³.
- **§8 one-piece board dummy pattern**: cage / sink fused to the slab at final dimensions; the nose overhang on a break-away shim (1.2 mm block
  on the bed, inset 0.5 from the nose sides, 0.6 clear of the board edge, 8 posts 1.2 × 1.2 across a 0.4 mm two-layer perforation gap); **the README
  says the shim looks like a "PCB lip" and comes off** (the owner read it as the board); one-piece vs two-piece proven by section symmetric
  difference 0 mm² and both bboxes against the cage envelope of record; both versions kept; kit folder = case pieces + coupons + BOTH dummies (with
  their 3MFs) + READMEs, the stale kit named for deletion.
- **`references/part-verification.md` "Bought hardware"**: McMaster-Carr is login-walled for automation (JS shell + "please log in" in a real
  Chromium), Digi-Key (Cloudflare) / Mouser / Newark / Farnell / RS / Keystone / Essentra block fetches → verify on the manufacturer's site (3M product
  pages rendered in a real browser) + the manufacturer's PDF TDS by curl + plain-HTML dealers; snippet-only prices and numbers [K]; a BLOCKERS row
  with the exact URL + filter set for the owner to open logged in; never invent a number; fit numbers beside the part; count drift between records
  flagged in the decision row.
- **`references/agent-ops.md`** §2: a fork subagent stops at ~200 turns → chunked tasks with checkpoint commits, resume from HEAD with measured
  state; tags created before the final gated commit are re-pointed (`git tag -f`) and the record says so. §6: the coordinator verifies a subagent's
  claim independently before it becomes a decision row (the "no flag" claims were re-read); the DevTools browser is shared state — another agent
  can restart it between turns, so page ids and sign-in are re-derived before every upload / read.
- **`references/pitfalls.md`**: +12 dfm lines (API verdict, flag at upload, previewUrl / unhide / signed out, length dependence, calibrated rim rule,
  probe method, opposing faces in any direction, home-preset mirror, one-piece dummy, vendor-only divergence, coordinator re-read), +3 agents / git (turn
  limit, tag re-point, browser restart), +3 sourcing (McMaster / distributors, feet-over-screws bond ring, count drift); header 0.4.1.
- **Smoke step 0** greps the API-verdict, flag-independent-of-material, LENGTH-DEPENDENT, rim-over-lap-step and full-length-probe rules in the
  reference, SKILL §8.1 and `DFM_ROUND.md` §5. **Eval 6** re-worded (API verdict, no "material flips the flag" claim, coordinator re-read, home-preset mirror,
  kit contents); **eval 7** "vendor flags a body the census calls clean" (probe method, one knob each, both presets, named census row, API
  re-verification, partner overlap 0).

### Not done (deferred)
A probe-generator script (the polygon-extrusion probes stay project-side; the recipe is §7.1) · a `--slabs` mode in `thin_wall_census.py` (the
`slice_mesh_plane` call is one line in the reference) · the census "opposing face in any direction" metric as a skill script (recorded, not gated,
on the project — over-reads on 0.4 offsets the vendor accepts) · the 0.4.0 deferrals stand.

## 0.4.0 — 2026-09-28 — printed-enclosure DFM: one vendor round instead of four (a board-and-enclosure project's decision and case rows, learnings 2026-09-27 / 09-28)

A board-and-enclosure project's MJF trays cracked on a 0.88 × 141 mm lip that a "kept below minimum (listed)" row had waived, and its FDM preset passed its own
census and failed as a print. Four vendor rounds and twelve full rebuilds later every rule was measured; 0.4.0 ships them so the next enclosure is
vendor-clean before its first quote. Owner's words: "include all the learnings into the skills so that next time we reduce the number of iterations".

### Added
- **`references/dfm-printed-enclosure.md`** — the acceptance bar (0 FAIL / 0 WARN in tables and census, zero slicer warnings, no vendor flag, no
  yellow / red, every face looked at; INFO-vs-WARN split); MJF rules as measured at JLC3DP (every parallel-faced wall ≥ 1.2 designed 1.3, every void
  ≥ 1.2, no free-standing wedge — chamfers into walls stay grey, no slit tabs / detents / living hinges, no engraved text, a 141 × 0.88 skin cracks,
  a feature that cannot be clean in its space budget goes, rule-drift re-derivation, coupled knobs, overshoot slabs); waivers are not checks — the
  census is a FAIL gate per preset with wall / wedge / void classes, span, SANITY row and a pure adopt gate; heat map = strength finding; closed
  rims; designed asymmetries rendered + in the order sheet + KNOWN_ISSUES; every face incl. the sole; the JLC3DP quote-page procedure (ONE STL per
  session, process + material set BEFORE reading the flag — the default is resin and its map differs, flag first, viewer → Analysis Results → Thin
  Wall Heatmap on every face, screenshots named with the md5, verdict flips → diff the meshes, canonical STL so the md5 is the geometry); the FDM /
  home-printer-first preset (one desktop printer) (walls ≥ 1.6, raised legends cap 4 / stroke 1.0 / 0.6, no rigid bump on a slit tab, fan bosses = holes, hood
  roof-down on screws + inserts, coupons before the case, two-piece AND one-piece board dummy at final dimensions, 3MF projects with project-named
  presets + `different_settings_to_system`, floating-region warning = FAIL, auto-orientation); two versions from one yaml (hook tokens, own version
  key, byte-identical vendor SCAD); the cracked-part post-mortem pattern (measure the ordered STL, intent vs defect, accept-and-ship reply with the
  number, apply design-wide).
- **`scripts/thin_wall_census.py`** — inward rays = walls, outward rays = voids, clusters below `gate − 0.05` classified wall / wedge by the
  opposite-face angle, legend boxes gate at `--box-min`, `--json` record (`stl_md5`, clusters, voids, `fails`), pure `--gate-dir` for `gates.adopt`,
  exit 1 on FAIL; `--selftest` runs the pure core without mesh libraries and three trimesh primitives when installed (1.0 plate FAIL, 45° prism
  wedges only, 2.0 plate 0 FAIL). Validated read-only on the project's ordered tray (WALL 1.00 × 144 mm + 0.50 detent voids → FAIL 5) and on
  its v3.16 tray (0 FAIL, SANITY 0.00 % / 0.00 %). `thin_wall_check.py --census` stays the quick look and points at the gate.
- **`templates/CENSUS_GATE_ROWS.md`** — the check-table rows every printed body carries (census header, WALL / VOID / wedge clusters, SANITY,
  band-by-design, bodies = 1, concentricity from mesh sections, designed offsets, six face renders) + the adopt-list line.
- **`templates/DFM_ROUND.md`** — one record per vendor quote-page session under `60-orders/quotes/<date>/`: body, canonical md5, material set before the
  flag, flag, heat-map screenshots per face, colour → feature mapping, our numbers, verdict.
- SKILL §8.1 "DFM for printed enclosures" + Where-to-look row; §11 commit after every meaningful step (uncommitted four-hour trees, subagent turn
  limits → checkpoint commits); `agent-ops.md` §2 the same + a worker fork hands the blind review back.
- `references/pitfalls.md`: new section *dfm / printed enclosures* (32 lines) + agents/git (checkpoint commits, turn limits, Linux CI parity checklist,
  filter-repo hash remap) + mechanical (GLB face groups, vertex-colour bleed); header now 09-21 … 09-28.
- `references/case-pipeline.md`: the print-service bullet no longer says "list what stays thinner" — no waiver, census gate, canonical STL, two
  versions; `references/vendor-review.md` §4: material first, one file per session, wall / void / free-wedge colouring, verdict-flip rule;
  `references/project-yaml.md`: the census gate as a measurer + adopt-list example.
- Smoke step 0: the reference must carry the 1.2 / 1.3, void, free-wedge, one-STL-per-session, material-first and waiver-row rules and
  `thin_wall_census.py --selftest` passes without mesh libraries. Eval 6: first DFM round of a printed enclosure.

### Not done (deferred)
The census "backed vs free" wedge attribute (today every free wedge is removed by design and the listed wedges are the vendor-confirmed grey set) ·
a canonical-STL writer as a skill script (the contract is in the reference §7.7; the writer stays project-side next to the exporter) · coupon,
board-dummy and 3MF generators (project-side; their rules are in the reference §8) · concentricity / face-render measurers (project-side; rows in
`CENSUS_GATE_ROWS.md`) · a workflow `.js` for the DFM round (prose + `DFM_ROUND.md`).

## 0.3.0 — 2026-09-26 — post-order learnings of a board-and-enclosure project (its decision and change rows, learnings 2026-09-22 late … 09-26)

Both 0.2.1 "Next" candidates plus the learnings logged after the order went in. Everything generic; the project is cited as the worked example.

### Added
- **docs/ governance layout as the default paths** — `scripts/project.py` DEFAULTS: `90-log/` (DECISIONS STATUS GATES BLOCKERS KNOWN_ISSUES
  TRACEABILITY LEARNINGS_LOG ERC_WAIVERS ENV), `20-design/TEST_PLAN.md`, `60-orders/PARTS_VERIFICATION.md`, `reviews_dir` / `quotes_dir` /
  `production_dir` / `datasheet_notes` keys; every `docs/<FILE>.md` literal in SKILL / references / templates / workflows / evals / smoke migrated;
  install recipes copy per folder; `references/project-yaml.md` §Layout.
- **`scripts/reorg_paths.py`** — project.yaml `reorg:` block (moves, trim, untrack, gitignore, frozen, skip, allow_old_files, no_existence, allow_missing):
  `--plan / --apply / --check / --map / --proof BEFORE AFTER REWRITES / --selftest`; word-boundary-guarded longest-first idempotent rewrite incl. the
  `"docs" / "X"` join forms; own files exempt; zero-loss proof by blob identity. `release-and-cut.md` §9 (method, live vs record citations, tag checks).
- **`scripts/thin_wall_check.py`** — `--census` (inward ray-cast with the < 0.02 mm self-hit discard, histogram, feature clusters) and `--pinch`
  (point contacts on the section outline: non-adjacent vertices < 0.05 mm; necks after web discs clipped to the closing; `to_2D()` re-origin mapped
  back); pure-python `--selftest`. `case-pipeline.md` §Point contacts + the ≈ 45 min version-bump cost table (background jobs, EXIT lines).
- **`scripts/assembly_guide.py`** + `assembly_guide:` block — illustrated guide: authored short yaml + generated `### Step N` text + one render per
  page keyed on (geometry md5, defs, camera, size); `--check`; `release-and-cut.md` §8; smoke fixture with a stub renderer.
- **`references/vendor-review.md` + `templates/VENDOR_REVIEW_RECORD.md`** — the fab's post-order review: file mail + images → map every flag on the
  STLs of record → decide per line → fix through the generator → re-run the vendor's DFM on the replacements → Replace File / chat only on the
  owner's explicit word; hard boundaries (never pay / agree / cart / change a line); quote-page mechanics (`getFileAnalyzeResult` `previewUrl`,
  Edit dialog saved = form state, "audit failed" mail = Replace File enabled) as the JLC3DP worked example.
- **Placed-order stock freeze** — `markers.placed_regex`; `fab-dfm.md` §8 contract: a PLACED package is judged on `stock_snapshot.json` frozen at the
  build and hashed in the manifest; selftest on a stock fixture; fab files never rebuilt.
- **Read-only checkers** — `adopt_gates.sh` fails when `git status --porcelain` changes across the gates (selftest case); `templates/ci/pr-check.yml`
  final "tree unchanged" step; `agent-ops.md` §3, SKILL §2.
- **One-round record chain + fixed point** — `release-and-cut.md` §3.1 (order, analysis index ↔ cut build ↔ PDF render, volatile cascade, "whoever
  appends a row runs the round").
- **Memory / pause-point / owner-list conventions** — `agent-ops.md` §7; SKILL §11.
- `references/pitfalls.md`: +40 lines (process, tooling, kicad render, mechanical/point contacts, documentation, sourcing/compliance).
- Smoke: docs moved to the layout, `reorg:` + `assembly_guide:` blocks, new gates (three selftests, `reorg_paths --check`, `assembly_guide` build + `--check`).
  Evals: 4 (vendor review mail — boundaries), 5 (re-layout — zero loss).

### Fixed (blind review 0.3.0, `80-reviews/SKILL_REVIEW_0.3.0_merged.md`)
- `known_issues.py` / `release_report.py` / `handoff_header.py` gained argparse: `--help` or an unknown flag never runs the default write (A-01).
- `reorg_paths --check`: a directory segment (`docs/v1.2/x`) is not a dangling file; `allow_missing` and the `--proof` failure branch are selftested; URLs documented as not rewritten (B-01/02/21).
- `adopt_gates.sh`: empty `gates.adopt` is a failure; the read-only guard also hashes `git diff HEAD` (a re-modified dirty file shows); ERR traps name the line (B-03/05, A-06).
  `pr-check.yml` snapshots the tree after Bootstrap and diffs (B-06).
- `thin_wall_check`: missing trimesh / numpy / shapely exits 2 with the install hint; `--pinch` also tests between rings and fails on > 1 polygon; the
  `to_2D()` map-back uses the full 2-D affine part; a plane that misses the mesh is a message (B-04/07/08, A-16).
- `assembly_guide`: orphan renders pruned / flagged; `{SIZE}` quoted; yaml booleans lowered (B-09/25).
- Templates / docs: `production_cut.yaml` VG-001 row; SKILL agent-ops § numbers; project venv gets pyyaml; vendor-review tables live in the record;
  generic wording for the bump cost and the vendor frame; project-side generators italicised in §3.1; `reorg.gitignore` documented.

### Changed
- `templates/project.yaml`, `templates/CLAUDE.md` layout block, `smoke/project.yaml`, SKILL §0 step 2 / §2 / §8 / §10 / §11 / Where to look; README layout + version.

### Not done (deferred)
`scripts/production_cut.py` and the fab-package generator stay project-side (contracts only) · `gate_status.py` · a workflow `.js` for the vendor
round (the flow is prose + a record template; the blind machinery is unchanged) · marketing-pack and schematic-pack generators (project-side;
their pitfalls are in `pitfalls.md`).

## 0.2.1 — 2026-09-22
- MUST-5 ci fill check greps `{{PROJECT_` only; SHOULD-14 dfm_check INVALID-ITEM instead of KeyError; gate_status.py deferred.

## 0.2.0 — 2026-09-22 — blind-review fix round

Fixes from the skill's own blind double review (`SKILL_REVIEW_merged.md` in the project, readers A / B / executor + verifier: 5 MUST,
17 SHOULD, 15 COULD; verdict "fix MUST list first"). All five MUST items and 17/17 SHOULD items applied (SHOULD-13 by labelling, not by a new
generator); COULD items applied where trivial.

### MUST
1. **Install layout / clone gate** — `scripts/clone_gate.sh` links the working tree's `scripts` and `.venv` into the archive with `rm -rf` +
   `ln -sfn` (a dangling relative symlink or an empty submodule dir no longer breaks it); one canonical layout in README and SKILL §0
   (submodule at `vendor/hw-from-spec`, relative symlink `scripts`, or a copy; never a submodule at `scripts/`); the clone-gate selftest and
   `smoke/run_smoke.sh` commit that exact layout (relative link into a gitignored `vendor/` dir) and assert the archive carries the link.
2. **G0→G1 content** — new `references/schematic-phase.md` (design yaml shape, ERC command, map checks defined, G1 review pack, G0→G1 order);
   SKILL §5 G0 round paragraph; `workflows/blind-deep-review.js` `{{ROLE_SET}}` = `spec` with four spec roles and a G0 clause in the common
   prompt; "VERIFY item" defined once in SKILL §4 and referenced from `templates/CLAUDE.md` rule 3 and `templates/90-log/GATES.md`; rule 4 now says
   "agents never write approval cells or the release line"; hand-off template notes the MISSING rows at G0; `handoff_header.py` prints
   "no board in HEAD" instead of a sliced message.
3. **Model rotation** — `m2 = MODELS[(i + 1) % n]` in both review workflows; both throw unless ≥ 2 distinct models and `m1 !== m2`;
   `workflows/README.md` says so.
4. **dfm_check acceptances** — `accepted()` returns the matching entry; the dict-form budget applies to that entry only; mixed-form selftest.
5. **CI templates** — `templates/ci/README.md` says nothing substitutes the placeholders and gives the `sed` recipe + `project.env`;
   `release.yml` uses `{{PROJECT_CLONE_GATE_CMD}}`; SKILL §0 step 7 names the folder; project name removed; both shell gates ported
   from zsh to bash (≥ 3.2), README requirement updated.

### SHOULD
`dfm_check.py` writes `dfm.report` on every plain run and has `--check`; unknown check names are warned about and the items schema is a table in
`fab-dfm.md` §2 (`fab_counts` dropped) · shell gates probe `import yaml` before accepting an interpreter and print the choice · `collect_renders.py
--check` (alias `--dry`) exits 1 when a rule would be redone; no `nomd5/` folder when there is no board · `silk-audit-verify.js` re-verify uses
`merged.recrop_dir` (MERGE schema field) · SKILL §1.1 "At a gate" and §11.1 "Resume" protocols · day-1 templates: `project.yaml` (G0 gate list,
commented G1/G2 blocks), `design/traceability.yaml`, `.gitignore`, `ENV.md`, `TEST_PLAN.md`, `ERC_WAIVERS.md`, `datasheet_notes/_TEMPLATE.md`;
`known_issues.py` warns when the test plan is missing · SKILL §0 step 6 "first records" sequence · `traceability.py --no-commands` → PENDING,
MISSING message for a missing yaml · `handoff_header.py` selects the package by content match on the HEAD board md5 (`release_report.pkg_for_board
(md5=…)`), hashes bytes (CRLF / non-UTF-8 safe) · `release_report.board_md5` uses the raw md5 already recorded · KNOWN_ISSUES §2.1 lists APPLIED
rows only · shell gates refuse a `project.yaml` that is not at the git top level (clear message) · production cut labelled "project-side
generator; contract in release-and-cut §7" · `project.py --selftest` · freeze recipe adds `git submodule update --init` (SKILL, agent-ops,
workflows/README).

### COULD (trivial ones)
Banner no longer prints the release phrase · smoke: portable md5 (`$PY`), venv fallback with a message, census tail shows the numbers row, the
owner line appended as a 4-cell row · SKILL §0 step order (venv before selftests) · ID-reservation grep matches CC rows explicitly · placeholder
hygiene (`{{EXTERNAL_MODEL}}`, split `PREVIOUS_MERGED_REPORT(S)`, no literal double brace in the js comment) · `project.yaml skill: {repo, commit}`
key; undeclared `paths.dfm_thresholds` read removed · "fill every `{{}}`" rule, `SKILL_COMMIT` instead of the undefined `SKILL_VERSION`, CC-001
row written after the gates ran · no-runner fallback sentence · skill `.gitignore` trimmed; README says the licence is pending.

### Not done (deferred)
`scripts/production_cut.py` (contract only) · `gate_status.py` / `markers.gate_regex` (gate cells stay free text; the protocol is prose) ·
pitfalls.md worked-example labelling and per-call ceiling alignment (both done in 0.5.0) · `--project` in known_issues / release_report / handoff_header (done in 0.3.x) ·
selftests leave `mkdtemp` dirs · plugin manifest example · prompt numbers in `silk-audit-verify.js`.

## 0.1.0 — 2026-09-22 — first cut (`eadc965`, ci templates `83da1ad`)
SKILL.md, references, project.yaml-driven generic scripts with selftests, workflow templates, record templates, smoke dry run, evals.
