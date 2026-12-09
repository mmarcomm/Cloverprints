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
| **Quick run command** | `node --test tools/ && node tools/verify/css-vars.cjs` |
| **Full suite command** | `node --test tools/ && node tools/verify/css-vars.cjs && node tools/verify/site-check.cjs && node tools/verify/propagation.cjs && node tools/design/validate-artifacts.cjs` |
| **Estimated runtime** | ~30 seconds (site-check baseline loop measured at 6 s; extra checks 10–20 s) |

---

## Sampling Rate

- **After every task commit:** Run `node --test tools/ && node tools/verify/css-vars.cjs`
- **After every plan wave:** Run `node tools/verify/site-check.cjs` plus `node tools/verify/inventory.cjs --diff`
- **Before `/gsd-verify-work`:** Full suite must be green and orchestrator checkpoints C1–C4 and C6 signed off
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

Requirement-level map from research; the planner replaces it with one row per task (`1-{plan}-{task}`).

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| TBD | TBD | TBD | TOOL-01 | T-1-secrets | Published canvas holds no scripts, Snipcart key or live form action | static | `node tools/design/validate-artifacts.cjs --canvas` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | TOOL-01 | — | Design System tree valid (tokens.json list shape, `@dsCard` line 1, bundle vars ⊆ tokens, index v3) | unit/static | `node tools/design/validate-artifacts.cjs --system` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | TOOL-02 | — | Every button and link uses the contract: font, size, focus ring, contrast, one-line labels, no console errors | e2e | `node tools/verify/site-check.cjs` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | TOOL-02 | — | No undefined `var()`; dead selectors removed only after 0 uses proven | static | `node tools/verify/css-vars.cjs --dead` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | TOOL-02 | — | Visible changes equal the UI-SPEC list only | diff | `node tools/verify/inventory.cjs --diff` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | TOOL-02 | T-1-form | Contact form busy / error / success / no-JS paths; constant strings only, allow-listed host | e2e | `node tools/verify/site-check.cjs --only form` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | TOOL-02 | — | Product chips and add-to-cart (aria-pressed, bag icon kept) | e2e | `node tools/verify/site-check.cjs --only product` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | TOOL-03 | T-1-tokens | Token apply refuses values outside the whitelist grammar; byte-preserving edits | unit | `node --test tools/tokens/` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | TOOL-03 | — | One token change reaches every page | e2e | `node tools/verify/propagation.cjs` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | TOOL-03 | — | Routine file exists, ≤ 60 lines, names the three steps | static | `node tools/design/validate-artifacts.cjs --routine` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `tools/tokens/tokens.cjs`, `tools/tokens/tokens.test.cjs`, `usage.json`, `type-styles.json` — TOOL-03
- [ ] `tools/verify/site-check.cjs` (static server, third-party stubs via `route.fulfill`, checks 1–12), `css-vars.cjs`, `inventory.cjs`, `propagation.cjs` — TOOL-02 / TOOL-03
- [ ] `tools/verify/baseline-interactive.json` — captured **before** any markup migration
- [ ] `tools/design/validate-artifacts.cjs`, `build-system.cjs`, `build-canvas.cjs` and their tests — TOOL-01
- [ ] `design/README.md` (the routine) and a `CLAUDE.md` pointer — TOOL-03 criterion 4
- [ ] `.gitignore` entry for `design/claude-design/inbox/`
- Framework install: none (Node built-ins and the pre-installed Playwright)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Design System and canvas open on the PC and on the phone, nothing installed | TOOL-01 | Runs in the user's Claude app, outside this container | Checkpoints C1 / C4: user opens both artifact links on PC and phone and confirms |
| A real tweak in Claude Design reaches the CSS | TOOL-03 | Needs the Artifact tool (orchestrator only) and the user's edit | Checkpoint C6: user changes one token; orchestrator `read`s the artifact → `tokens.cjs diff/apply` → `site-check.cjs` green |
| Real Halyard, Snipcart and Formspree behaviour | TOOL-02 | Typekit, Snipcart and Formspree are stubbed or blocked in the sandbox | After deploy: user checks the product page and sends one test message from Sobre |
| Visual approval of the radius option and the on-dark error colour | TOOL-02 | Design decision | User answers on the canvas "Botões e ligações — um problema de cada vez" (boards 11 and 13) |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
