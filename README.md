# hw-from-spec

A Claude Code skill that takes a board, an enclosure, or both from a written spec to a production cut.
It brings owner-gated phases, generated-only artefacts, a zero-warning manufacturability bar, blind reviews with
a record-reading verifier, and a retro that folds every project's learnings back into the skill.

`version 0.15.0` · MIT · `SKILL.md` is the procedure. Everything else is reference, template or tool.
What changed per version: `CHANGELOG.md` (its first section is the current state).

## Quick start

```sh
git submodule add https://github.com/vppillai/hw-from-spec.git vendor/hw-from-spec
ln -s vendor/hw-from-spec/scripts scripts
uv venv .venv
uv pip install --python .venv/bin/python pyyaml numpy trimesh scipy shapely \
  rtree networkx mapbox-earcut embreex
vendor/hw-from-spec/smoke/run_smoke.sh
```

ONE venv, the project's, mesh libraries included (without them the smoke skips the print-DFM section
with a NOTE). Then `SKILL.md` §0: templates, the kickoff questionnaire, first records — before any CAD.

No project yet, just a bracket STL and a vendor in mind? Clone, one venv, one command:

```sh
git clone https://github.com/vppillai/hw-from-spec.git && cd hw-from-spec
uv venv .venv && uv pip install --python .venv/bin/python pyyaml numpy trimesh scipy \
  shapely rtree networkx mapbox-earcut embreex
.venv/bin/python scripts/print_dfm.py --list                 # the process rows
.venv/bin/python scripts/print_dfm.py --process xometry_mjf_pa12 ~/bracket.stl
```

Exit 0 = PASS, 1 = FLAG with one line per rule (measured | limit | where | fix): `references/print-dfm.md`.

## What you get

- Three scopes chosen at kickoff — `ee` (G0 spec → G1 schematic → G2 layout → order), `mech` (G0 →
  M1 geometry → M2 first article → case order), `both` — from one template set; the owner writes every approval.
- A kickoff questionnaire: every owner decision up front, each with a recommended answer.
- A manufacturability bar enforced by scripts, not prose: DRC 0 / 0 / 0, fab DFM 0 open, printed
  enclosure census 0 unaccepted FAIL + print DFM PASS, vendor checker no flag by API read.
- A vendor-independent print DFM check on the mesh before every upload, validated against the
  vendors' verdicts. A vendor flag we pass = a rule defect. Build rules for PCB and MJF / FDM / SLA /
  CNC enclosures, tagged checker / fab capability / physics / owner choice. Slicer knobs with a proof row each.
- Generic `project.yaml`-driven scripts (every one with `--selftest` and a read-only `--check`) for the
  records, gates, release and production cut, the arrival checklist, the job pool and the retro. The
  writing standard has two: `style_lint.py` for new text and `style_gate.py`, a dated baseline for a project with old records.
- Blind-review workflow templates with a record-reading verifier; a two-minute dry run (`smoke/`) that
  drives every script, greps every rule and runs the two lints that keep the skill generic and present-tense.

## Repository map

| Path | What |
|---|---|
| `SKILL.md` | the procedure: setup + kickoff, gates, generated-only, decisions, parts, reviews, layout, DFM, case, software, release, agents, retro |
| `references/` | detail per topic, read on demand (the Where-to-look table at the end of `SKILL.md` maps needs to files) |
| `templates/` | CLAUDE.md, project.yaml, SPEC / VERIFY / KICKOFF_ANSWERS / governance records, review hand-off, DFM round, vendor review, census rows, process table, arrival checklist, spec errata, production-cut yaml, CI + Makefile |
| `scripts/` | the generic tools driven by `project.yaml` (`references/project-yaml.md` lists which are generators, graders, gates) |
| `workflows/` | blind-review workflow templates + how to instantiate them |
| `smoke/` | the automated dry run (`run_smoke.sh`, about two minutes) |
| `evals/` | the skill evals + `run_evals.py` (every eval carries mechanical checks) |
| `docs/reviews/`, `docs/superpowers/` | blind reviews of the skill (one index file), the skill's own design specs and plans |
| `CHANGELOG.md` | the current state, then what changed per version |

## Install

Requirements: git, bash ≥ 3.2, Python ≥ 3.11, `uv` (or `python3 -m venv` + `pip`); `pyyaml` for every
script, `numpy trimesh scipy shapely rtree networkx mapbox-earcut embreex` for the mesh scripts (`matplotlib`
for heat-map PNGs). CAD, OpenSCAD, FEA and browser tooling belong to the project (`90-log/ENV.md`).
The skill lives in ONE place inside a project: a submodule at `vendor/hw-from-spec` with a relative
symlink `scripts -> vendor/hw-from-spec/scripts`; a personal clone under `~/.claude/skills/` is for
skill discovery only, never a project's scripts source.

1a. Personal install (skill discovery only):

```sh
git clone https://github.com/vppillai/hw-from-spec.git ~/.claude/skills/hw-from-spec
```

1b. In a project (`<repo>` is the project's git top level, where `project.yaml` will sit):

```sh
cd <repo>
git submodule add https://github.com/vppillai/hw-from-spec.git vendor/hw-from-spec
ln -s vendor/hw-from-spec/scripts scripts
```

2. ONE venv, the project's `.venv` (gitignored); the smoke, the evals and every gate use it; Python
commands in `SKILL.md` that read `project.yaml` are written `.venv/bin/python scripts/<tool>.py`.

```sh
uv venv .venv
uv pip install --python .venv/bin/python pyyaml numpy trimesh scipy shapely \
  rtree networkx mapbox-earcut embreex
```

3. Prove the toolchain before reading the spec:

```sh
export PYTHONDONTWRITEBYTECODE=1   # no __pycache__ written into the submodule
for s in scripts/*.py; do .venv/bin/python "$s" --selftest; done
for s in scripts/*.sh; do "$s" --selftest; done
vendor/hw-from-spec/smoke/run_smoke.sh
.venv/bin/python vendor/hw-from-spec/evals/run_evals.py
```

   A selftest that exits 2 says SKIP: the mesh libraries are absent in that venv (`print_dfm.py`, `stability.py`); every other
   non-zero exit is a failure.

## Use in a new project

Run the kickoff questionnaire first (`SKILL.md` §0.1, `references/kickoff-questionnaire.md`). Its A0 answer sets the scope
of the copy block in step 4. Write the other answers into the records after the copy.

4. Copy the templates and resolve the scope. `T` is the templates folder. `project.py slots` counts
the unfilled `{{…}}` slots per file. Fill CLAUDE.md / project.yaml / records now, and SPEC + KICKOFF_ANSWERS
after the kickoff and the spec. The count is 0 before the G0 ask:

```sh
A0=both                                  # your kickoff A0 answer: ee | mech | both
T=vendor/hw-from-spec/templates
mkdir -p 00-now 10-spec 20-design 60-orders/quotes 70-release 80-reviews 90-log
[ "$A0" != mech ] && mkdir -p 30-board
[ "$A0" != ee ]   && mkdir -p 40-case 50-kits
cp "$T/CLAUDE.md" "$T/.gitignore" "$T/project.yaml" .
cp "$T"/10-spec/*.md 10-spec/ && cp -R "$T/10-spec/datasheet_notes" 10-spec/
cp "$T"/90-log/*.md 90-log/
cp "$T/60-orders/PARTS_VERIFICATION.md" 60-orders/
cp "$T"/20-design/{TEST_PLAN,VERIFY}.md 20-design/
cp "$T/20-design/traceability.yaml" "$T/production_cut.yaml" 20-design/
[ "$A0" != ee ]   && cp "$T/60-orders/PROCUREMENT.md" 60-orders/ \
                  && cp "$T/60-orders/quotes/dfm_verdicts.yaml" 60-orders/quotes/ \
                  && cp "$T/20-design/dfm_processes.yaml" 20-design/
[ "$A0" != mech ] && cp "$T/20-design/erc_accept.yaml" 20-design/ \
                  && cp "$T/20-design/SOFTWARE_ARCHITECTURE.md" 20-design/
.venv/bin/python scripts/project.py scaffold --scope "$A0" CLAUDE.md project.yaml \
    10-spec/*.md 20-design/*.md 20-design/*.yaml 60-orders/*.md 90-log/*.md
.venv/bin/python scripts/project.py slots     # unfilled {{…}} per file: fill them now
```

5. Follow `SKILL.md` §0 from step 3: project.yaml, ENV record (`scripts/project.py env` prints the
host row), first records, adopt gates, then G0. Fill slots that sit inside a path unquoted
(`30-board/kicad/sensor/sensor.kicad_pcb`). `templates/20-design/arrival_checklist.yaml` is copied at the order, never on day 1 (SKILL §10.1; its `--check` line joins the gates the same commit). Scripts find `project.yaml` by walking up from the
cwd (or `HWFS_PROJECT=…`); the shell gates print which interpreter they use. Never put the submodule
AT `scripts/`. Project-specific generators (schematic builder, placement, routing, export, fab
package, panel, silk, case, drawings, FEA measurer, the kit writers: kit_facts, slicer wrapper, START_HERE, the Downloads mirror) stay in the project's `gen/`.
They read constants through `scripts/project.py` and join `gates.adopt` with their `--selftest` and `--check`.

## Fast, safe iterations

Three tiers, three existing commands. **Inner** — `scripts/iteration_gate.sh [-- <command> ...]` — runs the
changed generator's read-only `--check` and its direct grader. The set is the project's standing set from
`gates.iteration.inner` plus this change's commands after `--`. It refuses an empty set and fails if a
command writes the tree. **Standard** — `make gates` (`scripts/adopt_gates.sh --no-clone`) — the whole
check set before a delta audit. **Release** — `make check` (`scripts/adopt_gates.sh`) — with the
fresh-archive clone gate, before a gate, order, or cut. All three are read-only on the tree and heavy
commands take the host pool, so the fast path cannot silently stand in for a release-grade check.

## The kickoff questionnaire

Before the spec is read, the agent asks the scope (A0). Then it asks every decision class that scope needs:
product, PCB build, layout-forward budgets, enclosure architecture, the manufacturability bar, verification, bought parts,
software, release, the repository and its tools, identity, slicer optimisation. It asks in up to fifteen `AskUserQuestion` batches of at
most four. After the first two batches the owner may accept every remaining recommended answer at once. Each question has a marked RECOMMENDED answer and the alternatives' consequences. Answers
become owner rows in `DECISIONS.md`, values in `project.yaml` (`project.py kickoff --check` proves they
landed) and `10-spec/KICKOFF_ANSWERS.md`. Detail: `references/kickoff-questionnaire.md`, `SKILL.md` §0.1.

## The retro loop

After a production cut, `scripts/skill_retro.py --project <root>` reads the project's learnings log
and decision log. It lists what the skill does not carry yet. It drafts the CHANGELOG entry, the
reference patches, the evals and the questionnaire questions for the next version
in `docs/retro/<project>_<date>.md`. The draft is deleted once folded, because the repo carries no project retro. `--apply` folds the mechanical part (pitfalls lines, new process
rows, a CHANGELOG stub). The rest stays a draft a maintainer reads. The project pins the skill version
it ran in `project.yaml skill: {repo, commit, version}`. Detail: `SKILL.md` §13.

## Versioning, licence, contributing

`SKILL.md` carries `version:`; `CHANGELOG.md` has one entry per version with Changed / Added / Not done
and a current-state section on top. A project pins `skill.commit` and `skill.version`; the retro
reports drift. Numbers that come from a vendor (fab table, checker line, tolerance) are dated in the
text and in `project.yaml`, and re-fetched before use. MIT (`LICENSE`). Contributions arrive as retro
PRs: run `scripts/skill_retro.py` on a finished project, fold its report into the references, add the
evals, keep `smoke/run_smoke.sh` and the two lints (`scripts/doc_voice_lint.py`,
`scripts/generic_lint.py`) green, bump the version, write the CHANGELOG entry, open the PR. This repo is public.
Put a private name in the private term file (`scripts/generic_lint.py`): a project, person, customer, employer, order or private
part. Never put it in `scripts/generic_lint_terms.yaml`. Public dependencies stay nameable: a fab, a distributor, a tool, a model
vendor. No shipped CI template runs the lint with names; on a fresh clone it runs the generic patterns only. A CI job that
needs the names writes the private term file from a secret. It sets `HWFS_PRIVATE_TERMS`. It stops when the secret is empty.
The skill's own public repository address and its public pull-request numbers are not private terms.
