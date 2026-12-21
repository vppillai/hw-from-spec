// workflows/delta-audit.js — TEMPLATE: a DELTA audit after a bounded change (a copper hop, a tooling round, a document set): only the specialties
// the change can touch, briefed with the round's CLAIMS list, verifying claims against the frozen worktree rather than re-reviewing everything.
// The fix-check round of SKILL.md §5 (the Review rounds table): seats × (in-session + one external) × verifier → merge, on the changed files
// only. It stops after two fix-check rounds of one gate, or at the run cap; then the owner decides.
export const meta = {
  name: '{{PROJECT}}-delta-audit-{{ROUND}}',
  description: '{{PROJECT}} {{ROUND}} delta audit: the specialties the change can affect, each reviewed blind by one in-session reviewer and one second-family model against the round claims; BLOCKER/MAJOR verified; merged against the previous audit',
  phases: [{ title: 'Prepare' }, { title: 'Review' }, { title: 'Verify' }, { title: 'Merge' }],
}
const FINDINGS = { type: 'object', properties: { report_path: { type: 'string' }, model: { type: 'string' }, findings: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, area: { type: 'string' }, severity: { type: 'string', enum: ['BLOCKER', 'MAJOR', 'MINOR', 'NOTE'] }, finding: { type: 'string' }, evidence: { type: 'string' }, proposed_change: { type: 'string' } }, required: ['id', 'area', 'severity', 'finding', 'evidence', 'proposed_change'] } }, files_read: { type: 'integer' }, summary: { type: 'string' }, tool_failed: { type: 'boolean' } }, required: ['report_path', 'model', 'findings', 'files_read', 'summary'] }
const VERDICT = { type: 'object', properties: { verdicts: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, verdict: { type: 'string', enum: ['CONFIRMED', 'REFUTED', 'PARTLY', 'UNVERIFIABLE'] }, evidence: { type: 'string' }, corrected_finding: { type: 'string' }, severity: { type: 'string', enum: ['BLOCKER', 'MAJOR', 'MINOR', 'NOTE'] } }, required: ['id', 'verdict', 'evidence', 'corrected_finding', 'severity'] } }, report_path: { type: 'string' } }, required: ['verdicts', 'report_path'] }
const MERGE = { type: 'object', properties: { report_path: { type: 'string' }, blockers: { type: 'integer' }, majors: { type: 'integer' }, minors: { type: 'integer' }, notes: { type: 'integer' }, claims_confirmed: { type: 'integer' }, claims_not_confirmed: { type: 'integer' }, owner_decisions: { type: 'array', items: { type: 'string' } }, required_changes: { type: 'array', items: { type: 'string' } }, verdict: { type: 'string' }, summary: { type: 'string' } }, required: ['report_path', 'blockers', 'majors', 'minors', 'notes', 'claims_confirmed', 'claims_not_confirmed', 'owner_decisions', 'required_changes', 'verdict', 'summary'] }

const WT = '{{FROZEN_WORKTREE}}', MAIN = '{{REPO_ROOT}}', HANDOFF = '{{HANDOFF_DOC}}', TAG = '{{REVIEW_TAG}}', MERGED = '{{MERGED_REPORT}}', TODAY = '{{DATE}}', KPY = '{{CAD_PYTHON}}'
const PREVIOUS = '{{PREVIOUS_MERGED_REPORT}}'   // the audit this delta is measured against (its REQUIRED list = the claims verified now)

// What changed since PREVIOUS, one numbered claim each with the commit that made it — the hand-off carries the same list with evidence paths.
const CLAIMS = `{{CLAIMS}}`   // e.g. "(1) the DRC now enforces net classes via explicit assignments + a canary rule (commit …); (2) copper re-laid in place at …; (3) release tooling: …"

const ALL_ROLES = [
  { key: 'power', title: 'Power & analog', brief: '{{BRIEF_POWER}}' },
  { key: 'layout', title: 'Layout, signal integrity and fab DFM', brief: '{{BRIEF_LAYOUT}}' },
  { key: 'fab', title: 'Fab package, BOM/CPL and the order', brief: '{{BRIEF_FAB}}' },
  { key: 'gates', title: 'Gates, generators and release tooling', brief: '{{BRIEF_GATES}}' },
  { key: 'mech', title: 'Mechanical, thermal and the case', brief: '{{BRIEF_MECH}}' },
  { key: 'docs', title: 'Document set: manuals, SOPs, compliance statements', brief: '{{BRIEF_DOCS}}' },
]
const ROLES = ALL_ROLES.filter(r => [{{DELTA_ROLE_KEYS}}].includes(r.key))   // e.g. 'layout', 'fab', 'gates'
const MODELS = [{{EXTERNAL_MODELS}}], FALLBACK = '{{FALLBACK_MODEL}}'   // at least one second-family model; seat i gets MODELS[i] (cyclic)
if (!MODELS.length) throw new Error('EXTERNAL_MODELS needs at least one second-family model (or use the in-session fallback of workflows/README.md)')
const pick = (i) => MODELS[i % MODELS.length]
// The load cap and the stop rule (SKILL.md §5 table; project.yaml `reviews:`): checked before the first run.
const MAX_ROSTER = {{MAX_ROSTER}}, MAX_RUNS = {{MAX_RUNS_PER_GATE}}, RUNS_USED = {{RUNS_USED_THIS_GATE}}, FIXCHECK_NO = {{FIXCHECK_ROUND_NUMBER}}   // e.g. 8, 32, 16, 1
if (FIXCHECK_NO > 2) throw new Error('a third fix-check round: stop and ask the owner (SKILL.md §5)')
if (ROLES.length > MAX_ROSTER) throw new Error(`${ROLES.length} seats > reviews.max_roster ${MAX_ROSTER}`)
if (RUNS_USED + 2 * ROLES.length > MAX_RUNS) throw new Error(`${RUNS_USED} + ${2 * ROLES.length} reviewer runs > reviews.max_runs_per_gate ${MAX_RUNS}: ask the owner`)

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

const COMMON = `Today is ${TODAY}. DELTA AUDIT {{ROUND}}: since the previous audit (${PREVIOUS}) the following changed — ${CLAIMS}. Concentrate on VERIFYING these claims against the frozen worktree (the hand-off's claims section lists each claim with its commit and evidence path), and on the rebuilt package/order chain; do not re-litigate earlier findings that are unchanged unless the change made them worse. BLINDNESS: your ONLY briefing is ${WT}/${REVIEWER}, the reviewer copy of the hand-off. You also have read access to ${WT} (detached checkout; never write there). Never read ${HANDOFF} itself (it holds the verifier annex), 90-log/DECISIONS.md, 90-log/KNOWN_ISSUES.md or 10-spec/SPEC_ERRATA.md. Do NOT read 80-reviews/${TAG}_* or any merged review newer than ${PREVIOUS}; do not read the live repo ${MAIN} except to WRITE your report. Every finding cites file + line/coordinate/refdes/net and how you checked it. Severity: BLOCKER / MAJOR / MINOR / NOTE as in the hand-off. Finish with 'files_read' and a 10-line summary that states per claim CONFIRMED / NOT CONFIRMED / PARTLY.`

const inSession = (r) => agent(`${COMMON}
You are the IN-SESSION blind reviewer for **${r.title}**. Scope: ${r.brief}
Read ${WT}/${REVIEWER} first (all of it), then the files it points to in ${WT} (parse CAD files with ${KPY} or grep; images with Read). Write ${MAIN}/80-reviews/${TAG}_${r.key}_claude.md (header + one table row per finding: id ${r.key.toUpperCase()}-Cnn | severity | finding | evidence | proposed change). Return the schema (model = 'claude-in-session').`, { label: `review:${r.key}:claude`, phase: 'Review', schema: FINDINGS, effort: 'high' })

const external = (r, model, n) => agent(`${COMMON}
You are the WRAPPER for an EXTERNAL blind reviewer: model **${model}** via the Cursor agent CLI, run from the frozen worktree:
  cd ${WT} && agent -p --mode ask ${TRUST} --model ${model} --output-format text "<PROMPT>" > ${MAIN}/80-reviews/${TAG}_${r.key}_${n}_${model}.md 2> ${MAIN}/80-reviews/${TAG}_${r.key}_${n}_${model}.stderr.log
<PROMPT> (under 30 kB, do not paste the reviewer copy): 'You are a senior hardware reviewer doing a BLIND DELTA audit of {{PROJECT_ONE_LINE}}. Read ${REVIEWER} completely first — it is your only briefing and lists the claims of this round — then verify each claim and review the specialty "${r.title}": ${r.brief} You may read the files here except ${HANDOFF}, 90-log/DECISIONS.md, 90-log/KNOWN_ISSUES.md, 10-spec/SPEC_ERRATA.md and 80-reviews/; you may not write. Report ONLY a markdown table ID | Severity | Area | Finding | Evidence (file + line/coordinate/refdes/net and how you checked) | Proposed change, ids ${r.key.toUpperCase()}-E${n}-nn, then "Files read: N" and a 10-line summary with CONFIRMED / NOT CONFIRMED per claim.'
No timeout on macOS. Launch it in the background with an EXIT line in its log; wait on the harness's completion notification or the ^EXIT line, never a foreground sleep loop (≤ 75 min). Empty report = failure: retry once with --model ${FALLBACK} (note it). If that is empty too, or the CLI exits non-zero with no table, this is a TOOL FAILURE and never zero findings: write the failure (exit code, stderr tail) into the report, set tool_failed = true and return an empty findings list. Never judge the design yourself. Parse the table into the schema.`, { label: `review:${r.key}:${model}`, phase: 'Review', schema: FINDINGS, effort: 'medium' })

// The documented in-session fallback (workflows/README.md): a second in-session reviewer with the reverse reading order. Same model family: the seat is single-family.
const second = (r) => agent(`${COMMON}
You are the SECOND IN-SESSION blind reviewer for **${r.title}**. Scope: ${r.brief}
Read the changed files of your specialty in ${WT} first and note your findings. Then read ${WT}/${REVIEWER} (all of it) and check each finding against it. Write your report to ${MAIN}/80-reviews/${TAG}_${r.key}_claude-2.md (the same header and table, ids ${r.key.toUpperCase()}-Dnn). Return the findings in the schema (model = 'claude-in-session-2').`, { label: `review:${r.key}:claude-2`, phase: 'Review', schema: FINDINGS, effort: 'high' })

const verify = (r, reviews) => {
  const all = reviews.filter(Boolean).flatMap(v => v.findings.map(f => ({ ...f, model: v.model })))
  const toVerify = all.filter(f => f.severity === 'BLOCKER' || f.severity === 'MAJOR')
  if (!toVerify.length) return Promise.resolve({ role: r.key, all, verdicts: [] })
  return agent(`Today is ${TODAY}. Adversarial VERIFIER for **${r.title}** (delta audit {{ROUND}}), the one reader with record access (the verifier annex of ${WT}/${HANDOFF}, DECISIONS, KNOWN_ISSUES, SPEC_ERRATA). Default REFUTED unless ${WT} supports the claim; open the cited files, compute the number, read the image; CONFIRMED / REFUTED / PARTLY / UNVERIFIABLE with corrected text and severity; mark duplicates by identical corrected_finding. Write ${MAIN}/80-reviews/${TAG}_${r.key}_verify.md. Findings: ${JSON.stringify(toVerify).slice(0, 60000)}`, { label: `verify:${r.key}`, phase: 'Verify', schema: VERDICT, effort: 'high' }).then(v => ({ role: r.key, all, verdicts: v ? v.verdicts : [] }))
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
const merged = await agent(`Today is ${TODAY}. MERGE delta audit {{ROUND}} into ${MAIN}/${MERGED}. Compare FIRST with ${PREVIOUS}: for each of its REQUIRED items and owner rows state CONFIRMED / NOT CONFIRMED / PARTLY with the verifier evidence; for each claim of this round (${CLAIMS}) the same. Inputs: every ${MAIN}/80-reviews/${TAG}_*.md and ${JSON.stringify(results.filter(Boolean).map(x => ({ role: x.role, n: x.all.length, verdicts: x.verdicts }))).slice(0, 80000)}. Method as in the deep review: verifier verdicts applied (REFUTED → rejected table), dedupe by defect with a corroboration matrix, classify REQUIRED / OWNER (proposed row text, next free agent ID) / DOCUMENT / ACCEPT, explicit VERDICT ('{{VERDICT_OPTIONS}}') with three reasons, reviewer quality, counts. ${FAMILY_NOTE} No design file changes. Commit the review files with explicit paths. Return the schema.`, { label: 'merge', phase: 'Merge', schema: MERGE, effort: 'high' })
return { results: results.filter(Boolean).map(x => ({ role: x.role, findings: x.all.length, verified: x.verdicts.length })), single_family_seats: SINGLE, merged }
