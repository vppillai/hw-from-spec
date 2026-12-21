# agent-ops.md — running many agents on one hardware repo

## 1. Ownership
- One coordinator; workers own disjoint FILES (board agent: `30-board/kicad/`, `20-design/<board>_*.yaml`; case agent: `20-design/case.yaml`, `40-case/`; docs
  agent: named docs). The shared record files (DECISIONS, STATUS, LEARNINGS_LOG, KNOWN_ISSUES) are append-only for everyone and committed right after
  each edit.
- Hand a worker its record ID (`CC-nnn`) with the task; an ID is reserved only when its row is in HEAD; `grep -c '^| CC-nnn '` immediately before writing.
- Long tasks are time-boxed; the coordinator keeps a heartbeat (~25 min) and a pause-point paragraph in STATUS with the resume list.
- **Give each parallel agent its own number range for every shared id series.** Write the range in the brief: blockers, open questions,
  finding ids. "The next free number" collided three times in one day *(worked example)*. Each merge then renumbered the rows and every
  reference to them, file by file. A range works the way a refdes block per sheet works.
- Give each agent a scratch folder named for it. The session scratch area is shared, and another agent overwrote a helper with a generic name.
- **A fan-out on one document works with a hand-off file between the owners.** Each agent owns disjoint files and writes one
  hand-off file that the others copy from. One agent owned the spec text and another owned the simulation values, with a
  values-of-record file between them *(worked example)*. Nobody edits a value in a copy. A new value goes into the hand-off file
  first, and each copy follows it.

### 1.1 Worker briefs
A vague brief costs a rework round. Brief every worker from `templates/AGENT_BRIEFS.md`.
- **Eight parts, in order**: persona, goal, inputs, scope fence, guards, done means, report and flags. The goal is a result
  someone can check. Done means names the exact commands and the numbers that must come out.
- **Keep each persona broad**. A schematic, layout or power persona sees the whole job. Hyper-specialised roles miss the
  problems between disciplines.
- **Every persona is at the top of its field**, worker or reviewer. Write it as a senior practitioner with decades of shipped
  products, and expect that depth.
- **Guards limit what an agent changes, not what it notices**. A problem or an idea outside the fence goes under FLAGS, with its
  file and line. The agent does not act on it. The coordinator routes each flag.
- **Run the development loops** of the template on every task. A pre-mortem comes before it. Another model family reviews the
  diff after it. At each gate, rebuild from a clean checkout, and sweep the areas no one touched.

## 2. Commits
- Explicit paths only (`git commit -m … -- <paths>`), never `git add -A` in a shared tree. But explicit paths isolate FILES, not hunks: a shared record
  file carries other agents' uncommitted edits. Before committing one, `git diff -- <file>` and confirm every hunk is yours, or stage the exact edit:
  ```
  cp file /tmp/mine; git show HEAD:file > /tmp/base; <apply your edit to /tmp/base>
  blob=$(git hash-object -w /tmp/base); git update-index --cacheinfo 100644,$blob,file; git commit -m "…"   # index only, no pathspec
  ```
  The shorter way: stage your hunk with `git apply --cached` of a patch that holds only that hunk. Check that the index holds
  one file. Then commit with no pathspec.
- `git commit -- <path>` commits the working-tree state: a `git rm --cached` untrack is re-added while the file exists on disk → index-only commit.
- Stage and commit a `git rm`/`git mv` set in ONE command; the next agent's bare `git commit` sweeps a staged set into its commit.
- After an explicit-path commit of a generated set: `git status --short <paths>` (globs skip siblings silently).
- Write the commit message from `git show --stat`, not from what you believe you staged.
- **Commit under the agent's own identity**: `git -c user.name='<agent>' -c user.email=<agent>@localhost commit …`. The owner's commits keep the
  owner's identity. `scripts/gate_check.py --release` checks the author of the release line, and it holds only while this rule holds.
- **Commit after every meaningful step, gated or not.** A four-hour worker tree (twelve full case rebuilds) sat uncommitted until a `WIP … not yet
  gated` checkpoint; a subagent stops at its turn limit and everything not in HEAD is gone. Checkpoint commits say "not yet gated" in the message;
  the gated commit follows; the coordinator never commits another agent's half-edit but does read the checkpoints when it resumes (SKILL §11.1).
- A worker fork may not spawn agents: it writes the blind-review checklist and the artefact list into its record and hands the round back to the
  coordinator, never skips it silently.
- **A fork subagent stops at ~200 turns.** Plan the task in chunks. Each chunk ends in a checkpoint commit + a STATUS line. When the fork stops,
  resume it (or a new agent) from HEAD with the MEASURED state. Never resume from what the coordinator remembers it was doing.
- **One git worktree per parallel agent — never two agents in one working tree.** Two agents that regenerate in the same tree corrupt each other's kit
  parity and record gates. For example, a kit mirror is compared against a sibling's half-written plate, or a `--check` reads the other's STL. Each
  agent works in `git worktree add <dir> -b <agent-branch>` and commits there from a clean HEAD. The coordinator moves `main` with a mixed reset /
  fast-forward once that worktree's gates are green. A `--copy` / kit-mirror step syncs EVERY plate of record (default, AMS, alternates + sidecars),
  not only the default. A partial mirror is a stale kit that the parity gate reports as a design change (source: plug-cap + case agents, 2026-09-29).
- **Tags follow the gated commit.** Re-point a tag created on a checkpoint or a WIP commit once the gated commit exists (`git tag -f <tag> <gated
  commit>`). The record says so. A tag on a `not yet gated` commit is a false release marker.
- **A chain agent can end between its last gate and its record commit**. Keep every gate log under `build/_check/<chain>/`. The successor
  reads the logs and writes the record from them.
- **A fresh worktree has no gitignored caches**: no STL export cache, no sidecars, no mesh cache. A worktree without the cache re-exports
  every body. Its STL is proof only. The STL of record is the cached canonical export of the main chain, and the order sheet quotes its md5.
  Drift under an unchanged key is still a FAIL (§8 item 3, `dfm-printed-enclosure.md` §7.2), never a cache miss. Copy the set's cache
  sidecars from the main checkout before a checks run. Read every body md5 after the main chain. A path check in a worktree reads dangling
  findings for the ignored files that live only in the main checkout.
- `git checkout -- <set>` restores the tracked STLs too, not only the check records. Prove on a fresh export first, restore afterwards, and
  never commit a partial-run record.
- Never run `git checkout -- <file>` on a shared file to drop your own lines. It drops the open lines of every other
  agent in that file. Remove your lines with an edit.
- **Run `git -C <clone> status` before you use scripts from a scratch clone.** If the folder is not a repository or shows deletions, delete it
  and clone again. A scratch clone of the skill lost files twice in one day: 53 deletions with missing objects, then the whole `.git` **[K]**.
  A script that runs from a clone fails loudly on a broken one (exit 2 with the missing path named), never with a silent skip.
- Run the chains after every merge, before a vendor upload (`case-pipeline.md` §Process rules).
- Ignore `.venv` in the repository before any worktree gets a venv symlink. A broad add in such a worktree commits the link.
- A pull-request merge can race another merge ("Base branch was modified"). Read the merge result before you tag. Re-point a tag set on the
  old main only while it is unpublished. A published tag stays; issue a new tag.
- `gh pr checkout` (tested 2026-10) had no quiet flag; read `--help` of the installed version. A failed call leaves you on the old branch. Read the current branch before you edit.
- Merge a stacked base without deleting its branch. Retarget the child to main first, then delete the base branch. A closed stacked
  pull request cannot be retargeted; open a new one from the same branch.

## 3. Regenerating shared records
- Re-read (re-grep) the row immediately before replacing a status cell; prefer a suffix append over a full-cell rewrite.
- Give each parallel writer of one record a lettered section, never "the next number". Two agents took the same next number
  in one file, and the merge had to renumber. Two writers in one file follow §5.3.
- A matrix/report regenerated while a sibling's yaml is half-written turns every dependent check FAILED: diff the new FAILED ids against HEAD, attribute
  to the one shared cause, restore, report the numbers.
- `--check` gates in the main checkout while others regenerate say nothing about the committed tree: judge on `git archive HEAD` (clone gate).
- Rows that describe a marker (the nod marker, the release phrase) re-trigger the generator that keys on it: describe indirectly.
- Every checker is READ-ONLY on the tree. `--check` builds in a temp dir and exports nowhere. In one case a schematic `--check --out /tmp` still wrote
  `erc.json` into `30-board/layout/`. It replaced the ERC of record with a temp copy's 58 lib-link warnings. `scripts/adopt_gates.sh` fails when `git
  status --porcelain` differs before/after the gates. The PR-check template ends with the same guard. Every skill script answers `--help` read-only
  (argparse), and a project script must too. A script without argparse runs its default WRITE action on `--help`. Until it has argparse, probe its
  usage with `sed -n 1,12p` of its docstring.
- A DECISIONS row with a missing cell or an unescaped pipe in backticks breaks every generator that reads it. Check the cell count per
  row before the round (`release-and-cut.md` §3.1).
- Read `git status` for untracked evidence before you read an adopt-gate FAIL as a record defect. An untracked folder from a concurrent vendor
  round makes a report `--check` STALE in the working tree. The HEAD archive still passes.
- Run the style gate right before the round when another agent commits to the shared log. One line over the baseline fails the round.
- Parallel branches that append rows at the same spot conflict in every record file. Resolve by union: both sides kept, one
  `latest` mark in the status log (the newest), the yaml parsed and the known-issues table checked before the merge commit.
- An append-only log conflicts on nearly every merge, because every branch appends at its end. Mark such logs `merge=union` in
  `.gitattributes`, so git takes both sides. A union keeps an entry twice when two branches carried it. After the merge, list the duplicate
  lines and the id collisions, and remove or renumber them in the merge commit. A history line never goes; only an exact copy does.
- A union is right for new rows and wrong for a row that one side edited in place. A blocker closed on one branch kept its old open
  copy beside the closed one *(worked example)*. A duplicate-line check misses it, because the two lines differ. After every merge of a
  table log, list the duplicate row ids (`grep -oE '^\| [A-Z]+-[0-9]+ ' <file> | sort | uniq -d`). Keep the newest status of each.
- Read the tail of the decision log at the moment you write a row id into a source file, not at the start of the task.
  Other agents can take the next numbers during one chain run.
- Name the selftest parts in the brief. Two agents both named their new block `part i`; the interpreter kept the later definition
  and hid the first. The merger greps for duplicate definitions before the selftest runs, and keeps the file's main guard at
  the end, after every part. A part defined after the guard raises a name error at the call.
- A bare pipe inside a table cell splits the row. A merged row with a missing closing pipe fails the table reader the same way.
  Count the cells of every row the round reads before the round, and write `or` for a pipe inside a cell.
- A file that moves, even one file into a package, is a reorg row in the project file. Without it the path check reports every
  frozen record that quotes the path it left. The live pins follow the file.
- A merge can move a block out of the function that owns it. The product and identity read that belongs in the open path landed
  in a re-clock function, and every run stopped at the revision check. Pin the ownership of such a block with a selftest that
  reads the function source.
- **A merge of a long-lived branch can bring a second rule for the same question.** An example is a second way to mark a file
  approved. Before the merge commit, grep everything that reads the first rule: code, generated text, web pages and readmes.
  One page that still reads the first rule shows a wrong state.
- Never resolve a conflicted data file with `checkout --ours` or `--theirs`. That drops the other side's clean hunks too. Run
  `git checkout -m <file>` and resolve the conflicted hunk only. Then diff the result against each branch, line by line.
- **A merge can carry a value that no decision row holds.** Check each constant that a decision row names against the merged
  code. Restore the row's value, and pin it with a golden vector. A test that needs another value names it in its fixture.
- A worktree has no venv and no vendored skill unless you give it one. Run the main checkout's lint on the worktree files.
  A gate that cannot run there reports nothing; the
  coordinator's merge gate covers it, and the brief says so.
- An agent worktree can start on the default branch, not on the branch the brief names. Before any edit, check that the named
  base commit is an ancestor of HEAD (`git merge-base --is-ancestor`). If not, reset the clean worktree to the named branch.
- A file that a brief cites can live on another branch only. Read it with `git show <branch>:<path>`, and cite the branch and path.
- A copied table header can outlive its data. When a header and the commit message disagree, trust the commit and the run log.
- **A landed decision gets a copy sweep.** Search every document and every yaml for each copy of the old value. Update every copy in
  the same pass as the decision row. Check each hit's meaning first (§4). A blind review found four stale copies that the decision
  pass had missed *(worked example)*.
- One home per rule. A gate tier is an alias of the gate script with a flag, never a second yaml list.

## 4. Blind reviews (the protocol; templates in `workflows/`)
- Freeze: start from a clean tree (`git status --short --untracked-files=no` empty). Run `git worktree add --detach <frozen> HEAD`, then `git -C
  <frozen> submodule update --init`. The skill submodule is empty in a fresh worktree, and the `scripts` link dangles until then. Reviewers read only
  there and write only their own report file in the live repo.
- Hand-off document v-n (`templates/REVIEW_HANDOFF.md`). The reviewer part is the ONLY briefing. It holds the generated header (`scripts/handoff_header.py`:
  board of record, HEAD md5 MATCH, package, case version, clean tree) and the artefacts with md5. It adds the role's checklist, the claims of
  the round (for a delta audit) and the one-paragraph waiver list without reasoning. The verifier annex holds the decision log, the known/open list with
  dispositions and the errata. Only the verifier gets the annex (SKILL.md §5 steps 3 and 4).
- Reviewers never read other reviewers' output nor the author's reasoning (name the forbidden file patterns explicitly in the prompt).
- Keep the tree frozen for the whole review. If a decision lands during the review, give the reviewer the commit id, not the work tree.
- **List the running studies before the freeze.** A study that lands during the round changes the artefact of record, and the
  approval would bind to text that the round did not read. Wait for each such study, or declare a fix-check round for it up
  front. The merge lists every commit and every decision row written after the freeze.
- **The hand-off header names the commit before the hand-off commit.** `scripts/handoff_header.py` reads HEAD when it runs, and
  the commit that adds the hand-off comes after. The frozen worktree is one commit later than the header says. The merge states
  both commits, and `git diff --name-only` between them lists the hand-off files only.
- A blind reviewer does not hold the order history. Check each finding against the measured records before the fix. Then check the date
  of the record. The newest measurement rules, and a reading from an old order can be wrong today.
- A reviewer who reads raw files does not see a rule that lives in a script. State such a rule in the record, beside each value it changes.
- A fault found on one board of a family is a check row for every board of the family, on the same day.
- Measure each reviewer claim on the model before you act on it. A reviewer that reads a render can misread a clearance or a flow direction.
  The adversarial verification bullet below gives the method.
- External models run through a second agent CLI: `agent -p --mode ask --model <m> --output-format text "<prompt>"` from the frozen worktree. The ask
  and plan modes are read-only. `-p` alone has shell access, so never use it for reviews. Keep the prompt ≤ ~30 kB (observed CLI limit, unversioned).
  Name the files in the prompt; the model reads them. The packet ceiling is ≈ 440 kB (observed: the CLI returns 0 bytes above it). Rotate the vendors
  between seats. An EMPTY report is a failure. Retry once with the fallback model and note the substitution. If the retry also fails, write the failure
  into the report and report a tool failure, never zero findings. macOS has no `timeout`. Run in the background and wait on the completion notification or the `^EXIT` line (§5).
- **Pairing that worked for a print kit (2026-09-30):** a **technician persona on the kit folders AS RECEIVED** in parallel with an **FDM DFM persona
  measuring the meshes**. The technician has no repo and no git. It unzips the 3MFs and measures the STLs. Its task: "print the fit-check set and tell
  the engineer whether it fits". The DFM persona measures orientation, overhang angles, seat datums, and slicer keys from the embedded config, not the
  sidecars. The coordinator merged both reports. ONE author agent fixed the findings in two phases (generators, then outputs + kits) with small
  commits. The technician found the two BLOCKERs that every mesh check had passed: an un-instructed irreversible step, and a hardware list into the
  wrong pocket. The DFM persona found the seat that rocked. Trust the reviewer's measurements, and re-measure only where the geometry changed. State
  every deviation from a disposition openly in the decision row.
- **Pairing that worked for a printed case:** four blind reviewers worked in parallel on different models. Their roles were print DFM; mechanical use
  and shipping; slicer and G-code; and the board art of the next revision. Each had a fixed input list, a report path, a ban on edits and on
  state-changing git commands, and the order to separate MEASURED from JUDGMENT. The double-blind drawing round followed (SKILL §5). Act first on a
  finding that two independent agents raise (the missing bosses came from two of them).
- **A second agent writes the user guide from the geometry and the parameter values**, never from the author's description. The writing is
  a cross-check of the design: the guide agent found that the two lid magnets had opposite poles up, a one-way key on a lid meant to close
  either way, before the print **[K]** (`case-pipeline.md` §Interference).
- **The standard protocol** has its home in SKILL.md §5; the mechanics live here. The reviewers are a second model family where one is available (Opus
  beside Claude Code, a second agent CLI's model) + the in-session agent. Brief them with the artefacts and the role's checklist ONLY: no decision
  log, no earlier reviews. Add **one verifier WITH record access** (DECISIONS, KNOWN_ISSUES, BLOCKERS, SPEC + `SPEC_ERRATA.md`, the test plan, netlist
  / mesh of record). The verifier classifies every finding **CONFIRMED / ALREADY DECIDED (row id; does its number still hold?) / REFUTED / PARTLY /
  UNVERIFIABLE**. It adds a **rev-impact** column (ordered revision / arrival bench check / next revision / record only). The merge writes CC rows.
  **Nothing is applied from a review without the verifier's row**. A CONFIRMED item whose closure is a bench step becomes an `ARRIVAL_CHECKLIST` row
  (`release-and-cut.md` §10). Record the already-decided rate per reviewer beside the refuted rate. A high rate means the decision rows do not name
  the fact they rest on, which is the cheaper fix.
- Adversarial verification detail: default REFUTED, and open the cited files. A number about copper carries the script that produced it (a disputed
  clearance is one `Collide` bisection). The verifier re-exports and parses a netlist claim (`<cad-cli> sch export netlist` + a 20-line parser). The
  verifier re-measures a mesh claim with trimesh on the STL of record. Convert coordinate frames before calling a site "missing".
- Merge: apply the verifier verdicts (REFUTED → rejected table with reason; ALREADY DECIDED → the row cited, no new row), and dedupe by defect. Write
  the corroboration matrix, the REQUIRED / OWNER (proposed row text) / DOCUMENT / ACCEPT classes, and an explicit verdict. Add the reviewer quality
  (findings, refuted rate, already-decided rate, empty runs per model) and the counts. Commit with explicit paths.
- Visual inspections: tiles ≥ 40 px/mm with a mm legend burned in, per-net-class highlight renders, the external inspector sees ONLY the tiles
  (copy them into a fresh directory and run the CLI there).
- **A merged review record needs a closing pass after the fix wave**. One blind verifier closes it. Each finding gets one row: the disposition
  row, the artefact line read, and the verdict line in the pin's form. Write the findings as numbered rows in the merge; prose bullets make the
  count a reconstruction.
- Re-test a reviewer's fix to a measurement on real captures before you adopt it. One proposed legend exclusion was wrong for the real
  viewer; the old exclusion held.
- **Brief every reviewer to be sceptical and to recompute.** A reviewer recomputes each headline number from the design yaml and the
  scripts. It compares the model with the layout of record and asks what each closure rests on. It never takes a number from the record.
  One round found a requirement closed on a simplified model; the owner's closure reversed *(worked example)*.
- The author recomputes a reviewer's number too. One reviewer's figure came from a point of another window; the disposition says so.
- **Run the cheap checks before each fix-check round.** Run the stale-number sweep over every document a decision batch touched. Run the
  coverage script: `scripts/traceability.py --check` (every R-xx with an entry and a T-nn row, every decision row traced). Check each stale hit's meaning before you replace it. Six
  fix-check rounds ran before one found no MAJOR, and most of their findings were of this kind *(worked example)*.
- External reviewers can grade on another scale (High / Medium / Low). State the mapping to BLOCKER / MAJOR / MINOR before you count
  findings across rounds. A fix-check repeats old ids as closure rows. Count only the rows that are not in a closure state.
- **List an external CLI's models before a run.** The model names change. A retired model name gives an empty report.
- **Run the external CLI once in the frozen worktree before the round.** A CLI can stop at a workspace-trust prompt in a new
  folder and write nothing. The Prepare phase of each workflow runs a one-word prompt and stops the round on an empty output.
  The trust flag is the owner's choice: the owner decides what an outside tool may read (kickoff E5), in a decision row.
- **An empty external report on a seat is a tool failure, not zero findings.** The seat then ran on one model family. The merge
  names each such seat in its first line and in the verdict. The owner decides whether to rerun them (`workflows/README.md`).
- **Split a large upload for a web reviewer.** A browser reviewer can refuse or truncate a large file set. Send the package in parts.
  When a run fails, retry on a smaller set, and record the split in the merge. Split by discipline, so each part carries its own
  checklist. Redact the package first: no licensed model, no confidential file, no private name.
  About 300 KB per chat worked. Larger uploads failed or came back truncated *(worked example)*.
- **Read the whole reply thread of a browser reviewer**. A model can show an error and then post a real answer below it. Scroll to
  the end before you record a failed run.
- **Tell every reviewer to verify values by a live search**. A part rating, a fab limit or a clause of a standard needs a live source
  with its address. A value from model memory is a finding of its own. The verifier rechecks each cited source.
- **Triage as a realistic sceptic.** Ask two questions per finding. Could it change copper, a part, an assembly step or a test verdict?
  Is its margin thin, or did the design change since its last pass? Two yeses make it gating. Otherwise record it, and do not gate on
  it. No pedantic engineering, and no missed item that a bench would find in the first hour.
- **A milestone gets a fresh double-blind round.** The round types, the roster cap and the fix-check stop rule are in the SKILL.md §5
  table. Merge into one disposition per discipline. Each row reads FIX, OWNER, CLOSED or REJECTED.
  Check every BLOCKER and MAJOR against the frozen package before its row is written. Bring the owner one recommended option per OWNER row.
- **A persona panel (§4.1) gets the fix-check round of the SKILL.md §5 table too.** One large panel's fixes made one new MAJOR
  *(worked example)*.
- **After a change to a judging rule, trace one case through every table that the rule feeds.** A fix to one table can leave a
  sibling table with no guard for the new case.
- **Apply a recommended value in the writer's worktree, run the full gate set, then commit.** A verifier's recommendation can
  fail a gate that the verifier did not run.
- **Set a reviewer model's output limit to cover its reasoning and its answer.** Where reasoning counts against the output
  limit, a model at full effort can use the whole limit and return no answer. Treat an empty or cut-off answer as no review,
  and rerun it (the empty-report rule above). If you lower the effort to fit the limit, count that answer as a shallow
  cross-check only.
- **Keep a reviewer call under the time limit of its gateway.** A gateway can cut a call that sends no byte for some
  minutes, even with streaming. A large reasoning model on a long prompt passes that time. Lower the reasoning effort,
  or take a faster model of the same family. The line above says how to count an answer at a lower effort. Keep each
  prompt under the context limit of the model.
- **Give each review pass the datasheet note of every IC that its question names.** A reviewer without the note guesses
  a pin polarity. Rate a pin-polarity claim only after you read the note yourself.
- **Find the part on the board before you plan a fix.** A row in a frozen copy of a list is not a part of the board.
  Find the part in the netlist and in the board file.
- **Render the face before you call a silk mark missing.** A generator can write a clipped mark as a polygon, not as a
  text. A review that lists text items reports it as absent.

### 4.1 Persona panels
A package and a checklist find what the checklist names. A persona finds what one kind of expert fears. Assign personas in every
round, from `templates/REVIEWER_PERSONAS.md`.
- **Give each persona a mindset, a method and a slice**. The mindset says what the reviewer fears. The method says how it tests a
  claim. The slice is the part of the package that persona needs.
- **Cover the whole life of the product**. The roster runs from the fab CAM engineer and the first bench hour to power, SI, PI and
  assembly. It continues to firmware, field failure, a test-validity red team, cost, simplicity and a new user. It ends with safety,
  daily lab use, fleet deployment and five-year maintenance.
- **Run each persona on at least two model families, blind**. Rotate the families between rounds. Redact each slice, and keep it
  small enough for a browser reviewer.
- **Every persona verifies values against the primary source by a live search**. It cites the address and page. It marks a value it
  cannot confirm UNVERIFIED, and it recomputes each number itself.
- **The coordinator verifies every BLOCKER and MAJOR before the owner sees it**. Check each one against the repo and the cited source.
- **Settle a disagreement between personas against the datasheet**. Two personas can read one part in opposite ways. A sceptic's
  cross-check found two BLOCKERs of one reviewer refuted by another reviewer's datasheet read *(worked example)*. Read the primary
  source yourself, and record which reading holds.
- **Run a sceptic pass before the owner sees a claim**. Default each BLOCKER to refuted, then open the cited source and the repo.
  One cross-check refuted several confident BLOCKERs of one round *(worked example)*. Bring the owner only what survives.
- **A large panel on several model families finds independent confirmations**. Count a finding raised by two or more families as
  strong evidence. Three families found the same height error in one round *(worked example)*. Dedupe by defect, and keep the count.
- **Misses cluster between disciplines**. Thirteen rounds of domain personas missed a signal direction across a model-to-pin-table
  boundary *(worked example)*. They also missed a wrong fastener standard, a sense assumption, a stale model and an unwalked power
  state. Add interface, standards, model V&V and metrology personas beside the domain ones.
- **Run the review loops without personas** on their stated schedule (`templates/REVIEWER_PERSONAS.md`). They are blank slate,
  pre-mortem, assumption audit, consistency and trace sweeps, teach-back, coverage map and a review red team.

## 5. Background jobs and the machine
- **Long chains run in the BACKGROUND and are waited on by the harness, never by a foreground loop.** Every job writes its own log. It ends the log
  with `echo EXIT $? >> log`. Use `python -u`, because a redirected Python block-buffers. Start the chain with the harness's background-run option (or
  `nohup … &`). Wait on the `^EXIT` line with the harness's completion notification or its monitor primitive. Current harnesses refuse a foreground
  `sleep` / `until` loop. Where a harness still allows it, its per-call timeout bounds the loop (600 s per tool call in Claude Code). This page states
  that limit once, and every other mention points here. Run several jobs at once only through the pool (§8 item 1; never two FEA pools). A non-zero
  EXIT line stops the chain.
- Keep the machine awake (`caffeinate -dimsu` in a background shell) while agents run overnight. Agents die on sleep and on API 500s. Resume them by
  message with the MEASURED state (board md5, counts, last commit), never from memory.
- **The machine can panic under load** (two macOS kernel watchdog panics on one review day: slicer + mesh checks + several agents). Commit small and
  often: one commit per generator change, one per regenerated output set. Write review reports INCREMENTALLY to their file, a finding at a time, not
  at the end. Use one worktree per agent. Never run two mesh / slicer pools at once. After a panic, resume from the MEASURED state (`git status`, last
  commit, the report file on disk), never from memory.
- Parallel router JVMs SIGTERM each other; one JVM at a time, `-mt 1` for determinism.
- The browser driver can report "browser already running". Stop the driver's own Chrome profile, and delete its `Singleton*` files.
  Then list the pages again. The driver's screenshot tool writes only inside the workspace roots. Save under the main tree's ignored
  build folder, and copy the file into a worktree outside those roots.
- Owner offline: list owner-only items (orders, gate cells, hardware records) at the pause point, never attempt them; kill a long chain early when an
  owner addition arrives through the coordinator.
- **Rerun a flaky gate once before you read it as real.** One adopt run failed at its clone step. The standalone clone gate passed on the
  same HEAD, and the rerun passed every step. Report both runs in the chat report. A second failure is real; one is a rerun.
- **A module loaded twice has two copies of every class**. A shim that loads a module by path beside its package import gets a second
  copy of `Nack` and `Port`. An `except` on one copy misses the other. Load once, or rebind the shared classes after the load
  (`references/software-track.md` §3).

### 5.1 A shared remote simulation host
Heavy solvers can run on a second host beside the main machine. `references/high-speed-si.md` §6.2 says which jobs go there and how to
prove the host. The rules below keep the host safe and the jobs alive.
- **Install nothing on the host.** Every tool lives in a container image pinned by digest. A runner syncs the repo subset a job needs,
  runs the job in the image and fetches the outputs.
- **Publish no port, and never use host networking.** Run each job with the network off (`--network none`). A solver needs no network.
- **Run the container as the caller's uid and gid** (`--user "$(id -u):$(id -g)"`). Output files then belong to the user, not to root.
- **Keep licensed files out of every image.** Copy them to a private folder on the host for the run only, and never push them.
- **A job outlives the link.** Start it detached on the host (`setsid nohup … < /dev/null &`), with its own log. Fetch the outputs
  later. A sleeping laptop or a dropped link then stops nothing.
- Put the detached command on its own line, with its own redirects. In `a && b && setsid cmd &` the shell backgrounds the whole list.
  The subshell then holds the SSH channel open, and the client hangs.
- A script run as `bash -s` reads itself from stdin. Give every inner `ssh` or container exec `</dev/null`. Otherwise the inner
  command reads the rest of the script.
- **A host with no Docker can still run the pinned image.** `docker export` gives the root filesystem. Add a `metadata.yaml`, and
  import both as a split system-container image (LXD). The root filesystem has no init. Set the init command (`lxc.init.cmd`)
  to `/bin/sleep infinity` in the profile. Run the container unprivileged, with no network device.
- **Purge everything when a lent host goes back.** Delete the containers, the images, the profile and the job
  storage. Then list each kind again and confirm that it is empty.
- Retry only on link errors: SSH exit 255, and the rsync codes for a dropped connection or a timeout. A missing remote path is an
  answer, not a dropped link. A retry loop on it held one fetch for half an hour *(worked example)*.
- **A multiplexed SSH session can hide a broken key login.** The open master connection keeps working after the server stops taking
  the key. Test a login path with `-o ControlMaster=no -o ControlPath=none`.
- Pipe a public key on stdin to append it (`ssh <host> 'cat >> ~/.ssh/authorized_keys' < key.pub`). A key comment with an apostrophe
  breaks a quoted `echo`.
- Use key login only. Write no password, key or token into any file, log or brief.
- **A kill that removes only running containers leaves queued jobs waiting.** A queued job keeps polling for its lock and can
  start hours later. Stale queued jobs held one serial lane for a day *(worked example)*. Purge the queue before new work. Stop
  each waiting runner process, then list the processes and the containers again.
- Never rewrite a queue file that a `while read` runner is reading. The shell reads ahead, so the runner has already taken the
  removed line. Its offset then falls mid-line in the new file. Stop the runner and start a new one on a new file.
- A dispatcher that deletes the first queue line after each submit has the same race. A reorder during a submit makes that line
  a different run, and the dispatcher deletes it. Make the dispatcher delete by run id, never by position. Until it does,
  stop it before you edit the queue.
- **Start a compute ledger on day 1** (SKILL.md §0 step 6). Append one line per job at submit and one at landing. Each line
  holds the job, host, lane, threads, start, end, result path and a fetched mark. Keep the file
  append-only and committed in the main checkout, never in a worktree. Removed worktrees took their job logs with them,
  and 245 remote jobs were never fetched *(worked example)*.
- **Give each job its own output folder on the host.** A shared remote checkout lets a later job overwrite an earlier job's
  result before the fetch. Otherwise, fetch each result before the next push.
- **Fetch each job's own run folder, never a host's whole results tree.** A whole-tree fetch also carries a killed job's partial
  folder. That folder then overwrites the same run that a later job wrote on another host *(worked example)*. Delete a killed
  job's folder on its host.
- **Check the provenance of every landed result before you use it.** Name its job of record: the latest job with rc 0 that wrote
  that run folder. Compare the local result with that job's copy by md5, or the local file time with the job's log end. Then run the
  result's own sanity test. One check of 16 results found one overwritten result and two invalid ones *(worked example)*.
- A firmware build runs offline in a pinned toolchain image, with the network off. Start each run from an empty build folder.
  A partial clean of the build folder breaks the next incremental run.
- **Never push a records folder with `--delete` to a shared remote checkout.** A later push deletes the records that an earlier job
  wrote there before the fetch, and job files that are not fetched yet. Three records were lost that way in one day *(worked example)*. Write remote outputs under the
  ignored build folder, and pull them from there. Rebuild a lost table from its job log.
- After a host outage, read the result code file and the end of the log of each parked job before you queue its rerun. A parked job
  can have ended on its host. A runner can write the result code file minutes after the job ends.
- A smoke job uses the production form of the run: a short copy of a queued job. Read the speed of a lane from the first steps of
  the real model, not from a coarse smoke.
- For an unattended period, give each lane one chained job. It does its runs in order and logs a result code for each run. The
  remote host then needs no dispatcher and no key.
- **A lent host can reboot.** Keep each chain short. Keep a resubmit list in the checkpoint file. After a reboot, remove only the
  locks of jobs that are dead. Check each lock's process before you remove it.
- **A queued batch goes stale when the owner moves a value it holds.** Stop each queued runner at once. Comment out its queue line
  with the reason, and requeue on the new record.
- A shared host can pass its start gate on other users' load and hold a queue for hours. Check the held slots, not only the queue.
  Move a decision run to an idle lane.
- A remote job folder with no command file and no log after hours means the job never started. Check the folder before you wait.
- Run a fetch from the checkout that submitted the job. A runner that names the remote folder after the checkout finds nothing from
  another one.
- **A run outlives the coordinator too.** Start each long run detached, and write a resume file beside the study. It lists how to
  check, fetch, compare and clean up each run. A fresh session then resumes from the file, with no memory of the last one. One
  overnight loop ran about 30 runs that way while the coordinator was offline *(worked example)*.
- **A watcher re-arms after each landing.** A watcher that fires once and stops misses every later landing. Re-arm it in the same
  step that reads the result.
- A watcher that waits on a job list ends when the list is empty. Start it after the first submit. When a job is gone from the
  host's list, remove its line. Otherwise the watcher never ends.
- **Bound every remote poll with a hard time limit.** An SSH connect timeout bounds the connect only. A host that accepts the
  connection and then hangs stalls the poll. Wrap each poll in a wall-clock limit: `timeout` on Linux, `gtimeout` from
  coreutils on macOS. When a poll times out, probe the lane once more. If that probe fails too, treat the lane as down.
  Move its queued work by the move order below. One dead host held a dispatcher and a watcher for hours *(worked example)*.
- Send only portable job kinds to other hosts. Allow a list of container jobs known to run there; do not block a list of bad
  ones. A job with a host-only interpreter path or CAD tool fails elsewhere. Two such moves failed in one day *(worked example)*.
- **Send a decision run to the lane with the earliest estimated finish.** This refines the idle-lane rule above. Measure each
  lane's rate with one reference job per job kind. A fast lane that frees soon can beat a slow free lane. Move a queued
  decision run early, by the move order below. Move a started job only when its estimated finish on the new lane beats its
  remaining time on the old lane. Record the lost run time in the job log when you restart it. A decision run on a lane three
  times slower landed hours late *(worked example)*.
- Keep one slot free on the only host that runs host-only work (CAD, circuit simulation, the case chain). Send the portable solver
  runs to the remote lanes first.
- Check a new lane for the image and the job inputs before you send it work. Each miss fails a job within seconds. A sandbox
  probe is not a lane test: a lane takes routed work only after one real job ends with rc 0. Compare that job's output with the
  same run on a proven lane. A deterministic tool must match byte for byte. Any other tool must agree within a stated
  tolerance, with the cause named (`high-speed-si.md` §6.2). A copied solver runtime gave bitwise-equal results *(worked example)*.
- Read a lane's free disk on its resolved job folder, never on the home folder. One host had a small network home beside
  terabytes of local scratch *(worked example)*.
- Add an extra job to a lane as a trial first. Measure the lane's total throughput and each job's rate. Keep the job only if
  the total gains. A third job raised one host's total by 9 % and slowed each running job by 12 to 21 % *(worked example)*.
  Run the urgent jobs first, and give the extra slot to work with slack.
- Read a queue spread over many hosts from the hosts themselves, in one view. A live runner with a start file is running. A live
  runner without one is queued. No runner is dead. The first such view found many jobs queued on one host beside idle ones.
- Move a queued job in a fixed order. Stop its runner (SIGSTOP). Check that it has not started. Then kill the runner, mark the job
  moved, and submit it on the new lane. A job that started in the gap gets SIGCONT and stays. A queued move then never loses progress. A started job follows the
  restart test of the earliest-finish rule above.
- Strip the registry prefix before you compare image names. One container tool lists `docker.io/library/<name>`, another `<name>`.
- Prune dangling images only. `docker image prune -a` deletes every tagged image that no container uses, the lane images too.
- `docker system prune --volumes` removes anonymous volumes only, on current Docker releases. Named volumes stay. List the
  volumes after a prune. Remove each named volume with `docker volume rm`.
- Stopping a local `ssh host 'bash -s' < script` does not stop the remote script. Kill the remote script before a rerun. Give each
  run's containers a unique name, so an old exit trap cannot remove the next run's containers.
- A remote job runs with the runner copy of the checkout that sent it. Merge a runner fix into that checkout first.
- Two local VMs on two machines can answer on the same loopback address and port. A shared SSH control path then reuses the local
  master. Set `ControlPath none` on such an alias, and read `nproc` and the OS release after the first login.
- An arm64 image reads another package archive host than amd64. Pin that host to the snapshot too, or apt stays unpinned with no
  error. Check that each Python wheel the image needs exists for arm64.

### 5.2 Shared licences and borrowed compute
A licensed solver on a shared cluster belongs to other people's work. Your job runs at the lowest priority.
- **Check the licence feature first** (`references/high-speed-si.md` §6.3). Then check write access to the job folder. Key login,
  modules, the scheduler and the licences can all pass while the project area refuses a new folder.
- **Smoke-run every licensed tool end to end before you rely on it**. Run a trivial model through the whole chain: build, solve,
  export and fetch. A tool that opens can still fail at the solve or the export step.
- **Check on a job; do not only wait for it**. At each check, read its log and the scheduler state. From outside, a job that never
  started or stalled looks the same as a slow one.
- **Leave headroom.** Take a seat only when at least two seats of that tool stay free after your checkout. Take one seat at most.
  Take cores only when half of the shared token pool stays free.
- Submit at the lowest scheduler priority. Run batch only, with no idle GUI seat. When the condition fails, wait and check again
  after 15 minutes or more. Never retry in a tight loop.
- Release a job of yours that blocks another user's queued job, at the next check.
- Work in a private folder (mode 700). A licensed vendor model may enter that folder for a run. It never leaves it, and it is purged
  at the end. Commit only summary metrics and plots from it, never geometry.
- **Clean up when a set ends**. Remove every file of yours from each host: project folders, scheduler logs, temp and result folders.
  End every session of yours. Record a cleanup table per host with the commands and a final empty listing.
- Name no company host, path, licence server or ticket in a committed record. Add those terms to the public leak gate.
- **Run only when nobody waits.** Before each submit, check that no other user waits for a licence or a host. When the cluster
  stays full, keep the work going on the open solver under an agreed rule (`references/high-speed-si.md` §6.3).
- Give every solver session a time limit inside the batch job. Kill the session's processes on a timeout, and skip the solve when
  the build failed. A session that never started held a seat for about an hour *(worked example)*.
- A job waiter treats an empty scheduler answer as unknown, not as done. One dropped SSH link made a chain collect a running case
  and skip the next submit *(worked example)*.
- Load the licence environment inside every scheduler job shell. Without it, the tool asks the default pool for features it does
  not hold. The message reads like a version error.
- Give the memory limit in the form the scheduler documents, and test a one-line job first. A memory reservation in the wrong
  field can make an idle host unschedulable.
- A link that dangles on one host can be live on another that mounts the same home. Check every host that mounts it, and search
  the runner scripts for the path, before you remove anything in a shared home.
- A document that says how to use a remote host is not a permission to use it. After a host is purged, ask the owner before the
  first file goes to it. The owner's word comes first, then the set-up.

### 5.3 Shells, scripts and worktrees
- Bash reads a running script as it goes. Lines appended to it run at the end of the current run. Never edit a script while a job
  runs it.
- zsh does not split an unquoted variable into words. Write a loop that builds argument lists as a bash script.
- A new worktree lacks the ignored inputs: the virtual environment, downloaded tools and generated contact files. It also lacks
  the skill submodule until `git submodule update --init`. Ignore `.venv` first (§2). Then link the environment and the
  ignored tool files (a router jar, for example) from the main checkout. Regenerate generated files. Do not link them. Then check
  every input before a chain starts. A chain does not look for the jar at the start. Without it, the router step fails late
  with "Unable to access jarfile".
- Two writers can share one file if each owns named sections and edits by exact replacement. Check the file's modification time
  before a scripted write, so a concurrent edit is never lost.
- An exact-replace helper must assert that the old text is not empty. Python's `str.replace("", x)` puts x between every character.
- Check an edited script with `bash -n` before you restart it. Start a watcher with `nohup bash -c '...'`, so a `pkill -f` for
  the runner does not kill the watcher too.
- `pgrep -c` exits 1 when nothing matches. In `n=$(ssh host 'pgrep -c x') || n=99` an idle host reads busy. Add `; true` in the
  remote command. Match with a bracket (`[r]unner`), so the probe does not count itself.
- After `eval "set -- $line"`, the positional parameters are the command's arguments. Save a wrapper's own arguments in named
  variables first. Run `git diff --stat` after any shell wrapper that touches files.
- Run `--help` only on a script whose header shows an argument parser. A script without one starts its full job on any argument.
- Match a log for completion on the wrapper's exact last line. A grep for "done" matched a package install line.
- macOS strips every `DYLD_*` variable when a protected system binary starts, such as `/bin/bash`, `/usr/bin/env` or
  `/usr/bin/nice`. Export such variables inside the job script, after the shell starts.
- For a copied runtime, set `DYLD_FALLBACK_LIBRARY_PATH`, not `DYLD_LIBRARY_PATH`. The fallback acts only on a missing
  library, so a Python wheel keeps its own bundled libraries.
- `git stash` is shared by all worktrees of a repository. A `git stash pop` in a clean worktree applies the entry of another line of
  work. Do not use the stash in a worktree. Compare against a commit with `git show`.
- A new agent worktree can start at an old commit. Check that the decision row of the task exists before any work. If it does not,
  fast-forward to the branch that the brief names.
- A clean `git status` says nothing about the ignored build folder, and a silent agent can still run commands. Before a takeover,
  look at the live processes of the worktree and at the newest files in its build folder.
- A wait loop on `pgrep -f` can match its own shell and never end. Wait on a file or on a log line. Test each watcher once against
  a condition that is already true.
- A chain step that is a gate ends with one of three last lines: pass, GATE FAIL or BUILD ERROR. A gate FAIL is a reading, and the
  chain can read it. A wrapper that greps a build log must still print the line that says why a build stopped.
- A double quote inside a command string for `bash -c "..."` ends the string. The steps after it do not run, and the job still reads
  rc 0. Check that each step ran before the next job starts. Stop a chain when its first step writes no output.
- Keep your scripts in a folder of your own inside a shared scratch folder. A stray file there can shadow a standard module.
- After a session restart, the dead session's worktree locks block a cleanup. Read the lock reason with
  `git worktree list --porcelain`. If it names a process id, check that the process is gone (`ps -p <pid>` finds nothing). If it names
  none, check that no live session uses the path. Check the worktree for uncommitted and unmerged work, then unlock.
- A batch script that runs tests takes stdin from `/dev/null`. A selftest that calls `input()` on an open pipe that never closes
  waits for ever at 0 % CPU. A selftest calls `input()` only when stdin is a terminal. The `record-round` target of
  `templates/ci/Makefile` and the command runner of `scripts/traceability.py` both close stdin.
- A pipe returns the status of its last command. In `cmd | tail -5 && next`, `next` runs after `cmd` fails. Start every record
  and gate chain with `set -o pipefail`, or read `${PIPESTATUS[0]}` as `scripts/adopt_gates.sh` does.
- The read-only guard of `scripts/adopt_gates.sh` and `scripts/iteration_gate.sh` compares the tree before and after the gates.
  It cannot tell a gate's write from the edit of a parallel agent, and it then reports that the gates wrote to the tree. Run the
  standard and release tiers when no agent writes files, or in a frozen worktree. The inner tier has the same guard.

## 6. Reporting
- Every report, record and README follows `references/writing-style.md`: lead with the result, second person, active voice, present tense,
  one instruction per sentence, at most 20 words in an instruction, plain words, no Latin abbreviations. `scripts/style_lint.py --project`
  checks the written files; the chat report follows the same rules by hand.
- Report before/after per class, not one number (a repo-wide grep count is not a work estimate).
- "Already done by <agent>" in the manifest instead of editing twice; re-read each target line before editing on a multi-agent day.
- Numbers in a record carry the mode they were measured in (check mode vs full run) and the file md5 they refer to.
- **The coordinator verifies a subagent's claim independently before it becomes a decision row.** Two "vendor: no flag" claims were premature DOM
  reads; re-requesting the vendor's analysis API for the md5 in the record flipped them (`references/dfm-printed-enclosure.md` §7). A claim of PASS
  names its evidence (API field, file md5, log line) or it is a claim, not a result.
- **The DevTools-driven browser is its own profile, signed out of everything.** Before any account page (orders, quotes, placement confirmation), the
  owner signs in on that browser's tab once per session. The agent never types credentials, and says so when it lands on a login page. The user-centre
  pages of some sites hang the screenshot bridge. Read them through the page's text and its data requests instead.
- **Browser sessions are shared state.** The DevTools-driven browser can be restarted or re-used by another agent between two of your turns: page
  ids, tabs and the signed-in state are then gone. Re-list the pages, re-derive the id, re-check the sign-in (a fresh tab on the account URL) before
  every upload / read — never act on a page id from an earlier turn.
- **The browser can outlive its driver.** `list_pages` reads "browser already running" while no driver process exists. Check `ps` for a second
  driver; if there is none, close the browser and let the driver relaunch it. The open tabs are lost, so record a round before the session
  ends. The driver refuses file arguments outside the workspace roots. Stage uploads and dumps under `build/_check/<chain>/`.

## 7. Memory, pause points, owner lists
- **Auto-memory (`MEMORY.md` + topic files)** holds what must survive a session. It holds the project's resume pointer (which files to read first). It
  holds owner feedback that changes how to work: "verify live, never cached"; "use parallel agents while I sleep"; "read the rendered image, not the
  geometry". It never holds project facts that live in the repo; those go to STATUS / DECISIONS. Keep one file per feedback item with the date and the
  owner's words.
- **Pause point** (`90-log/STATUS.md`, numbered; skeleton at the end of `templates/90-log/STATUS.md`): it states what happened (rows, commits, tag)
  and what is green. It carries an **owner list**: numbered, each item owner-only (gate cells, payments, replies to the vendor, hardware records).
  Strike an item through with date/time + record path as it closes. The pause point ends with a **Resume** line (nothing running / what is running
  with its log path; read order). Write one whenever the owner says they are going offline, and at every tag.
- **Owner list discipline:** list an item the agent may not do, and never attempt it. When the owner delegates one in chat ("do it"), quote the words
  in the decision row. Do exactly the named actions, and record clicked / not clicked (`references/vendor-review.md` §1).
- **Resume by message with the measured state** (§5): board md5, package, case version, last commit, gates green. Read them from the repo; do not
  remember them. A difference with STATE NOW becomes a STATUS paragraph before any work.
- **Paths in old records:** after a re-layout, frozen paragraphs spell the old paths; the pause point says "paths older than this: `scripts/reorg_paths.py --map`".

## 8. Resource budget and speed — without losing quality or the machine
A host panics (kernel watchdog) when several agents each run heavy tools at the same time. The heavy tools are the geometry kernel, the slicer on a
stack of plates, headless-browser PDF renders and the gate set. The cause is stacked per-tool pools, memory pressure and load, not one slow tool.
Nothing below is a machine constant. Every number is derived from the host at run time or set in `project.yaml host:`. The host's facts (cores, RAM,
the derived pool and floor) are the ENV.md row that `scripts/project.py env` prints on day 1. The rules are in the order they are applied: measure,
audit, then change.
1. **ONE heavy-job pool per machine — `scripts/jobs.sh -- <cmd>`**: a slot semaphore (pool = `host.jobs_max`, default max(1, cores // 4)) and `nice -n
   10`. A gate does not START a job while free memory < `host.min_free_gb` (default max(2 GB, 15 % of RAM)) or load1 > cores. The gate waits, then
   exits 2 after `--wait-max`. The pool's log gets START / DONE lines with wall time and peak RSS. Every generator chain, slice run, render, FEA solve
   and record round goes through it. **Agents never call the geometry kernel, the slicer or the renderer directly** (the Makefile pattern
   `templates/ci/Makefile` wires the targets through it). A generator's own pool (`--jobs`) equals the host pool and nests inside ONE slot. A chain
   holds one slot, and a job started inside a held slot passes straight through. **A multithreaded tool (the CAD CLI, the slicer, the geometry
   kernel's parallel passes) counts as a whole slot and still exceeds it**. The load gate, not the slot count, is the control that sees it. One CLI
   selftest or four gate steps can push the 1-min load past twice the core count on its own. **Mesh checks (the census, print DFM) and offscreen
   renders are heavy jobs too**. Run them through the pool, one slot each, never beside a CAD export outside it. A census with trimesh's default rtree
   ray engine holds rays × candidate triangles. It needs tens of GB for a large body at the census density (one took a 24 GB host down). `embreex` in
   the mesh stack gives trimesh the Embree engine, and the same census runs in seconds under 1 GB (`pitfalls.md`).
   An upload session runs outside the pool; a PDF render does not. A holder that waits behind the load gate holds no slot until its slot
   directory exists in the lock dir. Before an upload session, count the slot directories in the lock dir. If `jobs_max` exist, wait. A
   session started beside a queued holder lands next to the chain that is about to start.
2. **Measure first, then audit, then change.** (a) Measure serially in a detached worktree replica (`git worktree add --detach`). Run one stage at a
   time under `nice` with `/usr/bin/time -l` (macOS; `-v` on Linux) and `uptime`. Record wall + peak RSS per chain, per plate, per record-round step,
   per gate step. The wrapper writes the same two numbers into the pool log on every job. The retro then sees where the time goes before anyone
   parallelises. Two cases from `pitfalls.md`: a selftest sleeping was most of a "slow" chain; a fresh checkout's one artefact is an mtime freshness
   guard that fails. (b) Audit redundancy from git, not from memory. Diff the sidecars per commit over the day: slices on unchanged inputs,
   byte-identical re-renders, record rounds per day. A sliced plate file carries a fresh UUID, so every redundant slice is a tracked-file change. (c)
   Only then change, one knob per commit. Name each gain correctly in the trade table. An incremental-slice rule is a records-churn fix when the
   slicer itself costs seconds. A wrapper is a stability fix. An engine switch is a time fix.
3. **Caching policy.** Previews regenerate on every run (seconds with the preview engine, item 6). **Expensive geometry of record may be cached ONLY
   on an inputs + engine key**. The key is the SCAD text and every file it includes, the preset's merged yaml, and the engine binary and its version.
   Every export, cached or fresh, carries the sidecar md5 as a **determinism check**. Canonicalise the mesh (`dfm-printed-enclosure.md` §7.2), THEN
   record the md5. A different md5 under an unchanged key is a FAIL row, never a cache miss. `--no-cache` forces the export. Caching of the
   non-geometry steps stays behind a `--check` that re-derives the md5s, so skipping is safe by construction. These steps are slicer runs, browser PDF
   renders (document md5) and index builds. A slicer run keys on the STL md5 + settings md5 + slicer version in the sidecar. The incremental rule is the default, and
   `--all` is explicit. **Regenerating everything once is the best audit of the records**. A full regeneration with the caches off is what finds a
   sampler that was never seeded (every recorded census one random draw). It also finds a body that a canonicaliser had left non-watertight for weeks.
   The caches had hidden both. Do it once per engine switch, once per rule-set change, and once before a cut. The job wrapper (item 1) is in place
   BEFORE a regenerate-everything run so the chain cannot overload the host.
4. **Serialize the record round**: one lock on the machine (`make record-round`: an atomic `mkdir` lock). Run it once per batch of commits, never per
   agent or per commit. Agents commit generators + outputs and leave the round to the coordinator or the last agent of the batch. The documented order
   (`release-and-cut.md` §3.1) is a fixed point. The second `release_report` pass runs only when `traceability --check` says the matrix changed. The
   index and PDF steps are skipped when their `--check` passes.
5. **Concurrency budget**: at most `host.jobs_max` writing agents with heavy work at once. The pool refuses the next job, not the agent. Read-only
   reviewers are unlimited but told not to re-slice or re-render. Use one worktree per writing agent (§2).
   When `host.jobs_max` is 3 or more, keep one slot for light checks only. The coordinator starts long solver runs and other
   heavy jobs in at most `jobs_max - 1` slots; `scripts/jobs.sh` has no reserve option. At a smaller pool, send long solver
   runs to a remote lane (§5.1). Two long jobs held two slots of a three-slot pool for hours. Load from outside the
   pool kept the load gate shut, so light writer checks queued for over an hour with one slot free *(worked example)*.
   Before each start, the coordinator counts the writing agents with heavy work from the worktree list and the live agent
   list. It starts a writer only below the cap. When a count finds one over the cap, pause the least urgent writer at its next
   commit. Never stop a writer in the middle of a record edit. A fourth writer once slipped past a cap of three *(worked example)*.
6. **Geometry engine — previews on the fast engine, geometry of record on the engine that passes the mesh gates.** The 2021.01 OpenSCAD release's CGAL
   kernel is slow (minutes per body). The snapshot build ships the Manifold backend, `--backend=Manifold`. `openscad --help` of a snapshot lists
   `--backend arg: 'CGAL' (old/slow) [default] or 'Manifold' (new/fast)` **[V, OpenSCAD manual, wikibooks "Using OpenSCAD in a command line
   environment", 2026-09-30]**. Older snapshots take `--enable=manifold` **[K]**. The snapshot installs beside the release (`brew install --cask
   openscad@snapshot` on macOS; the AppImage / `openscad-nightly` package on Linux). It is **measured 100–270 × faster per body and byte-deterministic
   [V, the worked example below]**. But faster and "the same bbox and volume" is not rule-equivalent. On real bodies the Manifold meshes can carry
   defects the CGAL meshes do not have. These are odd edges (not watertight in any export format), a membrane, sub-minimum regions under print DFM and
   a spurious intersection. A signed-volume sum cancels internal faces, so volume agreement proves nothing. **The rule**: Manifold for every PREVIEW /
   PNG (seconds, pixel-indistinguishable). **STL exports OF RECORD stay on the engine that passes the chain's own mesh gates** (watertight, census,
   print DFM, interference) on the bodies of record. An engine is judged by those gates, never by bbox / volume agreement. `engine:` is a per-preset
   yaml key (`case.presets.<name>.engine`, `case-pipeline.md`). The case pipeline detects the snapshot binary (`tools.geometry_cli_snapshot`, or
   `openscad --help | grep -q backend`) and passes the flag for previews. Re-test Manifold per OpenSCAD release (one full regeneration through the
   gates, item 3). When a release passes, the switch is one record round in one commit: "engine switch, md5s re-baselined". Never mix it with a
   geometry change, because tessellation differs and every STL md5 moves. Use `-q` always, and per-body exports, never a whole-assembly re-render.
   With the fast engine, the CAD export is not the slow step of a chain. A kinematic sweep (hundreds of poses) or an animation becomes affordable as
   previews. The pool's slots (item 1) go to the mesh checks and the slicer.
7. **Preview, not render, for pictures**: concept / review / kit `faces/` PNGs use the OpenCSG preview (`openscad -o x.png --preview`, seconds). Use
   `--render` (the full kernel) only for geometry of record, that is STL exports and gates. Also use it for a picture whose rule needs the booleans
   resolved (a mark coupon's recess floor, a section view). The render set says which it is per image.
8. **Slicer / browser**: run the slicer CLI as one process per plate, never parallel plates (one plate is already multi-threaded). Render PDFs with
   one headless browser instance, reused across the document set.
9. **Shorter loop for small tweaks**: a subagent round trip costs minutes of overhead. Criterion: **one yaml value or one emitter string = the
   coordinator edits it and runs ONE preview through the wrapper inline**. **A new feature, a new gate, or anything touching the records = an agent
   with its own worktree**. Restructures and full rounds are delegated; colour, a position, a label text are not. A value no generator reads (a
   sidecar row, a text cell) is an inline edit with no chain re-run: run the generator whose `--check` says STALE, nothing more. The inner tier runner
   (`scripts/iteration_gate.sh -- "<generator> --check" "<grader>"`) is that loop under the read-only guard.
10. **The project's CLAUDE.md carries the five operating lines** (`templates/CLAUDE.md` "Agent operations": wrapper only, ≤ pool writing agents,
    one record round per batch, the caching + engine policy, one-knob changes inline) with the host's pool number filled from `scripts/project.py env`.
11. **Check the free disk on a schedule during a long agent run.** Set a floor. Under the floor, remove only the worktrees that are merged
    and clean, and report each removal. Never remove a worktree with uncommitted, unmerged or unfetched work. The compute ledger of §5.1
    names the jobs that are not fetched. Measure a cache by file type before you size or delete it. A result cache can hold its inputs
    too: one cache of 20 GB held under 1 GB of results *(worked example)*.

<!-- worked example: begin (2026-09-30 — the one fenced example of this reference; the rules above are the generic form) -->
Worked example — one measured round on a 14-core / 24 GB laptop, three agents, a two-piece printed case with a lid chain and a caps chain:
- Trigger: two kernel watchdog panics in one day at load ~40 — two OpenSCAD chains (each a cores-2 pool), the adopt gates (4 steps) and the
  traceability matrix at once = 36–40 runnable processes on 14 cores. Measured alone: the adopt gates at 4 steps reach load 35; ONE `kicad-cli`
  panelize selftest reaches load 30 (a multithreaded tool counts as one slot and still floods the host).
- Measured serially in a detached worktree replica (`nice`, `/usr/bin/time -l`), cold caches, CGAL 2021.01. Lid chain: 373 s / 5.2 GB peak RSS (65
  pair / iso PNG views alone 123–136 s). Caps chain: 192 s / 8.1 GB. Slicer: 0.7–6 s per plate. Record round: 2.5 min. Adopt gates: 51 s.
- Redundancy audit from the day's 38 commits, sidecars diffed per commit: 93 slices, of which 24 on unchanged inputs. The .3mf carries a fresh UUID
  per slice, so each was a tracked-file change. Of 1119 OpenSCAD runs, 755 produced byte-identical output. The day had 9 record rounds.
- Changes, one per commit. First, the wrapper: pool = 14 // 4 = 3 slots, floor max(2 GB, 15 % × 24 GB) = 3.6 GB, load gate 14. Every OpenSCAD / slicer
  / Chrome / chain / `make check` goes through it, and the generator pools are 3 instead of 12. Second, incremental slicing by the `--check` rule (20
  plates current, 0 re-sliced on an unchanged tree). Third, `make record-round` under one lock, with the second report pass only when the matrix
  changed.
- Engine test, same SCAD of record, one body at a time: snapshot 2026.09.30 `--backend Manifold` exports 100–270 × faster. The bbox is equal, the
  volume is equal to 2.4e-6, and the PNGs are byte-deterministic. But the snapshot FAILS the chain's own mesh gates. The tray and the shell carry 11
  and 6 odd edges (not watertight in every export format tried). The shell has a membrane. Print DFM finds sub-0.9 mm regions. A 18.6 mm³
  fixture–board intersection is absent from the CGAL meshes. Decision: Manifold for every PNG preview (the 65 views 123–136 s → 13–15 s per chain).
  STL exports of record stay CGAL per preset (`engine:` key), with a re-test per snapshot.
- Regenerating everything once with the caches off found two latent record defects. First, the census sampler was seeded through `np.random.seed`
  only. trimesh ≥ 4 ignores it, so every census JSON of record was one random draw. The fix seeded it explicitly and re-baselined the records, with 0
  FAIL everywhere. Second, the STL canonicaliser dropped a 2e-5 mm sliver that carried the connectivity between two near-coincident vertices. That
  left one cap non-watertight for sixteen releases. The fix snaps the closest pair first, then drops what collapsed. Bodies without slivers keep their
  bytes.
- Steady state after the round: lid chain 129 s warm / 5.8 GB through the wrapper, zero panics, one record round per batch.
<!-- worked example: end -->
