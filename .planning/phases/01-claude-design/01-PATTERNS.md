# Phase 1: Claude Design - Pattern Map

**Mapped:** 2026-12-09
**Files analyzed:** 24 (new or modified, grouped where they share one pattern)
**Analogs found:** 14 / 24 (10 have no honest analog; see "No Analog Found")

All analog paths are git-tracked (checked with `git ls-files`). No `.cjs`, `.mjs`, test, `package.json`, `tools/` or `design/` file exists outside `.claude/`, so the Node tooling has no in-repo analog.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `styles.css` (tokens in `:root`, `--font-sans`, `button{font-family:inherit}`, sentinel block `.btn`/`.link-*`) | config + style | transform (tokens to rules) | `styles.css` `:root` lines 8-71 (itself) + `css/home.css:84-118` | exact (same file / same kind of rule) |
| `css/home.css` (delete `.home-btn*`, `.home-link`, re-point `.home-hero__actions .home-btn`) | style | request-response | `css/home.css:83-118` | exact (deletion source) |
| `css/about.css` (delete `.banner-btn*`, `.form-submit`, add `.form-error`/`.form-status`) | style | request-response | `css/about.css:24-49,431-451` | exact |
| `css/header.css` (nav, cart, menu button re-point) | style | request-response | `css/header.css:71-117` | exact |
| `css/footer.css`, `css/form.css`, `css/product.css`, `css/product-detail.css`, `css/legal-pages.css`, `css/nuno-santos.css`, `css/projects.css` (dead-rule deletion, contextual re-point) | style | request-response | the rules quoted in RESEARCH Q3 | exact (deletion) |
| `header.html`, `footer.html` (class migration, partials) | component (partial) | request-response | `header.html` itself (cart/menu markup) | exact |
| `index.html`, `about.html`, `product-*.html` x3, `lugar-seguro.html`, `nuno-santos-landscaping.html`, `404.html`, legal pages (markup class swaps) | component (page) | request-response | the current markup in each file (UI-SPEC "Mapping") | exact |
| `main.js` (`setActiveNav` to `aria-current`, remove `form.html` load at line 42) | utility | event-driven (DOM) | `main.js:177-196` | exact |
| `product-detail.js` (chips `aria-pressed`/`aria-disabled`, `.btn__label` write, `link-row` on nav template) | component logic | event-driven | `product-detail.js:116-167` | exact |
| `contact-form.js` (new, about.html only) | utility / controller | request-response (fetch POST) | `lugar-seguro.js` (page-scoped script shape only) | role-match (shape only; the fetch logic has no analog) |
| `.github/workflows/static.yml` (staging step) | config | batch | `.github/workflows/static.yml` (itself) | exact |
| `tools/tokens/tokens.cjs` | utility (CLI) | file-I/O + transform | none | no analog |
| `tools/tokens/tokens.test.cjs` | test | file-I/O | none | no analog |
| `tools/design/build-system.cjs`, `build-canvas.cjs`, `validate-artifacts.cjs` | utility (generator) | file-I/O, transform | none | no analog |
| `tools/verify/site-check.cjs`, `css-vars.cjs`, `propagation.cjs`, `inventory.cjs` | test / verification | request-response (Playwright) | none | no analog |
| `design/claude-design/**` (system and canvas artifacts, `published.json`, snapshot) | artifact / config | file-I/O | none (spec: `01-CLAUDE-DESIGN-REF.md` and RESEARCH Q1) | no analog |
| `design/README.md`, `CLAUDE.md`, `.claude/commands/design-apply.md` | docs | n/a | `TROUBLESHOOTING.md`, `DESIGN-BRIEF.md` (tone and layout of repo docs) | partial |

## Pattern Assignments

### `styles.css` (config, token + rule definitions)

**Analog:** `styles.css` `:root` block, lines 8-71, and the existing button rules in `css/home.css:84-118`.

**Token declaration pattern** (`styles.css:58-70`): role-named custom properties, one per line, trailing pt-PT comment with the contrast ratio. New tokens (`--cor-linha-forte`, `--raio-*`, `--esp-*`, `--altura-toque`, `--btn-*`) go inside this same first `:root` so `tokens.cjs` finds them. Lengths and colours must be literals (no `var()`/`calc()` in non-colour values; colour aliases like `var(--fo)` are the only allowed `var()`).
```css
	--cor-acao: var(--verde-floresta);   /* links, números, estados ativos, CTA */
	--cor-acao-hover: #12462A;           /* hover da ação: 10,67:1 em #FDFDFD */
	--cor-foco: var(--verde-floresta);   /* contorno de foco: 7,97:1, acima dos 3:1 */
	--cor-erro: #B91C1C;                 /* 6,36:1 em #FDFDFD */
```
Note: file uses tab indentation inside `:root` (lines 9-70) and the `@media (color-gamut: p3)` override at 75-79 must stay untouched (the token tool ignores it).

**Body font fix** (`styles.css:81-82`, change to `var(--font-sans)`):
```css
body {
	font-family: Halyard Text Regular, halyard-text, halyard-display;
```

**Core button pattern to replace** (`css/home.css:84-118`; the `.btn` base should keep these properties but move to tokens, drop the `translateY(-2px)` lift at line 99):
```css
.home-btn {
    display: inline-flex; align-items: center; gap: 0.5rem;
    padding: 0.85rem 1.6rem; border-radius: 2rem;
    font-size: 0.875rem; font-weight: 500; letter-spacing: 0.02em;
    text-decoration: none; border: 1px solid transparent; cursor: pointer;
    transition: transform 0.15s ease, background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}
.home-btn--primary { background: #fff; color: var(--cor-texto); }
.home-btn--primary:hover { background: #f0f0f0; }
.home-btn--ghost { background: transparent; color: #fff; border-color: rgba(255,255,255,0.55); }
.home-btn--ghost:hover { background: rgba(255,255,255,0.12); border-color: #fff; }
.home-btn--dark { background: var(--cor-fundo-escuro); color: #fff; }
.home-btn--dark:hover { background: #000; }
```

**Hover and focus convention** (`css/about.css:40-49`): hover inside `@media (hover: hover)`, focus ring white on dark. Copy this for `btn--inverse`/`btn--outline-inverse`:
```css
@media (hover: hover) {
    .banner-btn--primary:hover { background: #f0f0f0; }
    .banner-btn--ghost:hover { background: rgba(255,255,255,0.12); border-color: #fff; }
}
.banner-btn:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
```

**Code comments convention:** the repo explains the why in pt-PT comments (see `styles.css:22-57`, `css/header.css:78-83`). Keep the sentinel block comment in the same voice, with the English-only `@design-system:begin/end` markers as in RESEARCH Q3.

---

### `css/legal-pages.css` + prose links (style, selector-list pattern)

**Analog:** `css/legal-pages.css:419-455`. RESEARCH Q3 keeps a selector list and points it at the `link-text` contract rather than adding classes to ~70 anchors. Preserve this exact list shape; move it into the sentinel block:
```css
.legal-section__lead a,
.legal-section__text a,
.legal-section__note a,
.legal-list a,
.legal-item p a,
.legal-fact__value a,
.legal-table__cell a,
.legal-contact__value a,
.faq-item__a a {
    font-size: inherit;
    line-height: inherit;
    color: var(--cor-texto);
    text-decoration: none;
    border-bottom: 1px solid rgba(33, 36, 39, 0.4);
}
@media (hover: hover) { /* same selector list with :hover */ }
```
Becomes (per UI-SPEC): colour `--cor-acao`, `text-decoration: underline` (not a border-bottom), hover thickness 2px.

---

### `css/header.css` (nav links, `link-nav`)

**Analog:** `css/header.css:71-117`. Keep the "inline link plus negative margin" trick; the UI-SPEC change is 44px hit area.
```css
.nav-desktop ul li a {
    text-decoration: none;
    color: var(--cor-texto);
    text-transform: uppercase;
    font-size: 20px;
    font-weight: 300;            /* UI-SPEC: becomes 400 */
    padding: 10px;               /* becomes 12px horizontal, inline-flex + min-height 44 */
    margin: 0 -10px;             /* equal negative margin so layout does not move */
}
.nav-desktop ul li a.activemenu { color: var(--cor-acao); }   /* becomes [aria-current="page"] */
```
Also keep `.nav-desktop ul li::after` (lines 97-117, with `pointer-events: none`) untouched. `.menu-button { display: none; }` (about line 199) and the `@media (max-width:1400px)` block must keep winning against `.btn { display:inline-flex }` (header.css loads after styles.css).

---

### `main.js` (utility, event-driven DOM)

**Analog:** `main.js:177-196`, the function being changed. Replace the `activemenu` class handling with `aria-current`; keep the structure (product pages map to `store.html`, skip hrefs containing `#`):
```js
document.querySelectorAll('#navgatorList a, .mobile-nav-list a').forEach(a => a.classList.remove('activemenu'));
document.querySelectorAll('#navgatorList a, .mobile-nav-list a').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (href.includes('#')) return;
    if (href === current || (productPages.includes(current) && href === 'store.html')) {
        a.classList.add('activemenu');
    }
});
```
Also delete `main.js:42` (`loadPartial("form.html", "form-placeholder")`) with `form.html` and `css/form.css`. Caution: product pages do not load `main.js` (RESEARCH D9); do not assert `aria-current` there.

---

### `product-detail.js` (component logic, event-driven)

**Analog:** `product-detail.js:116-167` (the code itself). Three edits, all in these functions:

Chip selection, currently returns early for out-of-stock and toggles only `.active` (lines 121-133). Target: no early return, set `aria-pressed` on every chip, keep `.active` hook only if CSS still needs it:
```js
document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        if (btn.classList.contains('out-of-stock')) return;      // remove (D3)
        document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedSize = btn.dataset.size;
```
Availability, currently sets `disabled` (lines 151-158). Target: `aria-disabled` instead:
```js
btn.classList.toggle('out-of-stock', outOfStock);
btn.disabled = outOfStock;            // becomes setAttribute('aria-disabled', ...)
```
Add-to-cart label, currently wipes children (lines 160-167). Target: write only the `.btn__label` span:
```js
if (!btn.dataset.label) btn.dataset.label = btn.textContent.trim();
btn.disabled = stock === 0;
btn.textContent = stock === 0 ? 'Esgotado neste tamanho' : btn.dataset.label;   // D2: icon destroyed here
```
Also add `link-row` to the two generated anchors in the `product-nav__btn` template (around lines 271 and 278).

---

### `contact-form.js` (new; utility, request-response)

**Analog (shape only):** `lugar-seguro.js`, the only other page-scoped script. Copy: header comment (`// Filename:` plus a why paragraph), `'use strict';`, early return when the page lacks the target element, and a catch with a visible fallback.
```js
// Filename: lugar-seguro.js
// Lightbox for the mural photographs.
'use strict';
document.addEventListener('DOMContentLoaded', () => {
    const zooms = document.querySelectorAll('a.ls-mural-card__zoom');
    if (!zooms.length) return;
    ...
            try { await open(i); } catch (err) {
                console.error('Lightbox indisponível, a abrir a imagem diretamente:', err);
                window.location.href = a.href;     // graceful fallback to the plain behaviour
```
Differences to apply (the analog uses ES modules/`async`; RESEARCH Q5 specifies an ES5-style IIFE with `fetch`, `AbortController`, constant strings via `textContent`). Follow the Q5 code in RESEARCH (lines 386-420) for the logic; there is no in-repo fetch/form code to copy. Load with `<script src="contact-form.js" defer></script>` in `about.html` only, as `lugar-seguro.html` loads `lugar-seguro.js`.

**Markup it targets** (`about.html:222-241`): `form.conectar-form`, `button.form-submit` with trailing 14px svg. Migrate the button to `btn btn--inverse btn--lg` with `<span class="btn__label">`, add empty `<p class="form-error" role="alert">` and `<p class="form-status" role="status" tabindex="-1">`, plus the `_gotcha` honeypot input.

---

### `css/about.css` (form submit and banner buttons)

**Analog:** `css/about.css:24-49` (banner buttons, duplicates of `.home-btn`, delete) and `css/about.css:431-451` (`.form-submit`, delete after migrating to `btn btn--inverse btn--lg`). Keep only layout the contract does not cover (`align-self: flex-start; margin-top: 0.25rem;` from lines 445-446, move to a form-scoped rule). New `.form-error` goes in the `#conectar` section near the form rules and uses `--cor-erro-sobre-escuro` (RESEARCH D4), not `--cor-erro`.

---

### `.github/workflows/static.yml` (config, batch)

**Analog:** the file itself, lines 32-40. Insert a staging step between "Setup Pages" and "Upload artifact"; change `path`. Keep the existing step naming style (`- name:` Title-case) and the comment style:
```yaml
      - name: Setup Pages
        uses: actions/configure-pages@v5
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          # Upload entire repository
          path: '.'
```
Target snippet is in RESEARCH Q7 (tar `--exclude` staging into `_site`, then `upload-pages-artifact@v4` with `path: '_site'`). Mark as a user decision checkpoint before merging to `main` (CONTEXT deferred item).

---

### `header.html` / `footer.html` (partials)

**Analog:** the files themselves (they are the single source for all 15 pages; `main.js` injects them). Keep `snipcart-checkout` and `cart-button` on `header.html:31`, and `menu-button menu-open-btn` / `menu-close-btn` on lines 42 and 47. Add `btn btn--icon` in front, per RESEARCH Q3. `footer.html` loads `css/footer.css` itself (line 5), so footer CSS wins ties against `styles.css`.

---

## Shared Patterns

### Hover only on hover-capable devices
**Source:** `css/about.css:40-44`, `css/legal-pages.css:443-455`
**Apply to:** every hover rule in the sentinel block
```css
@media (hover: hover) { .banner-btn--primary:hover { background: #f0f0f0; } }
```

### Focus ring
**Source:** `css/about.css:46-49` (white, on dark), `css/product-detail.css:341-346` (`outline 2px var(--cor-foco)`, offset 2px)
**Apply to:** all `.btn--*` kinds and `.link-*`; green on light, `#fff` offset 3px on dark/photo.

### Cascade ordering
**Source:** load order in every page: `styles.css`, then `css/header.css`, then page CSS; `css/footer.css` injected last by the footer partial.
**Apply to:** all migration tasks. Delete old rules in the same commit that removes their last markup use. Equal specificity means later sheets silently win. Bump `?v=` on every changed sheet (existing pattern: `css/home.css?v=2` in `index.html`).

### JS style and hooks
**Source:** `product-detail.js`, `lugar-seguro.js`
**Apply to:** all JS edits. Behaviour hooks (`js-add-to-cart`, `size-btn`, `size-guide-link`, `size-guide-close`, `cart-button`, `snipcart-checkout`) stay as classes with no CSS beside the new `btn ...` classes.

### Comment voice
**Source:** `styles.css:22-57`, `css/header.css:78-96`
**Apply to:** all CSS and JS: explain the reason, in pt-PT for CSS (some JS comments are English). User-facing strings are pt-PT.

### Static-server and stubbing for any Playwright script
**Source:** none in repo; spec in RESEARCH Q6 (12-line `node:http` server, route stubs for typekit/snipcart/jsdelivr/formspree). CommonJS `require('playwright')` only (ESM import fails here).

## No Analog Found

Planner should use RESEARCH.md (and `01-CLAUDE-DESIGN-REF.md`) for these. Verified: `git ls-files` shows no `*.cjs`, `*.mjs`, `*.test.*`, `package.json`, `tools/` or `design/` outside `.claude/` and `.planning/`.

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `tools/tokens/tokens.cjs` | CLI utility | file-I/O, transform | No Node script exists in the repo. Use RESEARCH "Code Examples" (`maskComments`, `readRoot`) and Q4 grammar regexes. |
| `tools/tokens/tokens.test.cjs` | test | file-I/O | No tests exist. Use `node:test` + `node:assert` per Q4 list (11 cases). |
| `tools/design/build-system.cjs`, `build-canvas.cjs`, `validate-artifacts.cjs` | generator | file-I/O, DOM extraction | No generators exist. Use RESEARCH Q1 (XMLSerializer, `/_blob/` rewrite, twin-state generator). |
| `tools/verify/site-check.cjs`, `css-vars.cjs`, `propagation.cjs`, `inventory.cjs` | verification | request-response (Playwright) | No automated checks exist; `TROUBLESHOOTING.md` section 0 says nothing runs today. Use RESEARCH Q6 table and harness skeleton (RESEARCH line 600 onward). |
| `design/claude-design/system/**`, `canvas/**`, `published.json`, `snapshot/tokens.json` | Claude Design artifacts | file-I/O | New format dictated by the Claude Design artifact spec, not by repo code. |
| `design/README.md`, `CLAUDE.md`, `.claude/commands/design-apply.md` | docs/command | n/a | Partial analog for prose tone only: `TROUBLESHOOTING.md`, `DESIGN-BRIEF.md`. The command file belongs to the installed framework, so its format comes from `.claude/commands/*.md` (excluded from this search by instruction). |

## Metadata

**Analog search scope:** repo root `*.js`, `*.html`, `styles.css`, `css/*.css`, `.github/workflows`, all git-tracked files outside `.claude/`, `.planning/`, `SGVs/`, `Website_Imgs/`.
**Files scanned:** ~45 tracked non-asset files listed; 10 read in part (`styles.css`, `lugar-seguro.js`, `product-detail.js`, `main.js`, `css/about.css`, `css/home.css`, `css/header.css`, `css/legal-pages.css`, `static.yml`, `about.html`).
**Pattern extraction date:** 2026-12-09
