---
gsd_state_version: "1.0"
current_phase: 1
current_phase_name: Claude Design
status: executing
stopped_at: Phase 1 UI-SPEC approved
last_updated: "2026-12-09T20:18:26.008Z"
last_activity: 2026-12-09
last_activity_desc: GSD set up from existing work; phase 1 context gathered
state_head: 46513d158a0c84cc26dc4fa3613ff98f89f040fb
progress:
  total_phases: 5
  completed_phases: 0
  total_plans: 13
  completed_plans: 0
  percent: 0
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-12-09)

**Core value:** Show authorship and craft in a sober, professional site.
**Current focus:** Phase 1 — Claude Design

## Current Position

Phase: 1 (Claude Design) — READY TO EXECUTE
Plan: 0 of TBD
Status: Ready to execute
Last activity: 2026-12-09 — GSD set up from existing work; phase 1 context gathered

Progress: [░░░░░░░░░░] 0%

## Accumulated Context

### Decisions
- Claude Design is the only design tool; Figma is dropped (2026-12-09).
- Work happens in cloud sessions from the Claude app; nothing installed on the PC.
- Daily research (08:33) now writes to the Claude Design canvas https://claude.ai/artifact/3TjPWZcXThucEsA9B3MTMP (2026-12-09).
- No third-party Figma bridges (DesignAgent rejected by the user).
- 2026-12-19 quick fix (outside Phase 1 plans): product pages no longer say «Portes grátis»; «Retoma grátis» → «Devolução grátis em 14 dias»; the shipping/returns panel promises no day counts and no Europe shipping and links to the policies; the «Restam apenas N unidades» note and the local stock deduction are gone (only «Esgotado» shows). Plan 01-08 touches the same files: re-read them before executing.
- Open, waiting for the user: 14 vs 30 days of free returns; how to get real stock (Snipcart inventory options); policy texts say 30 days for manufacturing defects, which looks at odds with the 3-year legal guarantee (DL 84/2021).
- Deferred by the user (2026-12-19): how header/footer stop depending on fetch (options: static fallback in HTML, build script copying header.html/footer.html into the 15 pages, manual copies, or a site generator); menu below 1401px (real button with aria-expanded, optional arrow keys, full menu from 1024px). Not a priority; revisit before plan 01-05.
- Deferred by the user (2026-12-22), card E39: sold-out sizes on product pages. (1) the page always opens on M, so if M is sold out it looks like the whole product is; pick the first size with stock instead. (2) with every size sold out the note still says «Esgotado neste tamanho (M)»; say «Esgotado em todos os tamanhos». (3) the struck-through letter (#d1d5db) is barely readable; darken it. Reminder: window.__STOCK on each page and the Snipcart dashboard inventory are separate and must both be set to 0.
- Stock: option A chosen (no counts shown; 0 in window.__STOCK = sold out). The user enables per-size inventory in the Snipcart dashboard.

### Blockers/Concerns
- Pages deploy uploads the whole repo, including `.claude/` and `.planning/`, if merged to `main`.

## Session

**Last session:** 2026-12-09T18:38:16.088Z
**Stopped at:** Phase 1 UI-SPEC approved
**Resume file:** .planning/phases/01-claude-design/01-UI-SPEC.md
