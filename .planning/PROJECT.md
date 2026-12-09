# Clover Prints — website

## What This Is

Website of Clover Prints, a small creative studio in Faro, Algarve (branding, limited-edition illustrated t-shirts, photography; social-impact work such as the Lugar Seguro murals). Live at cloverprints.com. Plain HTML + CSS + JS, no build step, GitHub Pages, Snipcart checkout, Formspree form, Adobe Typekit (Halyard). Language: pt-PT.

## Core Value

Show authorship and craft ("Impressos com proveniência") in a sober, professional site that sells the shop items and brings in branding clients.

## Context

- Work in progress since 2026; brief in `DESIGN-BRIEF.md`, prompts in `DESIGN-PROMPTS.md`, shop roadmap in `ROADMAP-mockup.md`.
- Design was studied in Figma (file "Cloverprints Website Design", key zhUyBssUWbKwWYcWmcWPvm; research file key J2ohL3bKbwuXoODlgEoKRE). On 2026-12-09 the user chose Claude Design as the only design tool; Figma leaves the workflow.
- Figma team "Clover Prints" is on the Starter plan; the user has a View seat there. The official Figma MCP hits the Starter call limit after very few calls.
- The user works on Windows. They do not trust third-party bridges (DesignAgent was rejected).
- Design is checked and tweaked in Claude Design; Claude carries tweaks into the code.

## Requirements

### Validated
- ✓ Colour roles with WCAG AA contrast (forest green `#185B37` for actions) — commit 59ca02b

### Active
- See `.planning/REQUIREMENTS.md`

### Out of Scope
- Frameworks, build tools, CSS preprocessors (hard constraint of the stack)
- Third-party Figma bridges the user has not vetted

## Constraints
- No build step; hand-written CSS with custom properties.
- Deploy: every push to `main` publishes the whole repo to GitHub Pages.
- No local installs on the user's PC; work happens in cloud sessions.

## Key Decisions
| Decision | Rationale | Outcome |
|---|---|---|
| Claude Design only, Figma dropped | Figma Starter MCP limit was exhausted (blocked again 2026-12-09); Claude Design has no such limit and works from the phone | Phase 1 |
| GSD Core 1.24.0 as the workflow | User request | Installed in `.claude/` (3f4b99e) |

---
*Last updated: 2026-12-09 after GSD onboarding from existing work*
