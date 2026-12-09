# Phase 1: Claude Design - Context

**Gathered:** 2026-12-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Set up Claude Design as the one place where the user checks and tweaks the Clover Prints design, so that elements look the same everywhere. Deliver: a Clover Prints design system (foundations + Button and Link components) and the website pages on a Claude Design canvas built from it, plus the loop "tweak in Claude Design → Claude updates the CSS". First consistency target: buttons and links.

Not in this phase: grid/spacing rework (Phase 2), type scale (Phase 3), shop redesign (Phase 4), full accessibility pass (Phase 5).

</domain>

<decisions>
## Implementation Decisions

### Design tool
- **D-01:** Claude Design is the only design tool. Figma leaves the workflow (no Figma mirror, no Figma plugins, no DesignAgent). — **Reversibility:** reversible — the Figma plugins and files still exist and can be picked up again.
- **D-02:** Why: the Figma Starter MCP limit was already exhausted on 2026-12-09 (create_session succeeded, get_metadata refused), so "Claude reads Figma" cannot work reliably on the free plan; the user will not pay for a seat and does not trust third-party bridges.

### Where Claude runs
- **D-03:** Work happens in cloud Claude Code sessions opened from the Claude app (Code section, repo mmarcomm/Cloverprints). Nothing is installed on the user's Windows PC; the phone works too.

### Role of the design tool
- **D-04:** The design canvas is for checking rules and tweaking the design so buttons and elements share one design. The user wants Claude to build the design, then tweak it themselves.
- **D-05:** Tweaks flow back by Claude reading the Claude Design artifact (its files) and changing the CSS. No call limits apply.

### Consistency scope (first)
- **D-06:** Buttons and links first. One Button component with variants covering every button used on the site, and one link style.

### Existing work
- **D-07:** The user already built parts of the website in the Figma file "Cloverprints Website Design" (key zhUyBssUWbKwWYcWmcWPvm). It could not be read (limit). Use the live site code as the source; if the user wants a Figma frame carried over, they send a screenshot or export.
- **D-08:** Page and artboard names may be changed freely to fit the purpose (user said so for Figma; applies to the new canvas).

### Claude's Discretion
- Structure of the design system artifact (pages/sections), artboard layout, naming (pt-PT).
- How Button variants are grouped (kind × size × state), as long as every current button maps to one variant.
- Whether to build pages at 1440 and 390 widths, or one width first.

### Decisions from the canvas review (2026-12-09)
User reviewed the canvas "Botões e ligações — um problema de cada vez" (https://claude.ai/artifact/GsYYQmEsSdGSEwGB4EmxaD) and answered:
- **D-10 Button radius: Option B.** 10px corners on every button (auto-width and block alike). Chips and icon buttons keep 8px. Implement as token values (`--raio-pilula` set to 10px, or the planner may fold it into one radius token); no pill shapes remain.
- **D-11 Footer (board 08): "Depois" approved.** Footer links 16px / 400, `--cor-texto-2`, underlined, 44px rows; social icons become 44×44 `btn--icon`.
- **D-12 Contact form (board 11): "Depois" approved.** Busy state "A enviar…"; error line in `--cor-erro-sobre-escuro: #FCA5A5` (8.22:1 on #212427); success line "Mensagem enviada. Respondemos em 2–3 dias úteis." No checkpoint needed for these anymore.
- **D-13 Formspree:** reCAPTCHA is OFF on form `mjybyvok` (user confirmed 2026-12-09), so the in-page fetch submit is expected to work. Keep progressive enhancement (unchanged no-JS POST) and the post-deploy manual test message.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project and brand
- `DESIGN-BRIEF.md` — business, tone, hard technical constraints (no build step, Typekit Halyard, Snipcart, partials injected by `main.js`).
- `DESIGN-PROMPTS.md` — earlier design prompts.
- `.planning/PROJECT.md`, `.planning/ROADMAP.md`, `.planning/REQUIREMENTS.md` (TOOL-01..03).

### Tokens
- `styles.css` — colour roles (`--cor-acao`, `--cor-acao-hover`, `--cor-foco`, `--cor-texto-2`, …) from commit 59ca02b; forest green `#185B37` for actions.

### Buttons and links today (7 separate styles in 5 files)
- `css/home.css` — `.home-btn` (`--primary`, `--ghost`, `--dark`), `.hero-btn`, `.banner-btn--primary`.
- `css/about.css` — button styles on the About page.
- `css/form.css` — `.button`, `.submit-button` (Formspree form).
- `css/product.css`, `css/product-detail.css` — `.cta-primary` (add to cart), `.size-btn` (+ `.active`), `.sticky-cta`.
- `header.html` — `.cart-button`, `.menu-button` (open/close).
- `styles.css` line ~164 — default link colour `var(--cor-acao)`.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Colour-role custom properties in `styles.css` — map directly to design-system tokens.
- Earlier extraction pipeline (Playwright DOM → spec) can measure every button's real size, padding, radius and states for the inventory.

### Established Patterns
- Plain CSS, one global file plus one per page; variables by role. A shared `.btn` with modifiers would live in `styles.css`.

### Integration Points
- Every page HTML file that uses a button class; header/footer partials.
- Snipcart buttons (`snipcart-checkout`, `js-add-to-cart`) must keep their classes.

</code_context>

<specifics>
## Specific Ideas

- "Figma is best for checking all the rules and tweaking the design, so the buttons and the elements are all the same design" — the same intent now applies to Claude Design.
- User wants Claude to build the design.

</specifics>

<deferred>
## Deferred Ideas

- Daily research routine redirected to the Claude Design canvas "Clover Prints — Pesquisa de design" (https://claude.ai/artifact/3TjPWZcXThucEsA9B3MTMP) on 2026-12-09.
- Exclude `.claude/` and `.planning/` from the GitHub Pages upload before merging to `main`.
- Cards and lists, spacing/grid, type and colour as consistency targets → Phases 2–4.

</deferred>

---

*Phase: 01-claude-design*
*Context gathered: 2026-12-09*
