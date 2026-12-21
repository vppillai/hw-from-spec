// workflows/blind-deep-review.js — TEMPLATE: the gate round of SKILL.md §5 (the Review rounds table): N seats × (1 in-session + 1 external model) → adversarial
// verifiers → merge. Replace every double-brace placeholder (workflows/README.md lists them); delete roles you do not need. ROLE_SET 'spec'
// is the G0 round (the briefing is 10-spec/SPEC.md; header rows for board/package/case read MISSING by design), 'board' every later round in ee / both,
// 'mech' the M1 / M2 / case-order rounds of a mech-scope project (case_dfm + mechanical intent + hardware sourcing + gates; no electrical role).
// Generalised from one board-and-enclosure project's final deep review. Seats ≤ MAX_ROSTER; runs ≤ MAX_RUNS_PER_GATE (project.yaml `reviews:`).
export const meta = {
  name: '{{PROJECT}}-deep-review-{{ROUND}}',
  description: '{{PROJECT}} {{ROUND}} double-blind review: each seat reviewed by one in-session reviewer and one external model of a second family, briefed only with the reviewer part of the hand-off in a frozen worktree; every BLOCKER/MAJOR adversarially verified; merged disposition with owner rows and a generator fix list',
  phases: [{ title: 'Prepare' }, { title: 'Review' }, { title: 'Verify' }, { title: 'Merge' }],
}
const FINDINGS = { type: 'object', properties: { report_path: { type: 'string' }, model: { type: 'string' }, findings: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, area: { type: 'string' }, severity: { type: 'string', enum: ['BLOCKER', 'MAJOR', 'MINOR', 'NOTE'] }, finding: { type: 'string' }, evidence: { type: 'string' }, proposed_change: { type: 'string' } }, required: ['id', 'area', 'severity', 'finding', 'evidence', 'proposed_change'] } }, files_read: { type: 'integer' }, summary: { type: 'string' }, tool_failed: { type: 'boolean' } }, required: ['report_path', 'model', 'findings', 'files_read', 'summary'] }
const VERDICT = { type: 'object', properties: { verdicts: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, verdict: { type: 'string', enum: ['CONFIRMED', 'ALREADY DECIDED', 'REFUTED', 'PARTLY', 'UNVERIFIABLE'] }, evidence: { type: 'string' }, corrected_finding: { type: 'string' }, severity: { type: 'string', enum: ['BLOCKER', 'MAJOR', 'MINOR', 'NOTE'] }, decided_by: { type: 'string' }, rev_impact: { type: 'string', enum: ['ordered revision', 'arrival bench check', 'next revision', 'record only'] } }, required: ['id', 'verdict', 'evidence', 'corrected_finding', 'severity', 'rev_impact'] } }, report_path: { type: 'string' } }, required: ['verdicts', 'report_path'] }
const MERGE = { type: 'object', properties: { report_path: { type: 'string' }, blockers: { type: 'integer' }, majors: { type: 'integer' }, minors: { type: 'integer' }, notes: { type: 'integer' }, corroborated: { type: 'integer' }, owner_decisions: { type: 'array', items: { type: 'string' } }, required_changes: { type: 'array', items: { type: 'string' } }, verdict: { type: 'string' }, summary: { type: 'string' } }, required: ['report_path', 'blockers', 'majors', 'minors', 'notes', 'corroborated', 'owner_decisions', 'required_changes', 'verdict', 'summary'] }

const WT = '{{FROZEN_WORKTREE}}'        // detached `git worktree add` at the reviewed commit; read-only for reviewers
const MAIN = '{{REPO_ROOT}}'            // live repo: reports are written to 80-reviews/ here
const HANDOFF = '{{HANDOFF_DOC}}'       // e.g. 80-reviews/REVIEW_HANDOFF.md — the ONLY briefing (header from scripts/handoff_header.py)
const TAG = '{{REVIEW_TAG}}'            // report file prefix, e.g. R7REVIEW
const MERGED = '{{MERGED_REPORT}}'      // e.g. 80-reviews/final_review_r7_merged.md
const PREVIOUS = '{{PREVIOUS_MERGED_REPORTS}}'   // comma-separated earlier merged reports to compare against ('' for the first round)
const TODAY = '{{DATE}}'
const KPY = '{{CAD_PYTHON}}'            // the CAD's Python for parsing board/schematic files (or 'grep')

// One entry per specialty: key (file-name safe), title, brief (what to look at — files, nets, interfaces; never a decision row or a disposition; numbers come from the hand-off, not from here).
const ROLE_SET = '{{ROLE_SET}}'          // 'spec' at G0 (10-spec/SPEC.md is the artefact), 'board' at G1 / G2 / order, 'mech' at M1 / M2 / case order (mech scope)
const SPEC_ROLES = [
  { key: 'spec', title: 'Spec coherence: requirements, interfaces, numbers that must agree, VERIFY items', brief: '{{BRIEF_SPEC}}' },
  { key: 'parts', title: 'Parts and sourcing: every named part fetchable, tags, alternates, stock for the run', brief: '{{BRIEF_PARTS}}' },
  { key: 'mech', title: 'Mechanical intent: envelope, connectors, case concept, thermal', brief: '{{BRIEF_MECH}}' },
  { key: 'test', title: 'Test plan and bring-up: every requirement has a check, criteria measurable', brief: '{{BRIEF_TEST}}' },
]
const BOARD_ROLES = [
  { key: 'power', title: 'Power & analog', brief: '{{BRIEF_POWER}}' },
  { key: 'digital', title: 'Digital, interfaces, firmware-facing pins', brief: '{{BRIEF_DIGITAL}}' },
  { key: 'layout', title: 'Layout, signal integrity and fab DFM', brief: '{{BRIEF_LAYOUT}}' },
  { key: 'fab', title: 'Fab package, BOM/CPL, silkscreen and the order', brief: '{{BRIEF_FAB}} {{BRIEF_SILK}}' },
  { key: 'mech', title: 'Mechanical, thermal and the case', brief: '{{BRIEF_MECH}}' },
  { key: 'case_dfm', title: 'Printed-enclosure DFM: walls / voids / wedges / opposing faces vs print_targets, inserts and retention present in the mesh, tolerance stack, closed rims, orientation (checklist = templates/CENSUS_GATE_ROWS.md + references/dfm-printed-enclosure.md §1; verifier re-runs scripts/thin_wall_census.py --target AND scripts/print_dfm.py --process <row> on the frozen STLs)', brief: '{{BRIEF_CASE_DFM}}' },
  { key: 'software', title: 'Software, bring-up, test plan and operator documentation', brief: '{{BRIEF_SOFTWARE}}' },
  { key: 'coherence', title: 'Requirements and traceability coherence, gates, generators and release tooling', brief: '{{BRIEF_COHERENCE}} {{BRIEF_GATES}}' },
]
const MECH_ROLES = [
  BOARD_ROLES.find(r => r.key === 'case_dfm'),
  { key: 'mech', title: 'Mechanical intent: envelope, fit input of record (STEP / envelope md5 + tag), clearances, retention, assembly', brief: '{{BRIEF_MECH}}' },
  { key: 'parts', title: 'Bought hardware: inserts, magnets, feet, screws, adhesives — every line [V] on the manufacturer page + TDS', brief: '{{BRIEF_PARTS}}' },
  { key: 'gates', title: 'Gates, generators, census + print-DFM records and the kit', brief: '{{BRIEF_GATES}}' },
]
// Each seat carries a persona from templates/REVIEWER_PERSONAS.md (SKILL.md §5: personas replace the roles); '' keeps the role title only.
const PERSONAS = {{PERSONAS_BY_KEY}}          // e.g. { power: '<persona block>', layout: '<persona block>' } or {}
const ROLES = (ROLE_SET === 'spec' ? SPEC_ROLES : ROLE_SET === 'mech' ? MECH_ROLES : BOARD_ROLES).filter(Boolean).map(r => ({ ...r, persona: PERSONAS[r.key] || '' }))

// The load cap (SKILL.md §5 table; project.yaml `reviews:`). A round over the cap stops before its first run: ask the owner.
const MAX_ROSTER = {{MAX_ROSTER}}, MAX_RUNS = {{MAX_RUNS_PER_GATE}}, RUNS_USED = {{RUNS_USED_THIS_GATE}}   // e.g. 8, 32, 0
if (ROLES.length > MAX_ROSTER) throw new Error(`${ROLES.length} seats > reviews.max_roster ${MAX_ROSTER}: delete the seats your scope does not need`)
if (RUNS_USED + 2 * ROLES.length > MAX_RUNS) throw new Error(`${RUNS_USED} + ${2 * ROLES.length} reviewer runs > reviews.max_runs_per_gate ${MAX_RUNS}: ask the owner`)

// second-family models available to the Cursor agent CLI (`agent --list-models`): at least one entry; seat i gets MODELS[i] (cyclic), so
// a list of two or more rotates the vendors between seats
const MODELS = [{{EXTERNAL_MODELS}}]           // e.g. 'gpt-5.3-codex-xhigh', 'gemini-3.7-flash-high'
const FALLBACK = '{{FALLBACK_MODEL}}'
if (!MODELS.length) throw new Error('EXTERNAL_MODELS needs at least one second-family model (or use the in-session fallback of workflows/README.md)')
const pick = (i) => MODELS[i % MODELS.length]

// The reviewer copy (SKILL.md §5 step 2): the hand-off cut at its "Verifier annex" heading, written beside it in the frozen worktree.
// Reviewers read ONLY this file; the full hand-off goes to the verifier. The run stops when the copy cannot be made or still holds the annex.
const REVIEWER = HANDOFF.replace(/\.md$/, '') + '.reviewer.md'
const PREP = { type: 'object', properties: { ok: { type: 'boolean' }, detail: { type: 'string' } }, required: ['ok', 'detail'] }
phase('Prepare')
const prep = await agent(`Run exactly: cd ${WT} && python3 scripts/handoff_header.py --reviewer-copy ${HANDOFF} ${REVIEWER} && ! grep -qi 'verifier annex' ${REVIEWER} && echo COPY-OK. Use the project interpreter if python3 lacks pyyaml. Return ok = true only when the output ends with COPY-OK; put the output in detail. Change nothing else.`, { label: 'prepare:reviewer-copy', phase: 'Prepare', schema: PREP, effort: 'low' })
if (!prep || !prep.ok) throw new Error(`no reviewer copy of ${HANDOFF}: ${prep ? prep.detail : 'no answer'}`)

// Declared before the freeze (SKILL.md §5 step 1): every running study that can change the artefact of record, each with 'waited' or
// 'delta round declared'; 'none' when nothing runs. The merge quotes it and lists what was written after the freeze.
const STUDIES = '{{RUNNING_STUDIES}}'
if (!STUDIES.trim()) throw new Error("RUNNING_STUDIES is empty: list the running studies that can change the artefact, or write 'none'")

// The external preflight (workflows/README.md "External models"): one trivial run per distinct model in the frozen worktree, before any
// seat. A CLI that waits at an interactive prompt (workspace trust, login) writes nothing, and every seat then comes back empty.
const TRUST = '{{EXTERNAL_TRUST_FLAG}}'          // '' or the CLI's workspace-trust flag (read it from `agent --help`): an owner choice with a decision row (kickoff E5)
const ON_PREFLIGHT_FAIL = '{{ON_PREFLIGHT_FAIL}}'   // 'stop', or 'in-session': a seat whose model fails runs the in-session fallback, and the merge says so
const DISTINCT = [...new Set(MODELS)]
const pre = await parallel(DISTINCT.map(m => () => agent(`Run exactly, with stdin closed, in the background, and wait at most 5 minutes (no foreground sleep loop): cd ${WT} && agent -p --mode ask ${TRUST} --model ${m} --output-format text "Reply with the one word READY." < /dev/null > ${MAIN}/80-reviews/${TAG}_preflight_${m}.md 2> ${MAIN}/80-reviews/${TAG}_preflight_${m}.stderr.log; echo EXIT $?. Return ok = true only when the exit code is 0 and the output file holds the word READY. A run that waits at a prompt, exits non-zero or leaves an empty file is ok = false. Put the exit code and the first lines of the output and of stderr in detail. Do not answer a prompt of the CLI, do not add a flag, change nothing else.`, { label: `prepare:preflight:${m}`, phase: 'Prepare', schema: PREP, effort: 'low' })))
const BAD = new Set(DISTINCT.filter((m, i) => !pre[i] || !pre[i].ok))
if (BAD.size && ON_PREFLIGHT_FAIL !== 'in-session') throw new Error(`external CLI preflight failed in ${WT} (${DISTINCT.map((m, i) => BAD.has(m) ? `${m}: ${pre[i] ? pre[i].detail : 'no answer'}` : '').filter(Boolean).join('; ')}). The workspace-trust flag is an owner choice (workflows/README.md "External models"); or set ON_PREFLIGHT_FAIL to 'in-session'`)
if (BAD.size) log(`external preflight failed for ${[...BAD].join(', ')}: those seats run the in-session fallback (single family)`)

const COMMON = `Today is ${TODAY}. {{ROUND_CONTEXT}} ${ROLE_SET === 'spec' ? 'This is the G0 SPEC review: the artefact is 10-spec/SPEC.md (plus 60-orders/PARTS_VERIFICATION.md, the test plan, the case concept); there is no board, no package and no case yet — the identity header says MISSING for those by design. Judge whether the spec is complete, coherent and buildable, and list every VERIFY item (a value or claim resting on a datasheet or standard not yet read).' : ''} BLINDNESS: your ONLY briefing is ${WT}/${REVIEWER}, the reviewer copy of the hand-off. You also have read access to the frozen worktree ${WT} (a detached checkout; never write there). Never read ${HANDOFF} itself (it holds the verifier annex), 90-log/DECISIONS.md, 90-log/KNOWN_ISSUES.md or 10-spec/SPEC_ERRATA.md. Do NOT read any file named 80-reviews/${TAG}_* or any earlier merged review (other reviewers' output), and do not read the live repo ${MAIN} except to WRITE your report. Every finding must cite file + line/coordinate/refdes/net from the worktree and say how you checked it (grep, a number you computed, an image you read). Severity: BLOCKER = would make the board not work or not build; MAJOR = a real functional/robustness/DFM risk to fix before ordering; MINOR = worth fixing, not blocking; NOTE = observation. Be exhaustive within your specialty; prefer many concrete findings over prose; the hand-off's waiver list names accepted items: raise one only if you disagree (say so and why). Finish with a 'files_read' count and a 10-line summary.`

const inSession = (r) => agent(`${COMMON}
You are the IN-SESSION blind reviewer for the specialty **${r.title}**. ${r.persona} Scope: ${r.brief}
Read ${WT}/${REVIEWER} first (all of it), then the files it points to for your specialty in ${WT} (CAD files can be parsed with ${KPY} or grep; images with the Read tool). Write your report to ${MAIN}/80-reviews/${TAG}_${r.key}_claude.md (markdown: header with role/model/date/files read, then one table row per finding: id ${r.key.toUpperCase()}-Cnn | severity | finding | evidence | proposed change). Return the findings in the schema (model = 'claude-in-session').`, { label: `review:${r.key}:claude`, phase: 'Review', schema: FINDINGS, effort: 'high' })

const external = (r, model, n) => agent(`${COMMON}
You are the WRAPPER for an EXTERNAL blind reviewer: model **${model}** via the Cursor agent CLI. Run from the frozen worktree so the model can only see the snapshot:
  cd ${WT} && agent -p --mode ask ${TRUST} --model ${model} --output-format text "<PROMPT>" > ${MAIN}/80-reviews/${TAG}_${r.key}_${n}_${model}.md 2> ${MAIN}/80-reviews/${TAG}_${r.key}_${n}_${model}.stderr.log
where <PROMPT> (under 30 kB; do NOT paste the hand-off, the model reads it) is: 'You are a senior hardware reviewer doing a BLIND review of {{PROJECT_ONE_LINE}}. ${r.persona} Read ${REVIEWER} in this directory completely first — it is your only briefing — then open the files it points to for the specialty "${r.title}": ${r.brief} You may read the files of this directory except ${HANDOFF}, 90-log/DECISIONS.md, 90-log/KNOWN_ISSUES.md, 10-spec/SPEC_ERRATA.md and 80-reviews/; you may not write anything. Report ONLY a markdown table with columns ID | Severity (BLOCKER/MAJOR/MINOR/NOTE) | Area | Finding | Evidence (file + line/coordinate/refdes/net and how you checked) | Proposed change, ids ${r.key.toUpperCase()}-E${n}-nn, at least 15 rows if you can find them and as many as are real, followed by "Files read: N" and a 10-line summary. Do not invent facts; if you cannot open a file say so.'
macOS has no timeout command: launch the CLI in the background with an ampersand and its exit code written to an EXIT line of a log, then wait on the harness's completion notification or that ^EXIT line (no foreground sleep or until loop; references/agent-ops.md §5; up to 75 minutes total). When it exits: 'test -s' the report — an EMPTY or error-only report is a failure: retry once with --model ${FALLBACK} (note the substitution in the report header); if that is empty too, or the CLI exits non-zero with no table, this is a TOOL FAILURE and never zero findings: write the failure (exit code, stderr tail) into the report, set tool_failed = true and return an empty findings list. Do NOT judge the design yourself and do not add findings of your own. Parse the model's table into the schema (model = the model that actually produced the report; files_read from its text or 0).`, { label: `review:${r.key}:${model}`, phase: 'Review', schema: FINDINGS, effort: 'medium' })

// The documented in-session fallback (workflows/README.md): a second in-session reviewer with the reverse reading order. Same model family: the seat is single-family.
const second = (r) => agent(`${COMMON}
You are the SECOND IN-SESSION blind reviewer for the specialty **${r.title}**. ${r.persona} Scope: ${r.brief}
Read the files of your specialty in ${WT} first and note your findings. Then read ${WT}/${REVIEWER} (all of it) and check each finding against it. Write your report to ${MAIN}/80-reviews/${TAG}_${r.key}_claude-2.md (the same header and table, ids ${r.key.toUpperCase()}-Dnn). Return the findings in the schema (model = 'claude-in-session-2').`, { label: `review:${r.key}:claude-2`, phase: 'Review', schema: FINDINGS, effort: 'high' })

const verify = (r, reviews) => {
  const all = reviews.filter(Boolean).flatMap(v => v.findings.map(f => ({ ...f, model: v.model })))
  const toVerify = all                                                        // 0.10.0: EVERY finding passes the verifier (the record pass marks ALREADY DECIDED items; nothing is applied without its row)
  log(`${r.key}: ${all.length} findings from ${reviews.filter(Boolean).length} reviewers; verifying all of them`)
  if (!toVerify.length) return Promise.resolve({ role: r.key, all, verdicts: [] })
  return agent(`Today is ${TODAY}. Adversarial VERIFIER for the specialty **${r.title}** — the one reader WITH record access: the verifier annex of ${WT}/${HANDOFF}, ${WT}/90-log/DECISIONS.md, KNOWN_ISSUES.md, BLOCKERS.md, 10-spec/SPEC.md and 10-spec/SPEC_ERRATA.md, the test plan, the netlist / mesh of record (the reviewers saw none of these). Default to REFUTED unless the evidence in the frozen worktree ${WT} supports the claim: for each finding below, open the cited files (parse CAD files with ${KPY} or grep, read images with Read, compute the number — a number about copper carries the script that produced it; a netlist claim is re-exported and parsed by you, a mesh claim re-measured with trimesh; convert coordinate frames before calling a site missing), state exactly what you found, and return CONFIRMED / ALREADY DECIDED (name the row in decided_by and say whether its number still holds) / REFUTED / PARTLY / UNVERIFIABLE with a corrected finding text, your severity (downgrade freely; upgrade only with evidence) and rev_impact: 'ordered revision' (changes what is being built), 'arrival bench check' (a row for ARRIVAL_CHECKLIST.md), 'next revision', or 'record only'. Mark duplicates across reviewers (same defect) by giving them the same corrected_finding text. Write ${MAIN}/80-reviews/${TAG}_${r.key}_verify.md with one row per finding. Findings: ${JSON.stringify(toVerify).slice(0, 60000)}`, { label: `verify:${r.key}`, phase: 'Verify', schema: VERDICT, effort: 'high' }).then(v => ({ role: r.key, all, verdicts: v ? v.verdicts : [] }))
}

const results = await pipeline(
  ROLES.map((r, i) => ({ r, m: pick(i) })),
  ({ r, m }) => parallel([() => inSession(r), () => (BAD.has(m) ? second(r) : external(r, m, 1))]).then(rs => ({ r, m, rs })),
  ({ r, m, rs }) => verify(r, rs).then(v => ({ ...v, single: BAD.has(m) || !rs[1] || !!rs[1].tool_failed })),
)
// A seat with no second-family report is single-family. An empty external report is a tool failure, never zero findings.
const SINGLE = results.filter(x => x && x.single).map(x => x.role)
const FAMILY_NOTE = `${SINGLE.length ? `TOOL FAILURE: ${SINGLE.length} of ${ROLES.length} seats have no second-family report (${SINGLE.join(', ')}). Never count an empty external report as zero findings. Write this in the first line of the report and in the verdict: these seats ran single-family, and the owner decides whether to rerun them.` : ''} FREEZE: before the freeze the coordinator declared the running studies: ${STUDIES}. Run 'git -C ${WT} rev-parse --short HEAD' (the frozen commit) and 'git -C ${MAIN} log --oneline <frozen>..HEAD -- . ":(exclude)80-reviews"'. List every commit and every decision row written after the freeze in a 'written after the freeze' table. The verdict binds to the frozen commit only, and a later change to the artefact of record needs a fix-check round. The header of the hand-off names the commit before the hand-off commit, by design: state both commits, and check that 'git -C ${WT} diff --name-only <header commit> HEAD' lists only the hand-off files.`
if (SINGLE.length) log(`single-family seats: ${SINGLE.join(', ')}`)

phase('Merge')
const merged = await agent(`Today is ${TODAY}. MERGE the {{PROJECT}} {{ROUND}} double-blind review into ${MAIN}/${MERGED}. ${PREVIOUS ? `Compare FIRST with the earlier merged reports (${PREVIOUS}): state per earlier REQUIRED / OWNER item CLOSED / STILL OPEN / NEW with the verifier evidence.` : ''} Inputs: the per-role reviews and verifier verdicts (read every ${MAIN}/80-reviews/${TAG}_*.md; structured data: ${JSON.stringify(results.filter(Boolean).map(x => ({ role: x.role, n: x.all.length, verdicts: x.verdicts }))).slice(0, 80000)}). Method: (1) apply the verifier verdicts — REFUTED findings go to a 'rejected' table with the reason, ALREADY DECIDED ones to a 'decided' table citing decided_by (no new row), PARTLY/CONFIRMED keep the corrected text, severity and rev_impact; every item with rev_impact 'arrival bench check' is listed as a proposed 20-design/arrival_checklist.yaml row; (2) dedupe across roles and models by defect (same file/net/refdes/mechanism) and record the corroboration count and which models found it — a corroboration matrix (finding × model); (3) classify each surviving item: REQUIRED generator/YAML change before ordering (file + exact change), OWNER decision (write the proposed decision-log row text, numbered from the next free agent ID — grep the log first — one bundle row if many), DOCUMENT (test plan / docs), ACCEPT (with reason); (4) an explicit VERDICT: '{{VERDICT_OPTIONS}}' — with the three strongest reasons; (5) reviewer quality: findings per model, refuted rate and already-decided rate per model, empty/failed runs; (6) counts. ${FAMILY_NOTE} Do not change any design file. Commit with 'cd ${MAIN} && git add -- 80-reviews/${TAG}_*.md 80-reviews/${TAG}_*.stderr.log ${MERGED} && git commit -m "{{ROUND}} double-blind review: ${ROLES.length} seats, ${SINGLE.length} of them single-family, verified and merged" -- 80-reviews/${TAG}_*.md 80-reviews/${TAG}_*.stderr.log ${MERGED}' (explicit paths only). Return the schema.`, { label: 'merge', phase: 'Merge', schema: MERGE, effort: 'high' })
return { results: results.filter(Boolean).map(x => ({ role: x.role, findings: x.all.length, verified: x.verdicts.length })), single_family_seats: SINGLE, merged }
