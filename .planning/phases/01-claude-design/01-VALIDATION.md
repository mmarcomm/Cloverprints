---
phase: "1"
slug: "claude-design"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-09"
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `01-RESEARCH.md` § Validation Architecture. The per-task map is filled in by the planner (task IDs do not exist yet).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test` (built into Node 22) for logic; Playwright 1.63 CommonJS (`.cjs`) scripts for pages. No `package.json`, by design |
| **Config file** | none — Wave 0 creates the scripts under `tools/` |
| **Quick run command** | `node --test tools/ && node tools/verify/css-vars.cjs --known tools/verify/css-vars-known.json` (strict `node tools/verify/css-vars.cjs` once plan 01-10 removes the known list) |
| **Full suite command** | `node --test tools/ && node tools/verify/contract-check.cjs --defaults && node tools/verify/site-check.cjs --widths 1440,390 && node tools/verify/inventory.cjs --diff && node tools/verify/propagation.cjs --require .btn--primary,.btn--dark,.btn--inverse,.btn--chip,.link-text && node tools/verify/form-check.cjs && node tools/verify/product-check.cjs && node tools/verify/css-vars.cjs --dead && node tools/design/validate-artifacts.cjs --system && node tools/tokens/tokens.cjs status` (plan 01-10 Task 3; the routine suite after a user tweak drops the inventory diff and `--defaults`) |
| **Estimated runtime** | ~30 seconds (site-check baseline loop measured at 6 s; extra checks 10–20 s) |

---

## Sampling Rate

- **After every task commit:** Run the task's own `<automated>` command (per-task map below), then the quick run command
- **After every plan wave:** Run `node tools/verify/site-check.cjs` plus `node tools/verify/inventory.cjs --diff` (from wave 3 on; the tools exist after wave 2)
- **Before `/gsd-verify-work`:** Full suite must be green and orchestrator checkpoints C1–C4 and C6 signed off; decisions in plans 01-10 and 01-13 recorded
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

One row per task (`1-{plan}-{task}`). Threat refs point to the `<threat_model>` registers in the PLAN files.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 1-01-1 | 01-01 | 1 | TOOL-02, TOOL-03 | T-01-01 | apply writes only whitelisted values; one token reaches the dark button | e2e | `node tools/tokens/tokens.cjs export && node tools/verify/propagation.cjs` | ❌ W0 | ⬜ pending |
| 1-01-2 | 01-01 | 1 | TOOL-02 | T-01-02 | every kind/size/state matches UI-SPEC and D-10 radius; chip label ≥4.5:1 on both stripes | e2e | `node tools/verify/contract-check.cjs --defaults` | ❌ W0 | ⬜ pending |
| 1-02-1 | 01-02 | 2 | TOOL-03 | T-01-04 | diff/apply/status round trip on a temp copy; dry-run writes nothing | unit | `node --test tools/tokens/` | ❌ W0 | ⬜ pending |
| 1-02-2 | 01-02 | 2 | TOOL-03 | T-01-05 | refusals: unknown/added/removed names, bad grammar, map shape, conflicts; type styles not applied | unit | `node --test tools/tokens/` | ❌ W0 | ⬜ pending |
| 1-02-3 | 01-02 | 2 | TOOL-03 | T-01-06 | a token tweak reaches all 15 pages | e2e | `node tools/verify/propagation.cjs --require .btn,.btn--dark` | ❌ W0 | ⬜ pending |
| 1-03-1 | 01-03 | 2 | TOOL-02 | T-01-07 | pre-phase inventory pinned to c555a2f; only listed deltas allowed | diff | `node tools/verify/inventory.cjs --diff --pages index.html` | ❌ W0 | ⬜ pending |
| 1-03-2 | 01-03 | 2 | TOOL-02 | — | site-check green on the catalogue, red on legacy markup | e2e | `node tools/verify/site-check.cjs --pages tools/design/variants.html --widths 1440,390` | ❌ W0 | ⬜ pending |
| 1-03-3 | 01-03 | 2 | TOOL-02 | — | undefined vars and dead selectors detected; known list not stale | static | `node tools/verify/css-vars.cjs --known tools/verify/css-vars-known.json && node tools/verify/inventory.cjs --diff` | ❌ W0 | ⬜ pending |
| 1-04-1 | 01-04 | 3 | TOOL-01 | T-01-09 | Button preview from the sentinel block; no script, key or form endpoint | static | `node tools/design/build-system.cjs --check && node tools/design/validate-artifacts.cjs --system` | ❌ W0 | ⬜ pending |
| 1-04-2 | 01-04 | 3 | TOOL-01 | T-01-09 | whole Design System tree valid, nothing pending | static | `node tools/design/validate-artifacts.cjs --system` | ❌ W0 | ⬜ pending |
| 1-04-3 | 01-04 | 3 | TOOL-01, TOOL-03 | T-01-10, T-01-11 | published privately; snapshot in sync; no share token stored | checkpoint (orchestrator C1/C2) | `node tools/tokens/tokens.cjs status` | ❌ W0 | ⬜ pending |
| 1-05-1 | 01-05 | 3 | TOOL-02 | T-01-12 | cart is btn--icon; Snipcart hooks kept; header landmarks unmoved | e2e | `node tools/verify/site-check.cjs --within ".navbar__actions" && node tools/verify/inventory.cjs --diff --within "header"` | ❌ W0 | ⬜ pending |
| 1-05-2 | 01-05 | 3 | TOOL-02 | — | link-nav 44px; aria-current replaces the active class | e2e | `node tools/verify/site-check.cjs --within "header"` | ❌ W0 | ⬜ pending |
| 1-05-3 | 01-05 | 3 | TOOL-02 | — | footer lists and icons (D-11); no outline suppression; no undefined vars in footer.css | e2e/static | `node tools/verify/css-vars.cjs --known tools/verify/css-vars-known.json && node tools/verify/site-check.cjs --within "footer"` | ❌ W0 | ⬜ pending |
| 1-06-1 | 01-06 | 3 | TOOL-02 | T-01-13 | home hero/CTA buttons inverse kinds with approved labels | e2e | `node tools/verify/site-check.cjs --pages index.html --exclude "header, footer" --select ".btn"` | ❌ W0 | ⬜ pending |
| 1-06-2 | 01-06 | 3 | TOOL-02 | T-01-13 | section, pillar and dark-band links on the contract | e2e | `node tools/verify/site-check.cjs --pages index.html --exclude "header, footer"` | ❌ W0 | ⬜ pending |
| 1-06-3 | 01-06 | 3 | TOOL-02 | — | project breadcrumbs and Nuno Santos badge | e2e | `node tools/verify/site-check.cjs --pages lugar-seguro.html,nuno-santos-landscaping.html --exclude "header, footer"` | ❌ W0 | ⬜ pending |
| 1-07-1 | 01-07 | 3 | TOOL-02 | T-01-14, T-01-15, T-01-16, T-01-17 | form: busy/success/403/500/network/timeout/injection/no-JS; formspree.io only; textContent only | e2e | `node tools/verify/form-check.cjs` | ❌ W0 | ⬜ pending |
| 1-07-2 | 01-07 | 3 | TOOL-02 | — | About banner buttons and links on the contract | e2e | `node tools/verify/site-check.cjs --pages about.html --exclude "header, footer"` | ❌ W0 | ⬜ pending |
| 1-08-1 | 01-08 | 3 | TOOL-02 | T-01-19 | chips aria-pressed/aria-disabled, OOS selectable, icon kept, Snipcart payload carries the size | e2e | `node tools/verify/product-check.cjs --pages product-urban-explorer.html` | ❌ W0 | ⬜ pending |
| 1-08-2 | 01-08 | 3 | TOOL-02 | T-01-18 | size guide, breadcrumbs, link-row strip (about 64px) | e2e | `node tools/verify/site-check.cjs --pages product-urban-explorer.html --exclude "header, footer"` | ❌ W0 | ⬜ pending |
| 1-08-3 | 01-08 | 3 | TOOL-02 | T-01-19 | all three product pages; legacy CSS gone | e2e | `node tools/verify/product-check.cjs && node tools/verify/inventory.cjs --diff --pages <3 product pages> --exclude "header, footer"` | ❌ W0 | ⬜ pending |
| 1-09-1 | 01-09 | 3 | TOOL-02 | T-01-20 | prose links via the contract selector list; FAQ nav and 404 links 44px | e2e | `node tools/verify/site-check.cjs --pages faq.html,404.html --exclude "header, footer"` | ❌ W0 | ⬜ pending |
| 1-09-2 | 01-09 | 3 | TOOL-02 | T-01-20 | policy pages' cross-link nav; legacy nav rules gone | e2e | `node tools/verify/site-check.cjs --pages <6 legal pages> --exclude "header, footer"` | ❌ W0 | ⬜ pending |
| 1-10-1 | 01-10 | 4 | TOOL-02 | — | dead footer-section CSS removed after zero-use proof; store/projects cache-busted | static/diff | `node tools/verify/css-vars.cjs --dead --precheck && node tools/verify/inventory.cjs --diff` | ❌ W0 | ⬜ pending |
| 1-10-2 | 01-10 | 4 | TOOL-02 | T-01-21 | user decides on deleting form.html / css/form.css / loader line | checkpoint (decision) | — | n/a | ⬜ pending |
| 1-10-3 | 01-10 | 4 | TOOL-02, TOOL-03 | T-01-22 | full phase suite green on all 15 pages | suite | the Task 3 chain in 01-10-PLAN.md (full suite command above) | ❌ W0 | ⬜ pending |
| 1-11-1 | 01-11 | 5 | TOOL-01 | T-01-23, T-01-24 | Main board well-formed; no scripts, key or live form action | static | `node tools/design/build-canvas.cjs --board Main && node tools/design/validate-artifacts.cjs --canvas` | ❌ W0 | ⬜ pending |
| 1-11-2 | 01-11 | 5 | TOOL-01, TOOL-02 | T-01-23 | all gate boards and the Mapa board generated and valid | static | `node tools/design/build-canvas.cjs --all && node tools/design/validate-artifacts.cjs --canvas` | ❌ W0 | ⬜ pending |
| 1-11-3 | 01-11 | 5 | TOOL-01 | T-01-25 | canvas published privately; no PENDING refs; user views on phone and PC | checkpoint (orchestrator C3/C4) | `node tools/design/validate-artifacts.cjs --canvas --final` | ❌ W0 | ⬜ pending |
| 1-12-1 | 01-12 | 6 | TOOL-03 | T-01-27 | routine ≤60 lines, three steps, no model id or secret | static | `node tools/design/validate-artifacts.cjs --routine && node tools/tokens/tokens.cjs status` | ❌ W0 | ⬜ pending |
| 1-12-2 | 01-12 | 6 | TOOL-03, TOOL-01 | T-01-26 | real tweak read back, diffed, applied, verified, committed | checkpoint (orchestrator C6) | `node tools/tokens/tokens.cjs status && node tools/verify/propagation.cjs --require .btn--primary,.btn--dark,.btn--inverse,.btn--chip,.link-text` | ❌ W0 | ⬜ pending |
| 1-12-3 | 01-12 | 6 | TOOL-03 | T-01-27 | CLAUDE.md only with consent; final sync | static | `node tools/design/validate-artifacts.cjs --routine && node tools/tokens/tokens.cjs status` | ❌ W0 | ⬜ pending |
| 1-13-1 | 01-13 | 1 | TOOL-01 | T-01-28 | local reproduction of the deploy selection; proposal keeps every site file | static | `node tools/verify/pages-stage.cjs --proposed --strict` | ❌ W0 | ⬜ pending |
| 1-13-2 | 01-13 | 1 | TOOL-01 | T-01-28 | user decides what the deploy publishes | checkpoint (decision) | — | n/a | ⬜ pending |
| 1-13-3 | 01-13 | 1 | TOOL-01 | T-01-28, T-01-29 | workflow parses; published set proven (option A strict) | static | `node tools/verify/pages-stage.cjs --from-workflow --report` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `tools/tokens/tokens.cjs` (01-01), `tools/tokens/tokens.test.cjs`, `usage.json`, `type-styles.json` (01-02) — TOOL-03
- [ ] `tools/verify/lib/harness.cjs`, `lib/contrast.cjs`, `propagation.cjs`, `contract-check.cjs`, `tools/design/variants.html` (01-01) — TOOL-02 / TOOL-03
- [ ] `tools/verify/inventory.cjs`, `baseline-interactive.json` (captured from c555a2f, before any family migration), `expected-deltas/*.json`, `site-check.cjs` (checks 1–6 and 8), `allow-list.json`, `css-vars.cjs`, `css-vars-known.json`, `dead-selectors.json` (01-03) — TOOL-02
- [ ] `tools/verify/form-check.cjs` (01-07), `tools/verify/product-check.cjs` (01-08), `tools/verify/pages-stage.cjs` (01-13) — created by the first task that needs them
- [ ] `tools/design/build-system.cjs`, `validate-artifacts.cjs` (01-04), `build-canvas.cjs` (01-11) and their node:test files — TOOL-01
- [ ] `design/README.md` (01-12); a `CLAUDE.md` pointer only if the user says yes at the C6 checkpoint — TOOL-03 criterion 4
- [ ] `.gitignore` entry for `design/claude-design/inbox/` (01-02)
- Framework install: none (Node built-ins and the pre-installed Playwright)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Design System and canvas open on the PC and on the phone, nothing installed | TOOL-01 | Runs in the user's Claude app, outside this container | Checkpoints C1 / C4: user opens both artifact links on PC and phone and confirms |
| A real tweak in Claude Design reaches the CSS | TOOL-03 | Needs the Artifact tool (orchestrator only) and the user's edit | Checkpoint C6: user changes one token; orchestrator `read`s the artifact → `tokens.cjs diff/apply` → `site-check.cjs` green |
| Real Halyard, Snipcart and Formspree behaviour | TOOL-02 | Typekit, Snipcart and Formspree are stubbed or blocked in the sandbox | After deploy: user checks the product pages (01-08 human-check) and sends one test message from Sobre with and without JavaScript (01-07 human-check; reCAPTCHA is off per D-13) |
| Delete the unused contact-form partial? | TOOL-02 | User decision (removes a public URL) | Plan 01-10 Task 2 checkpoint |
| What the GitHub Pages deploy publishes | TOOL-01 | User decision | Plan 01-13 Task 2 checkpoint, with the `pages-stage.cjs --report` evidence |

Settled before planning (no checkpoint): button radius 10px everywhere, chips and icons 8px (D-10); footer "Depois" (D-11); form states, on-dark error colour #FCA5A5 and success copy (D-12).

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
