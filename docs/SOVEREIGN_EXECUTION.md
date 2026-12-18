# Sovereign execution protocol
Read ATELVIAN_MASTER_PLAN.md first. This file is the initial checkpoint, not proof of implementation.
## Start here
ALPHA: recover Flagship and W15 + genesis/cycle-001, compare actual code against SOV-02–10 and #23; targeted polish only; then native GENESIS and private publishing, CRM. OMEGA: recover shared core and SOMI actual code; agree API/schema/entitlement contracts; implement missing real guest/owner/staff flows and SOMI connection. Neither starts from scratch. Both read existing AGENTS.md if present. Do not overwrite old plans or ledger. Review W15 PR #22 and its stacked ancestors before integration; docs branch based on main intentionally, not a merge of candidates.
## First actions / task registry
| ID | Owner | Status | Next evidence |
|---|---|---|---|
| SOV-01A | ALPHA | NOT_STARTED | Inventory existing Flagship/W15/GENESIS plans, commits, routes, tests; map gaps |
| SOV-01B | OMEGA | NOT_STARTED | Inventory core/SOMI, live vs demo, schemas, deployments |
| SOV-24A | OMEGA with ALPHA review | NOT_STARTED | Agree versioned tenant/config/theme/API contracts |
| SOV-03 | ALPHA | PARTIAL | W15 ledger candidate; targeted visual and physical acceptance |
| SOV-02 | ALPHA | UNKNOWN | Recover actual Flagship plan |
| SOV-05 | ALPHA | UNKNOWN | Audit genesis/cycle-001 and issue #23 before coding |
| SOV-11–13 | OMEGA | PARTIAL/UNKNOWN | W15 demo exists; verify real implementation separately |
| SOV-23 | OMEGA | UNKNOWN | Audit SOMI and owner handoff |
All remaining SOV packages require reconciliation before assigning implementation status.
## Parallel work
Use authorized individual seats, not shared credentials. Each workstream claims task ID, branch, base SHA, files/contracts and expected acceptance in ACTIVE_WORKSTREAMS or equivalent existing tracker. ALPHA owns commercial/design UI; OMEGA owns hospitality core/data/API; shared contracts reviewed by both. Separate feature branches, small PRs, no concurrent writes to same shared files without coordination. No force push, destructive resets, blind stacked merges or production changes. Review actual branch heads before resume. Integrate via reviewed PRs; do not merge unrelated unfinished changes.
## Anti-repeat gate
Before every package: search existing implementation, old plan, PRs and tests; record exact evidence and only missing delta. If already verified, skip coding and carry evidence forward. Reuse shared components. Run targeted tests first, full regression at release gate, not after every trivial edit. No full repeated video audit unless scope changed. Preserve existing quality and functionality; no simplification to pass tests.
## Model routing and budget
Use strongest available coding model (Astra if offered) High for architecture, GENESIS, complex visual and integration work; Extra High only for genuinely critical security/architecture review. Sol Medium/High or equivalent for scoped implementation, tests, fixes; economical available model for docs. Instant for discussions. Actual menu/entitlements may differ; do not invent availability or remaining allowance. Recommend next model and reasoning at package boundaries; user switches manually. Do not assume two weekly cycles suffice. Track actual usage when visible, stop at safe checkpoint before exhaustion, no unnecessary re-audits. Commercial R1 and SOMI R2 first; P1/P2 later. 80% ATELVIAN / 20% VETO strategic allocation, not measured quotas.
## Durable checkpoint
After each package append existing DEVELOPMENT_LEDGER and update CURRENT_STATE, NEXT_ACTIONS, TASK_REGISTRY, ACTIVE_WORKSTREAMS (reuse existing equivalent files, create only missing). Each record: task ID, old-plan mapping, status, owner, branch/base/head SHA, PR, changed paths, acceptance evidence, test commands/results, screenshots, blockers, next exact task, recommended model/reasoning, rollback. Keep secrets and bearer links out of Git. Commit safe progress; distinguish uncommitted changes from pushed commits. If blocked, save evidence and next action, never claim completion. Record architecture decisions and API contracts in existing docs or dedicated files. Keep this initial document as baseline; current checkpoints supersede it.
## Resume prompt
Continue ATELVIAN PROJECT SOVEREIGN, workstream ALPHA or OMEGA as assigned. Read docs/ATELVIAN_MASTER_PLAN.md and docs/SOVEREIGN_EXECUTION.md plus existing AGENTS, ledger, task registry, current state, next actions and active workstreams. Inspect latest branches/PRs/commits and recover verified checkpoint. Reconcile old plans with code; implement only next missing priority delta, preserve premium quality, run acceptance tests, save checkpoint in GitHub. Report next task/model/reasoning and blockers. Do not restart or duplicate verified work.
## Initial checkpoint
2026-12-18: master plan authored on docs/project-sovereign from main. No application code changed, no tests rerun, no deployment. W15 evidence is historical ledger evidence. Flagship, genesis/cycle-001, SOMI and PROMPTENSE full audits outstanding. First next actions SOV-01A and SOV-01B; agree shared contracts before overlapping changes.
