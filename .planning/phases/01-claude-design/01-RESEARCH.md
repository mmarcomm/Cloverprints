# Phase 1: Claude Design - Research

**Researched:** 2026-12-09
**Domain:** Design-system tooling for a hand-written static site (HTML/CSS/JS, no build), Claude Design artifacts (Design System + Design canvas), CSS button/link consolidation, token round-trip script, progressive-enhancement form, Playwright verification
**Confidence:** MEDIUM-HIGH. Everything about this repo is measured or read this session (HIGH). Claude Design behaviour rests on `01-CLAUDE-DESIGN-REF.md`, which is second-hand (the orchestrator wrote it from the artifact docs); five behaviours in it are unverified and are isolated as spikes (S1-S5). Formspree's own docs were unreachable from this sandbox (MEDIUM).

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Claude Design is the only design tool. Figma leaves the workflow (no Figma mirror, no Figma plugins, no DesignAgent). — **Reversibility:** reversible — the Figma plugins and files still exist and can be picked up again.
- **D-02:** Why: the Figma Starter MCP limit was already exhausted on 2026-12-09 (create_session succeeded, get_metadata refused), so "Claude reads Figma" cannot work reliably on the free plan; the user will not pay for a seat and does not trust third-party bridges.
- **D-03:** Work happens in cloud Claude Code sessions opened from the Claude app (Code section, repo mmarcomm/Cloverprints). Nothing is installed on the user's Windows PC; the phone works too.
- **D-04:** The design canvas is for checking rules and tweaking the design so buttons and elements share one design. The user wants Claude to build the design, then tweak it themselves.
- **D-05:** Tweaks flow back by Claude reading the Claude Design artifact (its files) and changing the CSS. No call limits apply.
- **D-06:** Buttons and links first. One Button component with variants covering every button used on the site, and one link style.
- **D-07:** The user already built parts of the website in the Figma file "Cloverprints Website Design" (key zhUyBssUWbKwWYcWmcWPvm). It could not be read (limit). Use the live site code as the source; if the user wants a Figma frame carried over, they send a screenshot or export.
- **D-08:** Page and artboard names may be changed freely to fit the purpose (user said so for Figma; applies to the new canvas).

### Claude's Discretion
- Structure of the design system artifact (pages/sections), artboard layout, naming (pt-PT).
- How Button variants are grouped (kind × size × state), as long as every current button maps to one variant.
- Whether to build pages at 1440 and 390 widths, or one width first.

### Deferred Ideas (OUT OF SCOPE)
- Daily research routine redirected to the Claude Design canvas "Clover Prints — Pesquisa de design" (https://claude.ai/artifact/3TjPWZcXThucEsA9B3MTMP) on 2026-12-09.
- Exclude `.claude/` and `.planning/` from the GitHub Pages upload before merging to `main`.
- Cards and lists, spacing/grid, type and colour as consistency targets → Phases 2–4.

(Note: the Pages-exclusion item is "deferred" in CONTEXT but is also an open STATE.md blocker and research question Q7. It is treated here as a checkpoint task the user must approve, not as something to implement silently.)
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| TOOL-01 | The design lives in Claude Design (design system + pages), reachable from the Claude app on PC or phone with nothing installed locally. | Section "Q1": artifact file inventory, repo location `design/claude-design/`, generator-based canvas, orchestrator publish checkpoints C1-C6, spikes S1-S5. |
| TOOL-02 | Buttons and links come from one shared definition, so they look the same everywhere, in the design and on the site. | Section "Q3": contract block in `styles.css` (loaded by all 15 pages), per-file migration map, dead-CSS list, ordering; the same block is exported unchanged as `components/bundle.css`. |
| TOOL-03 | A tweak made in Claude Design can be carried into the site's CSS by Claude without call limits. | Section "Q4": dependency-free `tools/tokens/tokens.cjs` (export / diff / apply / snapshot) + node:test; propagation test; routine file; rehearsal checkpoint. |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

No `CLAUDE.md` and no `.claude/skills` or `.agents/skills` exist in this repo (checked). Equivalent hard constraints come from `DESIGN-BRIEF.md` §3 and §8 and `.planning/config.json`; treat them as locked:

- **No build step, no package manager, no Sass/Tailwind/"tokens compilados"** — `DESIGN-BRIEF.md:60` table row "Build | **Nenhum.** Sem `package.json`, sem `node_modules`, sem bundler, sem pré-processador." The token tool is an authoring-time helper that edits the same hand-written `styles.css`; the deployed site stays plain CSS. Do not add a `package.json` (also barred inside Claude Design uploads).
- **pt-PT everywhere**, UI copy only; Halyard Text via Typekit (`DESIGN-BRIEF.md` §8 "Fechado": "**pt-PT apenas**", "**Tipografia Halyard Text** via Typekit."). Google Fonts must not be added to the *site* ("Google Fonts não é usado", `DESIGN-BRIEF.md:63`); a Google stand-in is allowed only inside Claude Design artifacts.
- **The cyan `#00BFFF` stays** ("**O cyan `#00BFFF` fica como está.**"). Do not propose changing brand colours.
- Snipcart hooks (`snipcart-checkout`, `js-add-to-cart`, `.cart-button`, `data-item-*`) are behaviour hooks and must survive (UI-SPEC §Implementation constraints).
- `.planning/config.json`: `nyquist_validation: true`, `security_enforcement: true`, `security_asvs_level: 1`, `security_block_on: "high"`, `commit_docs: true`, `parallelization.enabled: true`.
- The sandbox cannot reach `use.typekit.net`, `formspree.io`, `cdn.jsdelivr.net`, `help.formspree.io` (see Environment Availability). Tests must stub them.

## Summary

The phase has four independent workstreams that meet at one artefact, `styles.css`. (1) **Contract**: add the tokens and one sentinel-delimited `.btn` / `.link-*` block to `styles.css` (every one of the 15 pages loads it first, verified), then migrate markup and the three JS touchpoints family by family, then delete dead CSS. (2) **Token tool**: a ~250-line dependency-free CommonJS script that reads the first `:root` rule of `styles.css` (a prototype run this session parsed all 20 existing custom properties cleanly, every value a 6-digit hex or a `var(--x)` alias), exports `tokens.json`/`tokens.css`/`components/bundle.css`, and applies an edited `tokens.json` back with strict validation. (3) **Claude Design artifacts**: prepared on disk under `design/claude-design/` (committed, so they survive container resets) and published by the orchestrator at explicit checkpoints; the canvas pages are *generated* from the live site (Playwright DOM → well-formed XHTML artboards that link the real stylesheets as uploads) instead of hand-written. (4) **Verification**: a CommonJS Playwright script (`require('playwright')` works here; ESM `import 'playwright'` does **not**, verified) that checks all 15 pages at 1440 and 390 with all third-party hosts stubbed (a 30-page baseline run takes about 6 seconds).

The research found several defects and gaps that the approved UI-SPEC does not know about and that the planner must absorb (table "Deltas against UI-SPEC" below). The most consequential: the add-to-cart JS wipes the bag icon on load; the approved error colour `#B91C1C` is 2.41:1 on the dark contact band where the error line will actually appear; the site's body font stack has no generic fallback, so without Typekit every page renders in the browser default serif (measured: identical width to `serif`), which also means an artboard using the real stylesheets renders in serif unless the stack is fixed; and the Formspree form may have reCAPTCHA enabled in its dashboard, which makes AJAX submissions fail with 403 (third-party report, unverified), so the fetch enhancement needs a user-side check before it ships.

**Primary recommendation:** Put the whole Button/Link contract in one sentinel-delimited block at the end of `styles.css`, driven by literal-valued custom properties; make `tools/tokens/tokens.cjs` the only bridge between that file and Claude Design; generate canvas pages from the live site rather than writing them; publish with the orchestrator in six named checkpoints starting with a *minimal* Design System publish that doubles as spike S1-S5; and make the `static.yml` staging change a user-approved checkpoint before anything merges to `main`.

## Deltas against UI-SPEC (found this session; planner must reconcile)

| # | UI-SPEC says | Evidence found | Recommendation |
|---|--------------|----------------|----------------|
| D1 | "`product-detail.js` builds `.size-btn` markup" (UI-SPEC "Implementation constraints") | Chips are static HTML in all three product pages, e.g. `product-urban-explorer.html:126` `<button class="size-btn" data-size="XS">XS</button>`. JS only toggles state: `product-detail.js:123` `if (btn.classList.contains('out-of-stock')) return;` and `:156` `btn.disabled = outOfStock;`. | Edit 3 HTML files + JS. Keep `size-btn`, `size-guide-link`, `size-guide-close`, `js-add-to-cart` as **JS hook classes** (no CSS) next to the new `btn …` classes so JS selectors do not change. |
| D2 | Add-to-cart has a leading 16px icon | At load, `renderAddToCartButtons()` (`product-detail.js:160-167`) runs `btn.textContent = stock === 0 ? 'Esgotado neste tamanho' : btn.dataset.label;` which replaces all children. Measured in Chromium: both `.js-add-to-cart` buttons have `svg: 0`, `html: 'Adicionar ao Carrinho'`. The icon in the markup never displays. | Wrap the label: `<span class="btn__label">…</span>` and have the JS write only that span. Part of the product-family task. |
| D3 | Chip "unavailable" must stay selectable, use `aria-disabled` not `disabled` | Today `btn.disabled = outOfStock` plus an early `return` in the click handler: unavailable chips cannot be selected at all. | Behaviour change on the commerce page: set `aria-disabled`, remove the early return and the `disabled` assignment, set `aria-pressed` on every click. Needs a Playwright test with Snipcart stubbed. |
| D4 | Form error line uses `--cor-erro` #B91C1C | The form sits in `#conectar`, `background: var(--cor-fundo-escuro)` (`about.css:303-308`, quote: `background: var(--cor-fundo-escuro);`). #B91C1C on #212427 = **2.41:1** (computed). Needs 4.5:1. | Add token `--cor-erro-sobre-escuro: #FCA5A5` (8.22:1 on #212427, computed). This deviates from the approved UI-SPEC colour for this one element; make it an explicit user-approval item. |
| D5 | Only the busy and error states are specified for the form | There is no success state: today a plain POST leaves the site for Formspree's hosted page. With fetch, the page stays and must say something. | Propose "Mensagem enviada. Respondemos em 2–3 dias úteis." (the page already states "2–3 dias úteis", `about.html:218`). Needs user approval; keep the copy in one constant. |
| D6 | Secondary CTA copy: update "`about.html` hero ghost button text to match" | `about.html:44` is `class="banner-btn banner-btn--ghost">Ver projetos` (goes to `projects.html`), not "O estúdio". | Do **not** rename it; "Ver projetos" is already verb+noun. Only `index.html:45` "O estúdio", `index.html:197` "Contactar" and `index.html:120` "Sobre o estúdio" change. |
| D7 | "`.event-item__cta`" is a link CTA in the inventory | `projects.html:184-186`: `<div class="event-item__cta"> <span class="event-badge event-badge--upcoming">Em breve</span>`. It wraps a status badge, not a link. | No link migration for `.event-item__cta`. Only the three `.home-pillar__cta` spans (`index.html:172,178,184`) become `link-action`. |
| D8 | Inventory = 11 buttons + 12 links | Not inventoried (measured at 1440): `button.accordion-trigger` (9 on product pages, **Arial**), `button.gallery-thumb` (12, Arial), `button.swatch` (3, Arial), `.legal-nav__links a` (5 links on each of 5 legal pages, `legal-pages.css:392-413`), `404.html` titled links (`.legal-item__title a`, measured **10px, rgb(0,0,238)**, 11px high), `about.html:172` prose link (measured browser blue, rgb(0,0,238)), `.breadcrumb-back`, card links (`proj-card`, `product-card`, `home-pillar`, `proj-featured__card`, `ns-browser`, `ls-mural-card__zoom`). | Add a global `button, input, select, textarea { font-family: inherit; }` rule (fixes all Arial buttons at once). Map `.legal-nav__links a` and 404 title links to `link-text link-muted` / `link-text`. Cards, gallery thumbs, swatches, accordion triggers are Phase 2/4/5 and go on an explicit **allow-list** in the verification script (with owner phase). |
| D9 | Header actions all work site-wide | Product pages do not load `main.js` (`product-urban-explorer.html:238-253` has only inline config + `product-detail.js`), so `setActiveNav`, `initHamburger`, `initCart` never run there; nav items get no active state and the menu has no Escape handler. `product-detail.js:46-53` re-implements a partial loader. | Out of scope to fix; do not assert `aria-current` on product pages in tests; log for Phase 5. |
| D10 | Body font keeps Typekit names | `styles.css:82` is `font-family: Halyard Text Regular, halyard-text, halyard-display;` — no generic family. Measured in this container (Typekit blocked): that stack renders with the same width as `serif` (245.72px for the test string vs 269.27px for `sans-serif`). | Introduce `--font-sans: "Halyard Text Regular", halyard-text, halyard-display, system-ui, sans-serif;` (name chosen to match what the Design System page compiles: `--font-<key>`) and use it on `body`. Cheap robustness win for the live site too. |
| D11 | Tone | CONTEXT/brief say formal address; live `about.html` uses informal ("O teu nome", "Fala connosco", "Conta-nos…"), `index.html:193` and `about.html:201` "Fala connosco." (grep: 3 informal lines in `about.html`, 1 in `index.html`). UI-SPEC error copy is formal ("Tente de novo"). | Surface to the user; do not silently change live copy. New strings follow UI-SPEC (formal). |
| D12 | 15 pages | Confirmed: 18 `.html` files minus the 3 partials (`header.html`, `footer.html`, `form.html`) = 15 pages. | — |
| D13 | `form.html` / `css/form.css` | `main.js:42` `loadPartial("form.html", "form-placeholder");` but no page contains `form-placeholder` (grep over all `.html`: only `header-placeholder`/`footer-placeholder`). `form.html:14` holds a second Formspree form on the same endpoint. `css/form.css` holds 10 of the undefined custom properties. | Recommend deleting `form.html`, `css/form.css` and `main.js:42` in the dead-CSS task (grep proof first). |

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Button/link visual contract | Browser (CSS in `styles.css`) | — | All 15 pages load `styles.css` before `css/header.css` and page CSS (verified, see Q3). One definition, no per-page copies. |
| Design tokens (names + values) | Repo file `styles.css :root` | Claude Design Design System (`tokens.json`) | The site is the source of truth; the artifact is a mirror edited by the user; `tools/tokens` syncs both ways. |
| Token sync / validation | Authoring-time Node script (cloud session) | — | Nothing installed on the PC (D-03); runs where Claude Code runs. Never part of the deployed site. |
| Publish to / read from Claude Design | Orchestrator (main session) | — | Only the main session has the Artifact tool (REF §1). Executors prepare files and stop at checkpoints. |
| Canvas page content | Generator script (Playwright DOM → artboard) | Claude Design canvas (view/edit) | Matches live site by construction; avoids 15 hand-built pages. |
| Contact form submit | Browser JS (`contact-form.js`) | Formspree (third party) | Progressive enhancement over the existing POST; no backend of our own. |
| Static hosting | GitHub Pages (Actions) | Staging step in `static.yml` | Controls what is public (`.claude/`, `.planning/`, `design/`, `tools/`). |
| Verification | Node + Playwright in cloud session | CI (none today) | No CI runs anything today (`TROUBLESHOOTING.md` §0); checks run in the session. |

## Standard Stack

No packages are installed or added by this phase (no `npm install`, no `package.json`).

### Core
| Tool | Version | Purpose | Why |
|------|---------|---------|-----|
| Node.js | 22.23.5 `[VERIFIED: node --version]` | Token tool, generators, test runner (`node:test`), static server for tests | Already in every cloud session; zero install. |
| `node:test` + `node:assert` | built in `[VERIFIED: node 22.23.5]` | Unit tests for `tools/tokens` and generators | No dependency; `node --test tools/` discovers `*.test.cjs`. |
| Playwright (CommonJS only) | 1.63.0 `[VERIFIED: require('playwright/package.json')]`; `require.resolve` → `/opt/node-tools/node_modules/playwright/index.js` via `NODE_PATH=/usr/local/lib/node_modules_global` | Page checks, canvas DOM extraction, form behaviour tests | Preinstalled with Chromium (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` exists). **`import('playwright')` from ESM fails with `ERR_MODULE_NOT_FOUND`** (verified), so every script is `.cjs`. |
| git | 2.43.0 `[VERIFIED]` | `git diff --no-index` for canvas read-back diffs | — |

### Supporting
| Tool | Purpose | When to use |
|------|---------|-------------|
| Google Fonts `Hanken Grotesk` 400/500 `[VERIFIED: fonts.googleapis.com css2 returned @font-face for weights 400 and 500, HTTP 200 from this sandbox]` | Stand-in for Halyard **inside Claude Design artifacts only** | Design System previews and canvas artboards |
| `tar --exclude` (Actions runner) | Staging step in `static.yml` | Q7 option B (rsync is not installed in this sandbox; `tar` is universal) |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| CJS Playwright scripts | ESM + `createRequire` | Works, but `.cjs` is simpler and matches NODE_PATH resolution. |
| `html-validate` / `stylelint` via `npx` (suggested in `TROUBLESHOOTING.md` §A) | — | Needs network + npm; not available offline here. Use only if the user's sessions allow; not a gate. |
| `@formspree/ajax` library | hand-written ~60-line `contact-form.js` | Library = a new third-party script on a site with no dependencies; hand-written is smaller and testable with route stubs. |

**Installation:** none.

## Package Legitimacy Audit

No external packages are recommended for install. Playwright is **preinstalled by the environment, not by this project** (`[VERIFIED: node -e require('playwright/package.json')]` → 1.63.0); the project never runs `npm install`.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| (none installed) | — | — | — | — | — | — |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none
Hosted CSS/JS at runtime stays as today (Typekit, PhotoSwipe via jsDelivr, Snipcart); nothing new is added to the site.

## Architecture Patterns

### System Architecture Diagram

```
                     (user, Claude app on PC or phone)
                    │ opens / edits                 ▲ "apply my tweaks" (cloud Code session)
                    ▼                               │
        ┌──────────────────────────────┐     ┌──────┴───────────────────────────────┐
        │ Claude Design artifacts      │     │ ORCHESTRATOR (main session only)     │
        │  • Design System  (tokens.json│◄────┤  publish / upload / read  (Artifact) │
        │    tokens.css, Button, Link)  │     └──────┬───────────────┬───────────────┘
        │  • Design canvas (artboards)  │            │ files on disk │ read-back copy
        └──────────────────────────────┘            ▼               ▼
                                          design/claude-design/   design/claude-design/inbox/tokens.json
                                          system/  canvas/  published.json  snapshot/tokens.json
                                                 ▲   ▲                    │
                          tools/tokens export ───┘   └── tools/design build │ diff (inbox vs snapshot)
                                 ▲                                         ▼
   styles.css  :root (tokens)  ──┤                          tools/tokens apply ──► styles.css :root  (validated)
   styles.css  @design-system block (.btn/.link-*) ──► components/bundle.css          │
                                 │                                                   ▼
   live pages (15) ── Playwright DOM dump ──► *.dc.html artboards          tools/verify (site-check, css-vars,
                                                                           propagation test) ── pass ──► commit
```

### Recommended Project Structure
```
styles.css                      # :root tokens + sentinel block (Button/Link contract)
contact-form.js                 # about.html only, like lugar-seguro.js (page-scoped script precedent)
design/
  README.md                     # the routine (TOOL-03 criterion 4); also referenced from CLAUDE.md
  claude-design/
    published.json              # artifact URLs, blob ids {assets:{path:id}}, last publish times
    system/project/             # exactly the Design System artifact tree (see Q1)
      design-system.json  tokens.json  tokens.css  README.md
      components/{bundle.css,Button/{README.md,preview.html},Link/{README.md,preview.html},Cover/preview.html}
      assets/Logos/…
    canvas/project/             # canvas.json, Main.dc.html, Header.dc.html, Footer.dc.html, *.dc.html
    snapshot/tokens.json        # last PUBLISHED tokens.json (diff base)
    inbox/                      # read-back copies (git-ignored; needed only within one session)
tools/
  tokens/{tokens.cjs, usage.json, type-styles.json, tokens.test.cjs}
  design/{build-system.cjs, build-canvas.cjs, validate-artifacts.cjs, *.test.cjs}
  verify/{site-check.cjs, css-vars.cjs, propagation.cjs, inventory.cjs, baseline-interactive.json}
.claude/commands/design-apply.md   # optional one-word routine ("/design-apply")
CLAUDE.md                          # <15 lines: where the design lives + pointer to design/README.md
```

### Q1. Claude Design deliverables

**Design System artifact** (`design/claude-design/system/project/`; rules from REF §3 `[CITED: 01-CLAUDE-DESIGN-REF.md §3]`):

| Path | Content for Clover Prints | Source |
|------|---------------------------|--------|
| `tokens.json` | List shape; families `color`, `spacing`, `radius`, `size` (+ `type`). ~26 colours, 7 spacing, 5 radius, ~20 size. All ≤60 per family. | **generated** from `styles.css :root` by `tokens.cjs export`; `usage` strings from `tools/tokens/usage.json` |
| `tokens.css` | First version written by us, header line `/* Clover Prints — generated from tokens.json */`, `:root, [data-theme="light"] {…}` for colours, `:root {…}` for spacing/radius/size, `--font-sans`, one `.class` per type style | **generated** (same script) |
| `components/bundle.css` | The sentinel block copied verbatim from `styles.css` (no `url()` exist in any CSS file, grep returned nothing, so no path repair is needed). Assert every `var(--x)` in it is a token in `tokens.json` or `--font-sans`. | **generated** |
| `components/Button/preview.html` | Line 1 `<!-- @dsCard group="Actions" height=N subtitle="…" -->`; one document showing kind × (repouso/hover/ativo/foco/desativado) on light or `#212427` ground, then sizes md/lg/block/sm, chip states, icon. Real class names (`btn btn--primary btn--lg`). | generated from a template; forced-state twins (below) |
| `components/Button/README.md` | First sentence = summary; when to use each kind; the accent-reservation rule; "one primary action per screen"; do/don't; the mapping rule "class names equal CSS class names". | hand-written once |
| `components/Link/{preview.html,README.md}` | Same for `link-text`, `link-text link-muted`, `link-action`, `link-nav`, `link-inverse`, `link-row`. | same |
| `components/Cover/preview.html` | `<!-- @dsCard height=288 -->`, 960px layout, one SVG of 3–5 colour blocks bound to token classes (forest `#185B37`, dark `#212427`, off-white), name "Clover Prints" bottom-left, one 13–14px tagline. Written last, folder bare. | hand-written |
| `README.md` | Brand book: content fundamentals (pt-PT, **formal** address, real copy quoted: "Adicionar ao Carrinho", "Enviar mensagem", "Ver toda a loja →"), visual foundations (colour roles, 14/16/20 and weights 400/500, spacing, focus ring, radius), iconography (inline SVG, stroke 1.8–2.2, `currentColor`). **No title, no provenance, no build notes.** | hand-written once |
| `assets/Logos/` | Upload `SGVs/cloverprints_logo_verde.svg` (5565 bytes, used by `header.html`) and `SGVs/cloverprints_icon_verde.svg` (3068 bytes) as pictures (`asset:true`), recorded in `design-system.json` `assetGroups.Logos`. | orchestrator uploads |
| `design-system.json` | The v3 index from REF §3, `title:"Clover Prints"`, `namespace:"CloverPrints"`; sent **once, in the last call**. | orchestrator |

**Type:** `type.fonts: []` (Halyard cannot be uploaded: it is served by Adobe from Typekit and the repo holds no font files, REF §3; Adobe Fonts licensing also does not permit exporting kit fonts `[ASSUMED]`). `type.families.sans` = `"\"Halyard Text Regular\", halyard-text, halyard-display, \"Hanken Grotesk\", system-ui, sans-serif"`. Type styles (from UI-SPEC Typography, sizes 14/16/20, weights 400/500) come from `tools/tokens/type-styles.json`, documentation only in Phase 1 (Phase 3 owns the scale); `apply` reports but never applies type-style edits.

**Token inventory (1:1 from `:root`).** Existing 20 custom properties (quoted from `styles.css:9-70`): `--st: #00BFFF`, `--se: #00BFFF`, `--th: #5ed7ff`, `--fo: #212427`, `--fi: #f4f4f4`, `--si: #fdfdfd`, `--verde-floresta: #185B37`, `--verde-rebento: #49DE78`, `--texto-marca: #1C2A21`, `--cor-texto: var(--fo)`, `--cor-texto-2: #4B5563`, `--cor-fundo: var(--si)`, `--cor-fundo-2: var(--fi)`, `--cor-fundo-escuro: var(--fo)`, `--cor-linha: #E5E7EB`, `--cor-acao: var(--verde-floresta)`, `--cor-acao-hover: #12462A`, `--cor-foco: var(--verde-floresta)`, `--cor-destaque-escuro: var(--st)`, `--cor-erro: #B91C1C` `[VERIFIED: parsed by prototype this session, 20 declarations, all hex or var() alias]`. Keep the legacy ones (`st se th fo fi si`) as tokens because the aliases point at them; their `usage` says "legado, preferir cor-*". The p3 override at `styles.css:75-79` (`--verde-rebento: oklch(0.80 0.24 150)`) lives in an `@media` and is **not** exported or applied (warn only).

**Tokens to add** (UI-SPEC lines 283-290, verbatim): `--cor-linha-forte: #6B7280;` `--raio-pilula: 999px;  --raio-bloco: 10px;  --raio-chip: 8px;  --raio-icone: 8px;` `--altura-toque: 44px;  --largura-cta: 420px;` `--esp-1: 4px; --esp-2: 8px; --esp-3: 16px; --esp-4: 24px; --esp-5: 32px; --esp-6: 48px; --esp-7: 64px;`

**Recommended extra tokens so every likely tweak is a token edit** (names are a recommendation; values are quoted from UI-SPEC Button Contract/Link Contract; lengths must be **literals** because the Design System grammar drops `var()`/`calc()`, REF §3.1):

| Family | Tokens (value) |
|--------|----------------|
| color | `cor-sobre-acao` (#FFFFFF label on primary/dark), `cor-escuro-hover` (#000000, UI-SPEC "bg #000"), `cor-inverso` (#FFFFFF), `cor-inverso-hover` (#F0F0F0), `cor-icone-hover` (#F3F4F6), `cor-fundo-suave` (#F9FAFB, link-row / mobile-nav hover), `cor-erro-sobre-escuro` (#FCA5A5, new, D4) |
| size | `btn-altura-lg` 48px, `btn-altura-sm` 32px, `btn-padding-x` 24px, `btn-padding-x-lg` 32px, `btn-gap` 8px, `btn-rotulo` 14px, `btn-rotulo-lg` 16px, `btn-peso` 500, `btn-espacamento` 0.02em, `chip-largura-min` 48px, `foco-largura` 2px, `foco-distancia` 2px, `ligacao-sublinhado` 1px, `ligacao-sublinhado-hover` 2px, `ligacao-sublinhado-offset` 3px, `ligacao-rotulo-acao` 14px |
| radius | `raio-ligacao` 2px (focus ring on text links, UI-SPEC "border-radius: 2px") |

Alpha values in the contract (`rgba(255,255,255,.55)` ghost border, `.12` hover, `.16`/`.6`/`.5`/`.25` disabled) stay **inside the rule**, not tokens, until spike S1 shows whether `rgba()` / 8-digit hex survive `tokens.json` (REF only promises hex, `rgb()/hsl()/oklch()` "with plain numbers", and aliases).

**Previews need forced states.** A static `preview.html` cannot trigger `:hover`/`:focus-visible`. Recommended: `tools/design/build-system.cjs` reads the sentinel block, and for each selector containing `:hover`, `:active`, `:focus-visible`, `:disabled` emits a twin selector (`.is-hover`, `.is-active`, `.is-focus`) into a `<style>` inside each preview. Authoring convention that makes this reliable: inside the sentinel block, state rules are flat single-selector rules, the only at-rule wrappers are `@media (hover: hover) { … }` (unwrapped by the twin generator) and `@media (prefers-reduced-motion: reduce) { … }`. If the twin generator proves too fiddly, the fallback is to show rest and disabled live and print hover/focus values as a small table from the tokens.

**Design canvas** (`design/claude-design/canvas/project/`; REF §4):

- **Three canvas pages**: "Sistema", "Páginas 1440", "Telemóvel 390". Boards use `"expand":"fill"` for pages; first board is `Main.dc.html`.
- **Reference boards (row "Sistema", hand-written once, small):** `Botoes.dc.html` (kind × state matrix, same markup as the Button preview, loads the real `components/bundle.css` equivalent), `Ligacoes.dc.html`, `Raio.dc.html` (pill vs 10px side by side: the one open visual choice in UI-SPEC), `Mapa.dc.html` (old selector → new variant table, the user's tick-list; source table is UI-SPEC "Mapping" lines 221-233).
- **Page boards are generated, not written.** `tools/design/build-canvas.cjs`: (1) serve the repo, open each page in Playwright with third parties stubbed, wait for `header .navbar` and `footer .footer-container` (partials are injected at runtime, `main.js:25-47`); (2) in the page, clone `document.body`, remove `<script>`, `<link>`, `<noscript>`, inline `<script>` (this also removes the Snipcart public key that sits in `main.js` and product pages), neutralise `form[action]` (set `action="#"` so Play mode cannot post test messages to the real Formspree endpoint), rewrite every local `src`/`href`/`srcset` to `/_blob/<id>` using `published.json assets`; (3) serialise with `new XMLSerializer().serializeToString(clone)` so output is well-formed XHTML (void elements closed, attributes quoted, as REF §4 requires "close every element and quote every attribute"), strip the injected `xmlns`; (4) wrap in the artboard template (`support.js` line exactly as in REF §4, `<helmet><style>` with the font override, `<link rel="stylesheet" href="/_blob/<id>">` for each local stylesheet in original order, **including `css/footer.css`**, which the footer partial injects itself, `footer.html:5`); (5) measure `document.documentElement.scrollHeight` at the board width for `$preview` and `canvas.json h`; (6) assert no `{{`, no `<iframe>/<object>/<embed>`, no `data:` URI, no emoji, no secret patterns.
- **Two-phase build:** images and stylesheets are uploads (≤25 per call, REF §4). The generator emits `/_blob/PENDING:<path>` for assets missing from `published.json`, prints the upload list, the orchestrator uploads and records ids, the generator re-runs. Total upload: 6 distinct stylesheets that matter (`styles.css`, `css/header.css`, `css/footer.css`, plus per-page CSS) and under 40 images, each under 530KB (used images measured, e.g. `home-hero.jpg` 436013 bytes; far below the 15 MiB cap).
- **Header/Footer** as `Header.dc.html` / `Footer.dc.html` artboards mounted with `<dc-import name="Header" hint-size="100%,88px"></dc-import>` (never self-closed), so a nav tweak is made once. If spike S3 shows `dc-import` breaks the sticky/fixed header CSS, fall back to inline per-board copies.
- **Install the Design System into the canvas** (REF §4): `files` entry `"project/ds/CloverPrints/tokens.json": {"artifact":"<DS url>","path":"project/tokens.json"}` plus the `designSystems` record so the Theme menu shows the tokens.
- **Layout:** 80px between frames in a row, 120px between rows, row titles as `notes` of kind `title1` placed ≥223px above their row (REF §4).

**Recommended canvas scope (meets success criterion 2, justified).**

| Tier | Boards | Why |
|------|--------|-----|
| Gate (must be published for TOOL-01/criterion 2) | Início 1440 + 390; Produto (`product-urban-explorer`) 1440 + 390; Sobre 1440; Loja 1440; Projetos 1440; Nuno Santos 1440; FAQ 1440 (as the legal-page representative); Header; Footer; 4 reference boards | Together they contain **every** button kind and link kind in UI-SPEC: pills on photo (Início, Sobre), dark button (Início), form submit (Sobre), add-to-cart + chips + sticky bar + size-guide close + row links + breadcrumb (Produto), decorative `btn--sm` (Nuno Santos), prose links (FAQ), nav/footer/icon (Header/Footer). 390 is needed on Início and Produto because the sticky bar and mobile menu only exist there. |
| Complete set (second wave, same generator) | `product-wanderer-vessel`, `product-minimal-essence`, `lugar-seguro`, `privacy-policy`, `returns-policy`, `shipping-policy`, `terms-of-service`, `404` at 1440 | Same templates as the gate pages (3 products share one markup, 4 legal pages share one), so they prove nothing new; because boards are generated, adding them costs only publish calls. Do them if the orchestrator budget allows; do not block the phase on them. |

**Where the source files live.** Committed under `design/claude-design/` (and `tools/`), never only in `/tmp` or the container: they must survive resets (D-03). `published.json` stores artifact URLs and blob ids. Never put share tokens in it; the artifacts must stay private (see Security).

**Orchestrator checkpoints (executors stop and hand back at each).**

| CP | Orchestrator action | Gate before | User/orchestrator evidence after |
|----|---------------------|-------------|----------------------------------|
| C1 | Create the Design System once (`type_url` + `title`), publish a **minimal** set: `tokens.json`, `tokens.css`, `README.md`, `components/bundle.css`, `Button` preview+README, last `design-system.json` | Wave 1-3 done (contract final), `validate-artifacts` green | URL recorded; read back `project/tokens.json` and `tokens.css` and check spikes S1, S2, S5; user opens on phone (TOOL-01 evidence) |
| C2 | Publish the rest (Link, Cover, logos, full README) | S-results folded into the tools | user confirms the Components view lists Button + Link |
| C3 | Create the canvas once; publish `canvas.json`, `Main.dc.html`, reference boards, uploads of stylesheets | C2 | spike S3 (media queries at 390), S4 |
| C4 | Publish Gate page boards in batches (one board per call after index + Main) | C3 | user views Início and Produto on phone and desktop |
| C5 | (optional) publish the complete set | C4 | — |
| C6 | **Rehearsal:** user changes one token (e.g. a radius) on the Design System page; orchestrator `read`s `project/tokens.json` into `inbox/`; executor runs `tokens.cjs diff` then `apply`; verification passes | everything above | success criterion 3 demonstrated end to end |

**Spikes (answers fold into the tools; run at C1/C3; each is one read-back, no extra artifacts):**
- **S1** Do `rgba(...)` and 8-digit hex values survive in `tokens.json`/`tokens.css`? (publish one throwaway token inside the minimal publish and remove it in C2.)
- **S2** Does a `<link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500&display=swap">` in a `preview.html` `<head>` load in the Design System frame? (REF says previews load "tokens.css, the fonts and components/bundle.css"; Google Fonts in previews is not stated.)
- **S3** Is each artboard isolated in its own frame so `@media (max-width:…)` in the uploaded real CSS reacts to the **artboard** width (390), not the browser window? (If not, 390 boards need a different approach: a `.is-phone` class build or no real media queries.)
- **S4** Does a `<link rel="stylesheet" href="/_blob/<id>">` upload apply to an artboard (REF says yes) and does the properties panel edit class-styled elements by writing inline `style=` (REF: "Inline styles are what the properties panel edits; class styling still renders")?
- **S5** Does saving an edited token on the page keep the list shape and token order (so `diff` is exact)?

### Q2. Halyard in Claude Design

**Recommendation: Hanken Grotesk 400/500 as a stand-in via a Google Fonts `<link>`, placed *after* the Halyard names in the stack, applied only in artifacts.** Hanken Grotesk is the repo's own prior choice: `DESIGN-PROMPTS.md:35-37` — "A fonte real é **Halyard Text** (Adobe Typekit). Se a ferramenta não a tiver, o substituto mais próximo é **Hanken Grotesk**, ou em alternativa **Figtree**". Weights 400 and 500 are the only ones the contract uses (UI-SPEC Typography).

- Mechanism: the site's `--font-sans` stays `"Halyard Text Regular", halyard-text, halyard-display, system-ui, sans-serif` (fixes D10). The artifact stack is `… halyard-display, "Hanken Grotesk", system-ui, sans-serif`. For canvas boards the generator adds `<helmet><style>:root{--font-sans: …"Hanken Grotesk"…}</style></helmet>` so the real stylesheet (which does `font-family: var(--font-sans)` after the refactor) renders in the stand-in. Network in artifacts is limited to a Google Fonts `css2` link and uploads (REF §4).
- Why not "fallback stack only": with no generic family the real CSS renders in the default **serif** (measured), which makes the canvas look like a different brand; with `system-ui` the width would also differ (measured 288.69px vs `sans-serif` 269.27px for the same string).
- Why not upload Halyard: there are no font files in the repo and an Adobe Fonts kit is licensed for web delivery from Adobe, not for export `[ASSUMED]`; also the Typekit CSS host is outside the artifact network allow-list (REF §4).
- **Visual cost:** letterforms and widths differ from Halyard Text; label widths and line breaks will shift by a few percent `[ASSUMED, Halyard cannot be measured here]`. The canvas is therefore "same system, close type", not pixel-identical. Mitigations already in the contract: `white-space: nowrap` on buttons, heights come from `min-height` not content, and the live site (with Halyard) is the ground truth for the Playwright checks. State this on the canvas "Mapa" board in one line so the user does not read type differences as bugs.
- Open fact to ask the user: which Halyard weights the two kits (`uhg8sos`, `yiz2qnq`) actually ship. If 500 is not in a kit the live buttons already show synthesised bold; this cannot be checked here (Typekit unreachable).

### Q3. Button/link refactor (TOOL-02)

**Where the contract lives.** `styles.css`, appended as one block between `/* @design-system:begin button-link */` and `/* @design-system:end */`. All 15 pages `<link href="styles.css">` before `css/header.css` and page CSS `[VERIFIED: grep of every .html this session; e.g. index.html:7-10 styles.css, css/header.css, css/projects.css, css/home.css]`. `footer.css` is injected later inside the footer partial and therefore wins ties; its global `a {…}`, `a:active {outline:0}`, `a:hover {outline:0}` (`footer.css:135-155`) must go. Because header/page CSS loads after `styles.css` at equal specificity, leftover old rules can silently override the new contract: delete, don't layer.

**Contract skeleton** (all values from UI-SPEC "Button Contract" lines 172-183, quoted: `display: inline-flex; align-items:center; justify-content:center; gap: var(--esp-2)`, `min-height: var(--altura-toque)`, `padding: 0 var(--esp-4)`, `1px solid transparent`, `--raio-pilula: 999px`, `font-size 14px (md) / 16px (lg); font-weight 500; line-height 1.25; letter-spacing 0.02em`, `white-space nowrap`, `cursor: pointer`, "hover rule: only inside `@media (hover:hover)`"):

```css
/* @design-system:begin button-link  (copied verbatim to components/bundle.css; edit here only) */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: var(--btn-gap);
  min-height: var(--altura-toque); padding: 0 var(--btn-padding-x);
  border: 1px solid transparent; border-radius: var(--raio-pilula);
  font-family: inherit; font-size: var(--btn-rotulo); font-weight: var(--btn-peso);
  line-height: 1.25; letter-spacing: var(--btn-espacamento);
  text-decoration: none; white-space: nowrap; cursor: pointer;
  transition: background-color .2s ease, color .2s ease, border-color .2s ease, box-shadow .2s ease, transform .1s ease;
}
.btn--lg    { min-height: var(--btn-altura-lg); padding-inline: var(--btn-padding-x-lg); font-size: var(--btn-rotulo-lg); }
.btn--sm    { min-height: var(--btn-altura-sm); }
.btn--block { width: 100%; border-radius: var(--raio-bloco); }
.btn--primary { background: var(--cor-acao); color: var(--cor-sobre-acao); }
.btn--primary:active { background: var(--cor-acao-hover); transform: scale(.98); }
.btn--primary:focus-visible { outline: var(--foco-largura) solid var(--cor-foco); outline-offset: var(--foco-distancia); }
.btn--primary:disabled { background: var(--cor-linha); color: var(--cor-texto-2); cursor: not-allowed; }
@media (hover: hover) { .btn--primary:hover:not(:disabled) { background: var(--cor-acao-hover); } }
/* … dark, outline, inverse, outline-inverse, chip, icon, link-* … */
@media (prefers-reduced-motion: reduce) { .btn { transition: none; } }
/* @design-system:end */
```

(Kinds, states, chip semantics and the link table are specified exhaustively in UI-SPEC lines 187-262; this skeleton shows the pattern only. The old `transform: translateY(-2px)` lift is removed everywhere, UI-SPEC line 197.)

**Global hygiene in the same task:** `button, input, select, textarea { font-family: inherit; }`; `body { font-family: var(--font-sans); }`; `:root` gets `--font-sans`.

**Migration map by file** (selectors quoted from the files; "hook" = class kept for JS/Snipcart, no CSS):

(Product-page line numbers below are for `product-urban-explorer.html` and `product-minimal-essence.html`; `product-wanderer-vessel.html` is offset by +3 to +11 lines, so grep for the class rather than trusting the number.)

| File | Today | Becomes |
|------|-------|---------|
| `index.html:44` `<a href="store.html" class="home-btn home-btn--primary">Ver loja</a>` and `:196` | `home-btn home-btn--primary` | `btn btn--inverse` |
| `index.html:45` `class="home-btn home-btn--ghost">O estúdio` and `:197` `…>Contactar` | `home-btn home-btn--ghost` | `btn btn--outline-inverse`; copy → "Conhecer o estúdio" (45) and "Contactar o estúdio" (197) |
| `index.html:120` `<p style="margin-top:1.5rem"><a … class="home-btn home-btn--dark">Sobre o estúdio</a></p>` | `home-btn home-btn--dark` | `btn btn--dark`; copy → "Conhecer o estúdio"; replace the `<p>` with a `<div>` (the measured 55px height is a `<p>` baseline artefact) |
| `index.html:56,69` `class="home-link"` | `home-link` | `link-action` (14px, was 13px) |
| `index.html:172,178,184` `<span class="home-pillar__cta">` | span in a card link | `link-action` on the span |
| `index.html:199` `.home-cta__meta a` (email) | `css/home.css:343` | `link-inverse` class on the `<a>` |
| `about.html:43-44` `banner-btn banner-btn--primary/--ghost` | | `btn btn--inverse` / `btn btn--outline-inverse` (copy unchanged, D6) |
| `about.html:206,210` `conectar__info-value` links | `about.css:369-378` | `link-inverse` (keep `conectar__info-value` only for layout if still needed) |
| `about.html:172` bare `<a href="projects.html">trabalho anteriores…` | browser blue (measured) | `link-text` |
| `about.html:239` `<button type="submit" class="form-submit">` | | `btn btn--inverse btn--lg` + `<span class="btn__label">Enviar mensagem</span>` + trailing svg |
| `header.html:31` `class="cart-button snipcart-checkout"` | | `btn btn--icon cart-button snipcart-checkout` (keep both hooks; `.cart-count` is positioned against `.cart-button`, `header.css:183-193`) |
| `header.html:42,47` `menu-button menu-open-btn` / `menu-close-btn` | | `btn btn--icon menu-button menu-open-btn` etc.; keep `header.css` show/hide rules (`.menu-button { display: none; }`, line 199, and the `@media (max-width:1400px)` block) because `.btn` sets `display:inline-flex` and the later-loaded `header.css` must keep winning at equal specificity |
| `header.html:22-25` (desktop) and `:62-65` (mobile) nav `<a>` | `.nav-desktop ul li a`, `.mobile-nav-list li a` | `class="link-nav"`; active state via `aria-current="page"` (edit `main.js:177-195 setActiveNav`: remove `activemenu` handling, set/remove `aria-current`) |
| `footer.html` | `<p class="link"><a><span class="link">…</span></a><br>…` and `a.footer-icons` | restructure each column to a `<ul>`; links `link-text link-muted link-footer`; icon links `btn btn--icon`. Hit area 44px via `min-height` plus an equal negative margin so column heights stay (same trick as `header.css:84-85`). One file, all pages. Settle the UI-SPEC naming inconsistency (`link-footer` in the inventory vs `link-muted` in the Link table) as `link-text link-muted link-footer`. |
| `product-*.html:136,229` `<button type="button" class="js-add-to-cart cta-primary">` (3 files, page + sticky) | | page: `btn btn--primary btn--lg btn--block js-add-to-cart` ; sticky: `btn btn--primary btn--block js-add-to-cart`; label in `<span class="btn__label">` |
| `product-*.html:126-131` `<button class="size-btn" data-size="XS">` | | `btn btn--chip size-btn` + `type="button" aria-pressed="false"` (`aria-pressed="true"` on `M`) |
| `product-*.html:219` `size-guide-close` | | `btn btn--dark size-guide-close` |
| `product-*.html:123` `<button class="size-guide-link" type="button">` | | `link-text size-guide-link` (stays a `<button>`; `.btn` not applied) |
| `product-*.html:37` `.breadcrumb a`, `.breadcrumb-back` | `product-detail.css:29-36`, `projects.css:379-386` | `link-text link-muted` (+ `breadcrumb-back` for the icon layout) |
| `lugar-seguro.html:37`, `nuno-santos-landscaping.html:36` | `breadcrumb-back` | same |
| `nuno-santos-landscaping.html:79` `<div class="ns-browser__cta">` | | `btn btn--inverse btn--sm` (decorative, inside a card link) |
| `faq/privacy/returns/shipping/terms` prose `<a>` (≈ 20+ per page) | selector list `legal-pages.css:419-427` | **keep a selector list, point it at the contract**: `.link-text, .legal-section__lead a, … .faq-item__a a { …one rule… }` in the sentinel block. This keeps one definition and avoids ~70 mechanical HTML edits; future prose links get the style automatically. `404.html` `.legal-item__title a` → class `link-text`. |
| `.legal-nav__links a` (5 legal pages) | `legal-pages.css:392-413` | `link-text link-muted`; keep `[aria-current="page"]` (`pointer-events: none`) |
| `product-detail.js:271,278` `product-nav__btn` template | | add `link-row` to both generated anchors |
| `main.js:177-195` | `.activemenu` | `aria-current` |
| `product-detail.js:121-133,151-167` | chips/cta | D1-D3 |

Contextual rules that name old classes and must be re-pointed (or they silently stop applying): `home.css:357` `.home-hero__actions .home-btn { flex: 1 1 auto; justify-content: center; }`; `product-detail.css:643-648` `.sticky-cta .cta-primary`; `product-detail.css:655` `.product-details > .cta-primary { display: none; }`; `product.css:308-315` and `:335-337` `.product-details .cta-primary` (width 100% / max-width 420px, `width: auto` from 768px). Re-point to `.js-add-to-cart`/`.btn--block` hooks and `max-width: var(--largura-cta)`.

**Dead CSS to delete** (UI-SPEC section B, re-grepped this session: zero markup uses): `.button`, `.button2`, `.span`, `.span2` (`footer.css:3-36`, `form.css`), `.hero-btn`, `.submit-button`, `.formbutton`, `.form-link`, `.checkbox*` (`form.css`/`footer.css:44-54`), `.form-button` (`product.css:233-247`), `.back-button` (`product.css:48-64,258-263`), the duplicate `.cta-primary` block `product.css:144-163`, and the whole of `css/form.css` plus `form.html` and `main.js:42`; also `.footer-section …` (`styles.css:406-435`, no markup), the `.sidebar*`/`.smaller-icon` JS in `main.js:68-106` is unrelated and left alone. **Undefined custom properties** (static scan this session): `--primary-color` (footer.css:53, form.css ×13, header.css:94 is a comment), `--secoundary-color` (typo, footer.css:60,267, form.css ×6), `--tertiary-color` (form.css:154), `--fith-color` (form.css:277,452), `--corpri1` (form.css:319), `--quarternary-color` (form.css:343), `--sixth-color` (footer.css:118, form.css ×4), and a bare `var(--)` at `footer.css:48`. Live effect to expect when fixed: `footer { background-color: var(--secoundary-color) }` currently computes `rgba(0,0,0,0)` (transparent) and `p.link { color: var(--sixth-color) }` computes `rgb(0,0,0)` (measured). Replace with real roles (`--cor-fundo-2`, `--cor-texto-2`) deliberately and check the footer visually; do not "fix" by inventing the undefined names.

**Order of work so the site never ships half-migrated** (work is on a branch; `main` deploys, so each commit must still render a consistent site):
1. *Additive:* tokens, `--font-sans`, `button{font-family:inherit}`, the sentinel block. Nothing uses it yet; site unchanged except Arial buttons become Halyard (intended).
2. *Capture baseline:* `tools/verify/inventory.cjs` writes `baseline-interactive.json` (tag/class/size/font/colour/radius per interactive element, 15 pages × 2 widths) **before** step 3; post-migration diff must equal the visible-change list in UI-SPEC "Mapping" (e.g. `.cta-primary` height 42 → 48).
3. *Migrate by family, each family atomic (markup + JS + the CSS it needs together):* (a) header/footer partials + `main.js setActiveNav` + `header.css`/`footer.css` cleanup (one partial each = all pages at once); (b) `index.html`; (c) `about.html` + `contact-form.js`; (d) the three product pages + `product-detail.js` + `product.css`/`product-detail.css`; (e) legal prose selector list + `.legal-nav__links` + 404; (f) breadcrumb and `nuno-santos-landscaping.html`. Old CSS rules for a family are deleted in the same commit that removes its last markup use.
4. *Dead CSS and undefined variables* removed last, guarded by `css-vars.cjs` and a dead-selector grep.
5. Re-run the inventory diff and the full verification (Q6).

**Pitfalls specific to the nav and header:** the desktop nav link is deliberately `display: inline` with vertical padding so the `li::after` underline does not move (`header.css:78-86`). Making it a 44px-high box needs `display: inline-flex; min-height: var(--altura-toque)` **plus a negative block margin** to hand the extra height back; assert unchanged bounding boxes of `.nav-desktop li`, `.logo`, `.cart-button` before/after (the repo's own comments record a 2px/3px optical alignment, `header.css:41-47,127-134`).

### Q4. Token sync (TOOL-03)

**Design: `tools/tokens/tokens.cjs`**, CommonJS, no dependencies, plus `tokens.test.cjs`.

Commands (all print a table of changes; non-zero exit on refusal):

| Command | Does |
|---------|------|
| `export [--css styles.css] [--out design/claude-design/system/project]` | Parse `:root`, build `tokens.json` (list shape), `tokens.css`, `components/bundle.css`; validate against the grammar (names `^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$`, unique, ≤60 per family, ≤512 KB, no `var()`/`calc()`/named colours in values except colour aliases → `{name}`, lengths `px|rem|em|%|0` or number). Fails loudly instead of letting the page drop values silently. |
| `snapshot` | Copy the staged `tokens.json` to `design/claude-design/snapshot/tokens.json` (run by the orchestrator right after a successful publish). |
| `diff <inbox/tokens.json>` | Compare inbox vs snapshot: changed / added / removed; per changed token also compare against the **current CSS** value to detect conflicts (CSS edited since publish). |
| `apply <inbox/tokens.json> [--dry-run]` | For each changed token: validate (below), replace only the value text inside `:root`, report `name: old → new (line N)`. Refuses unknown names, removed tokens, invalid values, conflicts (exit 2). Never touches comments, other rules, the `@media` p3 override, or type styles (reports them as "not applied"). On success sets snapshot := inbox and re-exports to confirm CSS and artifact agree. |

**Parsing technique (prototype-verified on the real file):** mask comments with same-length spaces so offsets map back to the original text; find the first `:root {` and brace-match; split declarations on `;` at paren depth 0; keep `{name, value, startOffset}`. On the real `styles.css` this yielded 20 declarations. Writes replace `[startOffset, startOffset+value.length)` in the original string, so comments and formatting survive byte-for-byte.

**Value grammar for `apply` (whitelist, nothing else is accepted):**
```js
const NAME  = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/;
const HEX   = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;            // add 8-digit only after spike S1
const LEN   = /^-?(?:0|\d+(?:\.\d+)?(?:px|rem|em|%))$/;
const NUM   = /^-?\d+(?:\.\d+)?$/;
const ALIAS = /^\{([A-Za-z0-9][A-Za-z0-9_.-]{0,63})\}$/;          // → var(--name), target must be a colour token
const FN    = /^(?:rgb|hsl|oklch)\([0-9.,%\s\/-]+\)$/;            // plain numbers only (REF §3.1)
```
Reject anything containing `; { } / * \ @ url( expression( calc( var(` (outside the alias conversion). Per-family rule: colour family → HEX|FN|ALIAS; spacing/radius/size → LEN|NUM. Inbox is read with `JSON.parse` only; names are used as `Map` keys (never as object property writes) so `__proto__` cannot pollute; the CSS path argument is `path.resolve`d and must stay inside the repo.

**Which properties must be tokens** so likely tweaks are token edits: colours of each kind's fill/hover/label (primary, dark, inverse, outline-inverse border is rule-level for now), focus colour, link colour/hover; radius (pill, block, chip, icon, link); heights (md 44, lg 48, sm 32), paddings (md 24, lg 32), gap, label size/weight/letter-spacing, focus ring width/offset, underline thickness/offset; chip min width; CTA max width. The list is in Q1.

**Snapshot of last published:** `design/claude-design/snapshot/tokens.json`, committed. The inbox copy (orchestrator `read`) is git-ignored and only needs to live within the apply session. After `apply`, snapshot := inbox so the next diff starts clean.

**Unit tests (`node --test tools/tokens/`)**: (1) parse fixture with comments, nested `var()`, two `:root` blocks (only the first read), media override ignored; (2) export shape: list shape, names unique and valid, alias → `{x}`, case-normalisation (`#5ed7ff` equals `#5ED7FF` so no spurious diffs), no value kinds the page drops; (3) export→apply with the unchanged export is a byte-identical no-op; (4) one changed colour writes exactly one line and every other byte equals the original (comments preserved); (5) refuses unknown name, removed token, `red`, `transparent`, `calc(1px + 2px)`, `1px; } body{display:none`, `url(x)`, `var(--x)` for a length, alias to a non-colour; (6) conflict detection exits 2 and writes nothing; (7) `--dry-run` writes nothing; (8) the p3 `@media` block is untouched; (9) smoke test on the real `styles.css`: export succeeds and round-trips; (10) every `var(--x)` in the sentinel block is a token or `--font-sans`; (11) `tokens.css` regenerated by `export` contains `--cor-acao: …` for every colour token.

**Propagation test (automated criterion 3):** `tools/verify/propagation.cjs` copies the repo to a temp dir, writes an inbox with `raio-pilula: 12px` and `cor-acao: #0B3D91`, runs `apply`, then in Playwright asserts on all 15 pages that every `.btn:not(.btn--block):not(.btn--icon):not(.btn--chip)` has computed `border-radius: 12px` and that every `.btn--primary` background is `rgb(11, 61, 145)`; deletes the temp dir. Nothing in the real repo changes.

### Q5. Contact form: "A enviar…" + error line

**Facts found:** the only live Formspree form is `about.html:222` `<form class="conectar-form" action="https://formspree.io/f/mjybyvok" method="POST">` with fields `nome`, `email`, `assunto`, `mensagem`; no `_gotcha`, `_next`, `_redirect`, `_subject`, `_replyto` anywhere (grep over html/js/md). `form.html:14` is a dead duplicate on the same endpoint. Current behaviour: normal POST, browser leaves the site to Formspree's page.

**Formspree contract** (`help.formspree.io` and `formspree.io` are unreachable here: DNS fails; the following comes from search-result summaries of the official help centre and blog, so MEDIUM): send `Accept: application/json` so the response is JSON rather than a redirect `[CITED: help.formspree.io/hc/en-us/articles/360013470814 (search summary: "Be sure to set the Accept header to application/json so that the response comes back as JSON"; "this even works cross-origin")]`; honeypot is a hidden input named `_gotcha`, filled value means the submission is ignored `[CITED: help.formspree.io/articles/building-your-form/honeypot-spam-filtering.md (search summary)]`. Error body shape (`errors` array with `message`) comes only from third-party examples `[ASSUMED]`; one GitHub issue reports a **403 with a single `error` string when reCAPTCHA is enabled and the request is AJAX** `[ASSUMED: single third-party report]`. Therefore **never render server text**; treat any non-OK as the one fixed pt-PT error line.

**Pattern** (progressive enhancement; no-JS keeps the normal POST because the markup is unchanged; script only runs when `fetch` and `FormData` exist):

```js
// contact-form.js — loaded only by about.html (<script src="contact-form.js" defer></script>)
'use strict';
(function () {
  var form = document.querySelector('form.conectar-form');
  if (!form || !window.fetch || !window.FormData) return;            // no JS support: native POST still works
  var btn = form.querySelector('button[type="submit"]');
  var label = btn.querySelector('.btn__label');
  var errorEl = form.querySelector('.form-error');                    // <p class="form-error" role="alert"></p>, present and empty at load
  var okEl = form.querySelector('.form-status');                      // <p class="form-status" role="status" tabindex="-1"></p>
  var IDLE = label.textContent, BUSY = 'A enviar…';
  var ERROR = 'Não foi possível enviar a mensagem. Tente de novo ou escreva para info@cloverprints.com.';
  var OK = 'Mensagem enviada. Respondemos em 2–3 dias úteis.';  // pending user approval (D5)

  function busy(on) {
    btn.disabled = on; label.textContent = on ? BUSY : IDLE;
    if (on) btn.setAttribute('aria-busy', 'true'); else btn.removeAttribute('aria-busy');
  }
  form.addEventListener('submit', function (e) {
    var url; try { url = new URL(form.action); } catch (x) { return; }
    if (url.hostname !== 'formspree.io') return;                      // never POST anywhere else from script
    e.preventDefault();
    if (btn.disabled) return;
    errorEl.textContent = ''; okEl.textContent = '';
    busy(true);
    var ctrl = new AbortController(), t = setTimeout(function () { ctrl.abort(); }, 15000);
    fetch(form.action, { method: 'POST', body: new FormData(form),
                         headers: { Accept: 'application/json' }, signal: ctrl.signal })
      .then(function (res) {
        if (res.ok) { form.reset(); okEl.textContent = OK; busy(false); okEl.focus(); }
        else { throw new Error('status ' + res.status); }
      })
      .catch(function () { errorEl.textContent = ERROR; busy(false); btn.focus(); })
      .then(function () { clearTimeout(t); });
  });
})();
```

Rules embedded above: constant strings via `textContent` only; `disabled` + `aria-busy` + "A enviar…" while pending (UI-SPEC lines 313-314); button restored in both outcomes; focus returns to the submit button on error (so retry works and `role="alert"` announces), to the status element on success (`tabindex="-1"`). The `role="alert"`/`role="status"` containers must exist **empty in the DOM before** the text is written (reliable announcement). Browser validation (`required`, `type="email"`) runs before `submit` fires, so no duplicate checks. Add the honeypot to the markup as `<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" style="display:none">`; it travels in `FormData`. Style `.form-error` with `--cor-erro-sobre-escuro` (D4).

**Do not add** `_next`/redirect fields (custom redirect may be a paid Formspree feature `[ASSUMED]`). **Needs a user check before shipping:** in the Formspree dashboard for form `mjybyvok`, confirm reCAPTCHA is not forced for AJAX; the sandbox cannot test it (see Open Questions). If it is enabled, either disable it or keep the native POST and drop the enhancement.

### Q6. Verification approach

Scripts are CommonJS in `tools/verify/`, run with `node` (no installs). They start a ~12-line `http.createServer` over the repo root (the site cannot run from `file://`, `TROUBLESHOOTING.md` §0) on port 0.

**Stub, do not abort.** Aborting third-party requests produces `Failed to load resource: net::ERR_FAILED` console errors (observed: 4-5 per page). Fulfil them instead: Typekit/PhotoSwipe CSS → empty `text/css`, Snipcart/PhotoSwipe JS → empty `text/javascript`. Regex used and verified (0 errors on all 30 page loads): `/^https?:\/\/(use\.typekit\.net|p\.typekit\.net|cdn\.snipcart\.com|app\.snipcart\.com|cdn\.jsdelivr\.net|formspree\.io)\//`. Formspree gets its own per-test route (success 200 JSON, 403 JSON, 500, abort, delayed).

**Checks (per page, widths 1440 and 390; mobile context `isMobile:true, hasTouch:true` for 390):**

| # | Check | Method |
|---|-------|--------|
| 1 | Every `a`, `button`, `summary` is a contract element or on the allow-list | class contains `btn`/`link-*`, else must match the explicit allow-list (cards, `gallery-thumb`, `swatch`, `accordion-trigger`, `faq-item__q`, logo link, PhotoSwipe anchors) with an owner phase; anything else fails. Prose links inside the listed legal containers are accepted by container. |
| 2 | Font | first family of `getComputedStyle(el).fontFamily` (quotes stripped) ∈ {`Halyard Text Regular`, `halyard-text`}; catches Arial on any `<button>` (today 48 buttons on the three product pages compute Arial: 9 `accordion-trigger`, 12 `gallery-thumb`, 3 `swatch`, 18 `size-btn`, 3 `js-add-to-cart`, 3 `size-guide-link`) |
| 3 | Target size | `.btn` ≥ 44 high (48 for `--lg`, 32 and exempt for `--sm`); `--icon` and `--chip` ≥ 44 × 44 / ≥ 48 wide; `link-nav`, `link-row`, `link-footer` ≥ 44 high; inline `link-text` inside a sentence exempt (WCAG 2.5.8 inline exception, UI-SPEC line 106) |
| 4 | Focus ring | `page.keyboard.press('Tab')` loop (tested: stops at the last focusable, ≤ 50 stops/page); for each stop that is a contract element, `outline-style !== 'none'` and `outline-width >= 2px` and outline colour ∈ {`rgb(24, 91, 55)`, `rgb(255, 255, 255)`}. `label.menu-button` is not focusable (UI-SPEC "⚠ unresolved", Phase 5) — assert it is **absent** from tab stops and record it as a known exception, not a failure. |
| 5 | Contrast | WCAG ratio of label colour vs effective background (composite rgba over ancestors until opaque; photo-backed elements use the section's solid `background-color`, so photo heroes are approximate). ≥ 4.5 for all contract labels (skip `:disabled` / `aria-disabled`), footer and breadcrumb links included. The helper reproduces the UI-SPEC table (verified this session: 8.11, 10.85, 15.60, 13.69, 7.97, 7.37, 6.87, 4.40). |
| 6 | One line at 390 | for each `.btn`: text-range `getClientRects()` have ≤ 1 distinct `top` (±2px) and `scrollWidth <= clientWidth + 1`; page `documentElement.scrollWidth - clientWidth <= 0` (baseline today: 0 on all 30 loads) |
| 7 | No undefined `var()` | **static**, `css-vars.cjs`: collect every `--x:` declaration and every `var(--x` (with no fallback) across `styles.css`, `css/*.css`, and inline `style=` in `.html`; fail on use-without-definition and on bare `var(--)` |
| 8 | Console | `pageerror` and `console.error` = 0; any same-origin 4xx/5xx = failure |
| 9 | Dead selectors | `css-vars.cjs --dead`: for each selector class in the delete list, grep html/js for it; must be 0 uses before the CSS is removed, and 0 CSS definitions after |
| 10 | Interactive inventory diff | compare against `baseline-interactive.json`; expected deltas listed in the plan, anything else fails |
| 11 | Form behaviour (about only) | `page.route` Formspree: success → button text sequence "Enviar mensagem" → "A enviar…" (delayed fulfil) → "Enviar mensagem", `aria-busy` present then removed, `disabled` toggles, `.form-status` text set; 403/500/abort → `.form-error` has the exact UI-SPEC string and `role="alert"`; `javaScriptEnabled:false` context → submit produces a navigation POST to the endpoint with fields `nome`,`email`,`assunto`,`mensagem` (and empty `_gotcha`) |
| 12 | Product behaviour | stub Snipcart; click chip `XS` (stock 8) / an out-of-stock size via `page.evaluate(() => window.__STOCK…)` scenario; assert `aria-pressed` flips, add-to-cart label and icon intact (D2), `aria-disabled` chip still selectable (D3) |

**Cannot be tested here:** real Halyard rendering (Typekit blocked, DNS fails), real Formspree responses (including the reCAPTCHA question), Snipcart cart UI, PhotoSwipe lightbox, Claude Design rendering. These are covered by stubs plus the C1-C6 checkpoints. `TROUBLESHOOTING.md` §A also asks for text-scale runs (1.15, 1.3): add one run of check 6 with `html{font-size:20.8px}` (1.3×) as an optional extended check.

Timing: the 30-load baseline with a 60-stop Tab loop ran in **5.997 s** wall time in this container.

### Q7. Deploy exposure

`static.yml` uploads everything: `path: '.'` (quote: `# Upload entire repository` / `path: '.'`), using `actions/upload-pages-artifact@v3`. `v4.0.0` changed behaviour: "hidden files (specifically dotfiles) will not be included in the artifact" `[CITED: github.com/actions/upload-pages-artifact/releases]`. So today `.claude/`, `.planning/`, `.vscode/`, `.git*` are published (STATE.md blocker confirmed), and `design/`, `tools/`, `*.md` would be too. The repo holds 1031 tracked files, 108 MB in `Website_Imgs` (including a 27 MB `Mockup D.png` that no page uses). A secret-pattern grep over the repo (`sk-…`, `ghp_…`, `AKIA…`, private key headers) found nothing `[VERIFIED: grep, 0 hits]`; the Snipcart `publicApiKey` in `main.js` is a public key by design.

Minimal change (still an **open user decision**; make it a `checkpoint:decision` task before the first merge to `main`):

```yaml
      - name: Checkout
        uses: actions/checkout@v4
      - name: Setup Pages
        uses: actions/configure-pages@v5
      - name: Stage site files only
        run: |
          mkdir _site
          tar --exclude='./_site' --exclude='./.git' --exclude='./.github' --exclude='./.claude' \
              --exclude='./.planning' --exclude='./.vscode' --exclude='./design' --exclude='./tools' \
              --exclude='./*.md' --exclude='./Things to keep in mind.txt' --exclude='./LICENSE' -cf - . | tar -xf - -C _site
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v4
        with:
          path: '_site'
```
Notes: `CNAME`, `robots.txt` and `sitemap.xml` must still be copied, so exclude `Things to keep in mind.txt` by name, never `*.txt`. Exclude-list is preferred to an allow-list because a forgotten new site file would silently vanish with an allow-list. The smallest possible change is bumping `@v3` → `@v4` (drops dot-directories only, one line), which is a valid first step if the user wants minimal risk. Whether the user wants the large unused images (`Website_Imgs/Mockup*`, `14.png`, …) removed from the published site is a separate cleanup, not Phase 1.

### Q8. Security (summary; full table in Security Domain)

Threats and mitigations are listed in the Security Domain section (client-side form submit, artifact publishing, CSS rewrite from downloaded JSON, deploy exposure, canvas copies of the site).

### Pattern: contract-first, sentinel block
**What:** One block in `styles.css` delimited by `@design-system:begin/end`; everything the Design System previews need is derived from it.
**When:** always; it is what makes "tweak → CSS → every page" true and keeps the artifact from drifting.
**Example:** see Q3 skeleton.

### Anti-Patterns to Avoid
- **Second definition for the same thing** (the current state: `.home-btn`, `.banner-btn`, `.cta-primary` ×2, `.form-submit`). Delete, never layer.
- **Hand-writing canvas pages** or hand-maintaining `bundle.css`: both drift; generate.
- **Tokens with `var()` inside non-colour values**: the Design System page drops them (REF §3.1); keep literals.
- **Putting preview-only classes (`.is-hover`) in the production CSS.** Generate twins into the preview.
- **Rendering response text from Formspree.** Constant strings only.
- **`disabled` on size chips** (blocks selecting and reading "Esgotado neste tamanho").
- **Relying on cascade order** between `styles.css` and later sheets (`footer.css` is injected last and wins ties).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Well-formed markup for artboards | regex HTML→XHTML converter | `XMLSerializer` in Playwright on the live DOM | Closes void tags, quotes attributes, escapes entities correctly |
| Contrast math | ad-hoc approximations | WCAG relative-luminance formula (10 lines) with the UI-SPEC table as test vectors | The numbers in UI-SPEC are checked; the helper must reproduce them |
| Static server for tests | python/npm server | 12-line `node:http` handler | No dependency; partial injection needs HTTP |
| CSS value validation in `apply` | "looks fine" checks | strict whitelist regexes above + tests | A downloaded JSON is untrusted input that is written into CSS |
| Forced-state previews | duplicate hand-written state CSS | twin generator from the sentinel block | Otherwise a second source of truth |
| Form submission library | `@formspree/ajax` | ~60-line `contact-form.js` | No new third-party script; fully testable with route stubs |
| Pages exclusion | a custom upload script | tar-exclude staging step (or `upload-pages-artifact@v4`) | Standard Actions pattern |

**Key insight:** every "bridge" in this phase (CSS ↔ tokens.json, live pages ↔ artboards, sentinel block ↔ bundle.css) must be *generated and checked*, because the user will edit the Claude Design side without ever seeing the repo; any hand-maintained copy will drift the first time they do.

## Runtime State Inventory

This phase renames CSS classes site-wide (a refactor), so the five categories were answered explicitly:

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | None. The site has no database; `products.json` holds no class names. Browser storage is not used (grep: no `localStorage`/`sessionStorage` in `main.js`, `product-detail.js`, `lugar-seguro.js`). | None |
| Live service config | Snipcart configuration lives in the Snipcart dashboard and `data-item-*`/`SnipcartSettings`; it references **no CSS classes**. Formspree form config (reCAPTCHA, allowed domains, notifications) lives in the Formspree dashboard, not git. Typekit kit config (`uhg8sos`, `yiz2qnq`) lives in Adobe Fonts. Claude Design artifacts (daily-research canvas `3TjPWZcXThucEsA9B3MTMP`) are separate and untouched. | User check of the Formspree dashboard (Open Question 1); nothing to migrate |
| OS-registered state | None in this repo. The daily-research routine (08:33) writes to a *different* artifact and does not reference these classes. | None |
| Secrets/env vars | None reference the renamed classes. Snipcart `publicApiKey` at `main.js:200` is a public key; it must be stripped from any artboard (generator removes all `<script>`). | Generator test: no `publicApiKey` in `design/` output |
| Build artifacts / installed packages | No build output, no `node_modules`. Browser **HTTP caches** of `styles.css`, `css/home.css?v=2`, `css/projects.css?v=6`, `css/nuno-santos.css?v=4` carry old rules: the pages use manual `?v=` cache-busting on some sheets only. | Bump `?v=` on every changed per-page sheet, and add `?v=` to `styles.css` and `css/header.css` link tags in the same commit that changes them (they have none today) so returning visitors do not get new markup with old CSS (`styles.css` has no version query on any of the 15 pages) |

## Common Pitfalls

### Pitfall 1: Half-migrated cascade
**What goes wrong:** a page keeps an old class whose rule was deleted, or an old contextual rule (`.product-details .cta-primary`) still matches and fights `.btn`.
**Why:** equal specificity, later sheets win; `footer.css` loads last.
**How to avoid:** migrate by family; delete old rules in the same commit; run the inventory diff and the allow-list check.
**Warning signs:** a computed radius/height that matches neither old nor new values.

### Pitfall 2: Returning visitors get new HTML with old CSS
**What goes wrong:** GitHub Pages serves `styles.css` with a cache lifetime; new markup (`btn btn--primary`) renders unstyled for visitors with the cached old file.
**How to avoid:** add/bump `?v=` query strings on `styles.css`, `css/header.css` and every changed page sheet in the same commit as the markup (pattern already used: `css/home.css?v=2`).

### Pitfall 3: Typekit failure shows serif (D10)
Fix with the generic tail in `--font-sans`. Tests that run with Typekit stubbed render with the fallback font; `TROUBLESHOOTING.md:51-52` warns that layout tests with failed fonts are not conclusive, so width-sensitive checks (one-line labels) must have margin and be re-run by the user with the real font.

### Pitfall 4: Inline-element hit areas (nav, footer)
`min-height` does not apply to `display:inline`. Use `inline-flex` + negative block margin; assert geometry unchanged.

### Pitfall 5: Chip state semantics
`.active` and `disabled` today; contract wants `aria-pressed` and `aria-disabled`. Update CSS, JS and the three HTML files together; test both orders (select then add-to-cart; stock hits 0 after add).

### Pitfall 6: `renderAddToCartButtons` overwrites children
Any text write to the button destroys the icon (D2). Write only `.btn__label`.

### Pitfall 7: Design System silently drops values
Named colours, `var()`, `calc()`, `color-mix()` are dropped (REF §3.1). `export` must refuse them; S1 decides rgba/8-digit hex.

### Pitfall 8: Artboards publish refused over a newer save
People edit live (REF §4): read `canvas.json` and each artboard immediately before republishing; change only what was asked. Executors must never re-publish a board from disk blindly after the user has tweaked it: the checkpoint is "orchestrator reads, then merges".

### Pitfall 9: Reusing real CSS in artboards at 390
If artboards are not isolated frames (S3), `@media` queries follow the browser window, not the board. Decide after S3; do not build the 390 boards before then.

### Pitfall 10: `?v=` and `@import` order in preview/bundle
`bundle.css` must not contain `@import` or relative `url()`; there are none today.

### Pitfall 11: Error line on a dark band
D4: colour must be on-dark. Verification check 5 covers it only if the form states are forced in the test (trigger an error before measuring).

### Pitfall 12: Formspree reCAPTCHA vs AJAX
See Q5; user must check the dashboard.

## Code Examples

Token tool core (parse and validate):

```js
// tools/tokens/tokens.cjs — excerpt (CommonJS, no dependencies)
'use strict';
const fs = require('fs');

function maskComments(src) { return src.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')); }

function readRoot(src) {
  const masked = maskComments(src);
  const at = masked.search(/:root\s*\{/);
  if (at < 0) throw new Error('no :root rule');
  const open = masked.indexOf('{', at);
  let depth = 0, close = -1;
  for (let i = open; i < masked.length; i++) {
    if (masked[i] === '{') depth++;
    else if (masked[i] === '}' && --depth === 0) { close = i; break; }
  }
  const body = masked.slice(open + 1, close), out = new Map();
  let paren = 0, begin = 0;
  for (let k = 0; k <= body.length; k++) {
    const c = body[k];
    if (c === '(') paren++; else if (c === ')') paren--;
    if ((c === ';' && paren === 0) || k === body.length) {
      const m = /^\s*--([A-Za-z0-9_-]+)\s*:\s*([\s\S]*?)\s*$/.exec(body.slice(begin, k));
      if (m) out.set(m[1], { value: m[2], start: open + 1 + begin + body.slice(begin, k).indexOf(m[2]) });
      begin = k + 1;
    }
  }
  return out;                       // Map name -> {value, start offset in ORIGINAL text}
}
```

Playwright harness skeleton (stub, wait for partials, Tab loop) — structure verified by `base.cjs` this session (0 errors, 30 loads):

```js
const { chromium } = require('playwright');          // CommonJS; ESM import fails in this environment
const EXT = /^https?:\/\/(use\.typekit\.net|p\.typekit\.net|cdn\.snipcart\.com|app\.snipcart\.com|cdn\.jsdelivr\.net|formspree\.io)\//;
await page.route(EXT, r => r.fulfill({ status: 200, contentType: /\.css|typekit/.test(r.request().url()) ? 'text/css' : 'text/javascript', body: '' }));
await page.goto(url, { waitUntil: 'load' });
await page.waitForSelector('header .navbar');         // partials are injected at runtime
await page.waitForSelector('footer .footer-container'); // injected on requestIdleCallback (timeout 1500ms, main.js:41-49)
```

Contrast helper (reproduces UI-SPEC table; test vectors 8.11, 10.85, 15.60, 13.69, 7.97, 7.37, 6.87, 4.40):

```js
const lin = v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Standalone claude.ai/design + `DesignSync` / `/design-sync` | Design System and Design canvas **artifact types**, published by the main session | standalone product closes by 14 Dec 2026 (REF §1) | Do not use `DesignSync`; plan around orchestrator checkpoints |
| Pages artifact includes dotfiles (`upload-pages-artifact@v3`) | `@v4` excludes them | v4.0.0 `[CITED: github.com/actions/upload-pages-artifact/releases]` | One-line first step for Q7 |
| `.activemenu` class for current page | `aria-current="page"` | UI-SPEC | Also what `legal-pages.css:408` already does |

**Deprecated/outdated:** the Figma mirror (D-01); `--primary-color`-style variables (never defined).

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The canvas `x-dc` parser needs well-formed XML-like markup (so XMLSerializer output is required) | Q1 | If lenient, the generator is simply stricter than needed; no harm |
| A2 | `rgba()` and 8-digit hex may be dropped by the Design System page | Q1 / Pitfall 7 | If they survive, alpha values can become tokens (more tweakable); if dropped and used, previews break silently; hence S1 |
| A3 | Google Fonts `<link>` loads inside Design System `preview.html` frames | Q2 | Previews fall back to system font; canvas unaffected; hence S2 |
| A4 | Each artboard renders in its own frame so media queries follow the board width | Q1 / Pitfall 9 | 390 boards would show desktop layout; hence S3 |
| A5 | Adobe Fonts kit fonts cannot be exported/uploaded | Q2 | If allowed, Halyard could be uploaded; unlikely and the files are not in the repo anyway |
| A6 | Hanken Grotesk widths differ from Halyard by a few percent | Q2 | Label widths on the canvas differ slightly; visual only |
| A7 | Formspree returns JSON `errors[]` on 4xx; reCAPTCHA-enabled forms return 403 to AJAX | Q5 | Handled by showing one fixed error line for every non-OK; the user check protects against a form that cannot be submitted at all |
| A8 | Formspree custom redirect (`_next`) is a paid feature | Q5 | Only affects an option we do not use |
| A9 | Snipcart and PhotoSwipe stylesheets do not define a bare `.btn` class | Q3 | A collision would restyle cart/lightbox buttons; low risk (their classes are prefixed `snipcart-`/`pswp__`), checkable only with network |
| A10 | Disabling a focused button keeps or loses focus differently per browser | Q5 | We explicitly refocus the button/status after the request |
| A11 | GitHub Actions `ubuntu-latest` has `tar` and a writable workspace (true by design); `rsync` presence not relied on | Q7 | None |
| A12 | The repo is public (Pages on a free plan requires it) so `design/` and `published.json` would be world-readable after deploy | Security | Hence exclude `design/`; artifact URLs must never carry share tokens |

## Open Questions

1. **Does Formspree form `mjybyvok` have reCAPTCHA (or AJAX restrictions) enabled?**
   - Known: one live form, plain POST today; third-party report that reCAPTCHA + AJAX gives 403.
   - Unclear: the dashboard setting; the sandbox cannot reach Formspree.
   - Recommendation: `checkpoint:human-verify` task for the user (Formspree dashboard → form → settings), placed before the form-enhancement task ships; fallback = keep native POST.
2. **Approve the success copy** "Mensagem enviada. Respondemos em 2–3 dias úteis." (D5) and the **on-dark error colour** `#FCA5A5` (D4). Both deviate from, or extend, the approved UI-SPEC.
3. **Formal vs informal address** in existing about/index copy (D11). Leave as is in this phase unless the user says otherwise.
4. **Static.yml staging** (Q7): minimal `@v4` bump, or full staging, or nothing until later. User decision (STATE.md blocker).
5. **Radius default** (pill for auto-width, 10px for block, UI-SPEC "Open visual choice"): implement the default via `--raio-pilula`/`--raio-bloco`; the user picks on the `Raio` board; "10px everywhere" is then `raio-pilula: 10px` (one token). Plan C6 rehearsal can use exactly this change.
6. **Which Halyard weights do the kits ship?** (affects whether 500 is real). Needs the Typekit project page.
7. **Spikes S1-S5** answered at C1/C3 (see Q1).
8. **Delete `form.html` / `css/form.css` / `main.js:42`?** Recommended yes (D13); confirm in the plan since it removes files.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | tools, tests | ✓ | 22.23.5 | — |
| `node:test` | unit tests | ✓ | built in | — |
| Playwright (CommonJS) + Chromium | verification, canvas generation | ✓ | 1.63.0; chromium-1243 | none needed |
| ESM `import 'playwright'` | — | ✗ | `ERR_MODULE_NOT_FOUND` | use `.cjs` / `require` |
| git | commits, diffs | ✓ | 2.43.0 | — |
| python3 | ad-hoc server (not needed) | ✓ | 3.13.18 | node http server |
| rsync | — | ✗ locally | — | `tar --exclude` pipeline |
| Google Fonts (css2) | Hanken Grotesk check | ✓ | HTTP 200 | — |
| use.typekit.net (Halyard) | real font rendering | ✗ | curl code 000, DNS fails in WebFetch | stub; fallback stack |
| formspree.io / help.formspree.io | real form tests, docs | ✗ | DNS fails | route stubs; user dashboard check |
| cdn.jsdelivr.net (PhotoSwipe) | lightbox | ✗ | curl 000 | stub |
| GitHub API (`gh`) | release lookup | ✗ | "GitHub access to this repository is not enabled" | WebFetch of github.com release page worked |
| Claude Design Artifact tool | publish/read | ✗ for subagents | orchestrator only | checkpoints C1-C6 |

**Missing dependencies with no fallback:** none for executors; real Halyard and real Formspree behaviour need the user (checkpoints).
**Missing dependencies with fallback:** all third-party hosts (stubs).

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | `node:test` (Node 22.23.5, built in) for logic; Playwright 1.63.0 CommonJS scripts for pages |
| Config file | none — see Wave 0 (no `package.json` by design) |
| Quick run command | `node --test tools/ && node tools/verify/css-vars.cjs` |
| Full suite command | `node --test tools/ && node tools/verify/css-vars.cjs && node tools/verify/site-check.cjs && node tools/verify/propagation.cjs && node tools/design/validate-artifacts.cjs` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| TOOL-01 | Design System tree is valid for the artifact (tokens.json list shape/grammar, `@dsCard` line 1 with height 40-4000, bundle vars ⊆ tokens, index JSON v3) | unit/static | `node tools/design/validate-artifacts.cjs --system` | ❌ Wave 0 |
| TOOL-01 | Canvas tree valid (`support.js` line, all boards in `canvas.json`, no `data:`/iframe/emoji/`{{`, no secret patterns, all `/_blob/` ids resolved) | static | `node tools/design/validate-artifacts.cjs --canvas` | ❌ Wave 0 |
| TOOL-01 | Reachable on PC and phone, nothing installed | manual (checkpoint C1/C4) | user opens URLs | n/a (manual-only: runs in the user's Claude app) |
| TOOL-02 | Every button/link uses the contract; font, size, focus, contrast, one-line, console | e2e | `node tools/verify/site-check.cjs` | ❌ Wave 0 |
| TOOL-02 | No undefined `var()`, dead selectors gone | static | `node tools/verify/css-vars.cjs --dead` | ❌ Wave 0 |
| TOOL-02 | Visible changes equal the UI-SPEC list only | diff | `node tools/verify/inventory.cjs --diff` | ❌ Wave 0 |
| TOOL-02 | Contact form busy/error/success/no-JS | e2e | `node tools/verify/site-check.cjs --only form` | ❌ Wave 0 |
| TOOL-02 | Product chips/add-to-cart (aria-pressed, icon kept, OOS selectable) | e2e | `node tools/verify/site-check.cjs --only product` | ❌ Wave 0 |
| TOOL-03 | export/apply/diff logic, refusals, byte-preservation | unit | `node --test tools/tokens/` | ❌ Wave 0 |
| TOOL-03 | A token tweak reaches every page | e2e | `node tools/verify/propagation.cjs` | ❌ Wave 0 |
| TOOL-03 | Real user tweak round trip | manual (checkpoint C6) | orchestrator `read` → `tokens.cjs diff/apply` → site-check | n/a (manual-only: needs the Artifact tool and the user) |
| TOOL-03 | Routine file exists and is short | static | `node tools/design/validate-artifacts.cjs --routine` (checks `design/README.md` ≤ 60 lines and mentions the three steps) | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `node --test tools/ && node tools/verify/css-vars.cjs` (seconds).
- **Per wave merge:** `node tools/verify/site-check.cjs` (≈ 10-20 s with the extra checks; baseline loop alone was 6 s) plus the inventory diff.
- **Phase gate:** full suite green and checkpoints C1-C4 + C6 signed off before `/gsd-verify-work`.

### Wave 0 Gaps
- [ ] `tools/tokens/tokens.cjs`, `tokens.test.cjs`, `usage.json`, `type-styles.json` — TOOL-03
- [ ] `tools/verify/site-check.cjs` (server, stubs, checks 1-12), `css-vars.cjs`, `inventory.cjs`, `propagation.cjs` — TOOL-02/03
- [ ] `tools/verify/baseline-interactive.json` — captured **before** any markup migration
- [ ] `tools/design/validate-artifacts.cjs`, `build-system.cjs`, `build-canvas.cjs` and their tests — TOOL-01
- [ ] `design/README.md` (routine) and `CLAUDE.md` pointer — TOOL-03 criterion 4
- [ ] `.gitignore` entry for `design/claude-design/inbox/`
- Framework install: none.

## Security Domain

`security_enforcement: true`, ASVS level 1, block on high (`.planning/config.json`).

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | no accounts; artifacts are private by default and owned by the user |
| V3 Session Management | no | none |
| V4 Access Control | yes (artifacts, deploy) | artifacts private (verify not link-shared); Pages staging excludes `.claude/`, `.planning/`, `design/`, `tools/` |
| V5 Input Validation | yes | `tokens.cjs apply` whitelist grammar; `contact-form.js` renders only constant strings; browser `required`/`type=email` |
| V6 Cryptography | no | none hand-rolled; HTTPS only (Formspree, Typekit) |
| V7 Error handling & logging | yes | one fixed user-facing error; no echo of server or user text; no `console.log` of form data |
| V8 Data protection | yes | contact data goes only to Formspree (already declared in `privacy-policy.html:102,130`); not stored client-side |
| V10 Malicious code / supply chain | yes | zero new dependencies; scripts are dependency-free; no `eval`/`Function`/`child_process` in tools |
| V13/V14 API & configuration | yes | allow-listed endpoint host in the form script; no secrets in committed or published files |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Server response text injected into the DOM (XSS) | Tampering | never read response body into the page; `textContent` with constants |
| Form endpoint tampering (DOM-injected `action`) | Tampering | `new URL(form.action).hostname === 'formspree.io'` else leave native behaviour |
| Spam / endpoint abuse | DoS | `_gotcha` honeypot (hidden, `tabindex=-1`), button disabled while in flight, Formspree-side spam filtering; no client-side secrets |
| Double submit | Tampering | `disabled` + guard on `btn.disabled` |
| Hanging request | DoS | 15 s `AbortController`, then the error line |
| CSS injection via downloaded `tokens.json` | Tampering / Elevation | strict regex whitelist, refuse `; { } / * \ @ url( calc( var(`; replace only inside `:root` declaration values by offset; `JSON.parse` only, ≤512 KB; names as Map keys (no prototype pollution); path confined to repo; `--dry-run` default for the rehearsal |
| Malicious or accidental edit through the artifact page | Tampering | `diff` shows every change; `apply` reports and refuses unknown names; verification suite must pass before commit; changes reviewed as a normal git diff |
| Publishing secrets or private data into artifacts | Info disclosure | generator strips all scripts (removes the Snipcart public key and inline config); neutralises `form[action]`; `validate-artifacts` greps for `publicApiKey`, `api[_-]?key`, `secret`, `BEGIN … PRIVATE KEY`; only files under `design/claude-design/` are ever published |
| Artifact exposure (link sharing) | Info disclosure | artifacts private by default (REF §1); orchestrator confirms sharing stays private after each publish; `published.json` stores URLs, never share tokens; the artifact URL is also visible in a public repo, so a later flip to link-sharing would expose it |
| Whole-repo Pages upload | Info disclosure | Q7 staging step (user decision); today `.claude/`, `.planning/` are public |
| Third-party script/CSS compromise (Typekit, jsDelivr, Snipcart) | Tampering | unchanged by this phase; no new third-party loads on the site; Google Fonts only inside Claude Design artifacts |
| Playwright/tool scripts executing untrusted files | Elevation | scripts only read repo files and `inbox/tokens.json` as data; never `require`/execute them |

## Sources

### Primary (HIGH confidence — read or measured this session)
- Repo files read in full or in the cited ranges: `styles.css`, `css/home.css`, `css/about.css`, `css/header.css`, `css/footer.css`, `css/product-detail.css` (1-60, 300-480, 600-752), `css/product.css` (40-66, 140-165, 228-262, 300-345), `css/legal-pages.css` (360-460), `css/projects.css` (360-433), `css/nuno-santos.css` (225-260, 385-399), `main.js`, `product-detail.js`, `header.html`, `footer.html`, `about.html` (28-47, 170-260), `index.html` (40-200), `product-urban-explorer.html`, `404.html`, `.github/workflows/static.yml`, `DESIGN-BRIEF.md`, `DESIGN-PROMPTS.md`, `TROUBLESHOOTING.md`
- `.planning/phases/01-claude-design/{01-CONTEXT,01-UI-SPEC,01-CLAUDE-DESIGN-REF}.md`, `.planning/{REQUIREMENTS,STATE,ROADMAP}.md`, `.planning/config.json`
- Playwright measurements in this container: 15-page inventory at 1440; 30-load baseline (overflow, console errors, Tab loop) at 1440 and 390; font-width test; add-to-cart icon test; undefined-`var()` static scan; token-parse prototype (20 declarations); contrast computations
- https://github.com/actions/upload-pages-artifact/releases (v4.0.0 dotfile change; fetched)

### Secondary (MEDIUM confidence)
- Formspree help centre and blog as surfaced by web search summaries (Accept header, cross-origin AJAX, `_gotcha` honeypot, `@formspree/ajax`): help.formspree.io/hc/en-us/articles/360013470814, help.formspree.io/articles/building-your-form/honeypot-spam-filtering.md, formspree.io/blog/formspree-ajax/ — the pages themselves could not be fetched (DNS blocked)
- `01-CLAUDE-DESIGN-REF.md` (orchestrator's reading of the Artifact docs)

### Tertiary (LOW confidence, flagged `[ASSUMED]`)
- Formspree error body shape and the reCAPTCHA-403 behaviour (third-party GitHub issue and blog snippets surfaced by search)
- Halyard/Hanken metric difference; Adobe Fonts export licensing; Claude Design behaviours S1-S5

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — environment probed directly; no installs.
- Architecture (repo side): HIGH — every file, selector and class cited was read or measured.
- Architecture (Claude Design side): MEDIUM — depends on REF; five spikes isolate the unknowns.
- Form (Formspree): MEDIUM — official docs unreachable; defensive design avoids depending on the unknowns.
- Pitfalls: HIGH for repo-measured ones, MEDIUM for Claude Design ones.

**Research date:** 2026-12-09
**Valid until:** 2026-12-14 for Claude Design assumptions (the standalone product closes by then and the artifact types are new; re-check REF before C1), 30 days for the repo findings (until files change).
