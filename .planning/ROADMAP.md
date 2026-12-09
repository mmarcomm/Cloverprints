# Roadmap: Clover Prints website

## Overview

The colour pass is done (59ca02b). This milestone first sets up Claude Design as the place where the user checks and tweaks the design (replacing Figma), then improves the site phase by phase: tweak in Claude Design, then code.

## Phases

- [ ] **Phase 1: Claude Design** - Clover Prints design system and website pages in Claude Design, starting with buttons and links
- [ ] **Phase 2: Grelha, layout e espaçamento** - One container, fewer breakpoints, spacing scale
- [ ] **Phase 3: Tipografia** - Type scale and text styles
- [ ] **Phase 4: Loja e produto** - Store and product pages on the design system
- [ ] **Phase 5: Acessibilidade** - WCAG 2.1 AA pass

## Phase Details

### Phase 1: Claude Design
**Goal**: The user opens the Claude app (PC or phone), and the Clover Prints design system and pages are in Claude Design, where they can check that buttons and links are all the same design, tweak them, and have Claude carry the tweaks into the code.
**Depends on**: Nothing (first phase)
**Requirements**: TOOL-01, TOOL-02, TOOL-03
**Success Criteria** (what must be TRUE):
  1. A "Clover Prints" design system in Claude Design holds the real colour roles, type, spacing and one Button component with all variants used on the site, plus link styles.
  2. The website pages are on a Claude Design canvas built from that system, matching the live site.
  3. A tweak made in Claude Design to the button or link style reaches the CSS and every page that uses it, with nothing installed on the PC.
  4. A short routine says how to open it, tweak, and ask Claude to apply it.
**Plans**: 13 plans

Plans:
**Wave 1**
- [ ] 01-01-PLAN.md — Tokens and the Button/Link contract in styles.css; tokens.cjs export/apply; test harness (wave 1)
- [ ] 01-13-PLAN.md — Deploy exposure: reproduce what GitHub Pages publishes; user decision; apply it (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*
- [ ] 01-02-PLAN.md — Token sync: snapshot, diff, apply with refusals, status; propagation on all pages (wave 2)
- [ ] 01-03-PLAN.md — Verification harness: pre-phase inventory, site-check, css-vars, expected deltas (wave 2)

**Wave 3** *(blocked on Wave 2 completion)*
- [ ] 01-04-PLAN.md — Design System tree (Button, Link, cover, brand book) and its publish C1/C2 (wave 3)
- [ ] 01-05-PLAN.md — Header and footer on the contract; aria-current; footer cleanup (wave 3)
- [ ] 01-06-PLAN.md — Home and project pages on the contract (wave 3)
- [ ] 01-07-PLAN.md — About page and the contact form states (wave 3)
- [ ] 01-08-PLAN.md — Product pages: add-to-cart, size chips, size guide, product strip (wave 3)
- [ ] 01-09-PLAN.md — FAQ, policy pages and 404 links (wave 3)

**Wave 4** *(blocked on Wave 3 completion)*
- [ ] 01-10-PLAN.md — Dead CSS cleanup, form-partial decision, full phase suite (wave 4)

**Wave 5** *(blocked on Wave 4 completion)*
- [ ] 01-11-PLAN.md — Pages canvas generated from the site and published C3/C4 (wave 5)

**Wave 6** *(blocked on Wave 5 completion)*
- [ ] 01-12-PLAN.md — The routine and the C6 rehearsal with a real tweak (wave 6)

### Phase 2: Grelha, layout e espaçamento
**Goal**: Apply the 2026-12-09 research: one container width and gutter, 3 breakpoints, 4/8 px spacing.
**Depends on**: Phase 1
**Requirements**: LAY-01
**Success Criteria**:
  1. All pages use the shared container and spacing variables.
**Plans**: TBD

### Phase 3: Tipografia
**Goal**: A documented type scale applied site-wide.
**Depends on**: Phase 2
**Requirements**: TYPE-01
**Plans**: TBD

### Phase 4: Loja e produto
**Goal**: Store and product pages follow the system.
**Depends on**: Phase 3
**Requirements**: SHOP-01
**Plans**: TBD

### Phase 5: Acessibilidade
**Goal**: WCAG 2.1 AA across the site.
**Depends on**: Phase 4
**Requirements**: A11Y-01
**Plans**: TBD

## Progress
| Phase | Plans Complete | Status | Completed |
|---|---|---|---|
| 1. Claude Design | 0/TBD | Not started | - |
| 2. Grelha, layout e espaçamento | 0/TBD | Not started | - |
| 3. Tipografia | 0/TBD | Not started | - |
| 4. Loja e produto | 0/TBD | Not started | - |
| 5. Acessibilidade | 0/TBD | Not started | - |
