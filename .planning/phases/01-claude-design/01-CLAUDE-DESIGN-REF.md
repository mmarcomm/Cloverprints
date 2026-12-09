# Phase 1 — Claude Design reference (for researcher, planner, executors)

Written by the orchestrator from the two Artifact types' own documentation
(read 2026-12-09). Subagents cannot open those docs, so this file is the
reference. Facts only; decisions belong in RESEARCH.md / PLAN.md.

## 1. Who can do what

- **Only the main session (orchestrator) has the Artifact tool**: create an
  artifact from a type, publish files to it, upload assets, read its files
  back, list the user's design systems. `gsd-*` subagents (researcher,
  planner, executor, verifier) **cannot**. They can write files to disk.
  So every "publish to Claude Design" or "read the user's tweak back from
  Claude Design" step must be an **orchestrator step** (a checkpoint the
  executor stops at), with the files already prepared on disk.
- Do **not** use the `DesignSync` tool or `/design-sync`: they target the
  standalone claude.ai/design product, which closes by 14 Dec 2026.
- Artifacts are private by default. The user opens them from the Claude app
  (PC or phone), can comment, and (as owner) edit. No local install.
- Existing Design canvas, NOT for Phase 1 output: daily research,
  https://claude.ai/artifact/3TjPWZcXThucEsA9B3MTMP

## 2. The two artifact types

| Type | Link (type_url) | What the user gets |
|---|---|---|
| **Design System** | https://claude.ai/artifact/5M7UeXXcx16TP3vzVFNDzd | A browsable system: Overview (cover + brand book README), Colors, Typography, Spacing, Components (live previews + guidelines), Assets, Files. **Token values are editable on the page**; a save rewrites `project/tokens.json` and regenerates `project/tokens.css` and `project/api/*`. |
| **Design (canvas)** | https://claude.ai/artifact/QKN21svewxgyPb6SYRqWnd | An infinite canvas of artboards (`*.dc.html`). Viewers edit text in place, a properties panel edits **inline styles**, a Tweaks panel edits declared props, Play mode runs interactive artboards, artboards can link to each other, comments anchor to elements. |

Create each **once** (publish with `type_url` + `title`, no files) and use the
returned `url` for every later call. Never send `type_url` again.

## 3. Design System — files under `project/`

| Path | What | Rules |
|---|---|---|
| `design-system.json` | the index | Sent **once, in the LAST call**. New index: `{"v":3,"layout":"files","createdOnFiles":{"v":1,"at":"<ISO now>"},"title":"Clover Prints","namespace":"CloverPrints","libraries":[],"sections":{},"groups":["Logos"],"assetGroups":{"Logos":{"name":"Logos","tile":"l","order":[],"files":{}}},"blobs":{},"docs":{"readme":"project/README.md","sections":[]},"lastChange":{"by":"<user or Claude>","at":"<ISO>","via":"Claude Code","note":"…"}}`. On later changes: read it right before, change only `lastChange` and touched keys. |
| `tokens.json` | THE tokens | **List shape**, never a DTCG name→value map (the page can't read maps). See §3.1. ≤512 KB. |
| `tokens.css` | compiled tokens | The page regenerates it on save. For a new system write the first one ourselves: line 1 `/* Clover Prints — generated from tokens.json */`, then `:root, [data-theme="light"] { --<color>: …; }`, `:root { --<spacing>; --<radius>; --<other>; --font-<key>; }`, one `.<style>` class per type style, `@font-face` per font file. |
| `README.md` | the brand book | Usage rules for a consuming agent, imperative, naming tokens. Sections: content fundamentals (pt-PT, formal address, real copy quoted), visual foundations (colour, type, spacing, states, borders, radii, layout), iconography. **No title, no provenance, no build notes.** |
| `components/<Comp>/README.md` | guidelines | First sentence = summary. When to use, what the consumer supplies, do/don't. `<Comp>` = ASCII JS identifier (e.g. `Button`, `Link`). |
| `components/<Comp>/preview.html` | live preview | **Line 1:** `<!-- @dsCard group="Actions" height=N subtitle="…" -->` (height 40–4000). Then a small complete HTML document rendering ONE component in a few states. Rendered in a frame that already loads `tokens.css`, the fonts and `components/bundle.css`, with `<html data-theme="light">`. Relative files: `../../<path>`; uploads: `/_blob/<id>`. No iframes. |
| `components/bundle.css` | component stylesheet | Loaded after tokens.css. For this static site: the site's button + link CSS (the new `.btn` / link classes), `url()` paths repaired. **No `bundle.js` is needed**: the Components view lists every `components/<Comp>/` folder with a preview.html or README.md; previews are "static renditions" styled by bundle.css. |
| `components/Cover/preview.html` | the cover | Written last. Line 1 `<!-- @dsCard height=288 -->` (240–360). 960 px wide layout, no media queries. One inline SVG of 3–5 colour blocks in identity colours (classes bound to tokens) + ONE pattern from the system's character + the name (as large as 120 px, bottom-left, ≤440 px text block) + one 13–14 px tagline. Folder stays bare (no README). |
| `assets/<Group>/<file>` | logo, icons, images | Pictures (SVG too) are **uploads**: `Artifact publish {url, file_path, asset:true}` → `/_blob/<id>`; recorded in the index `assetGroups.<Group>.files.<name> = {"name","blob":"<id>","size","type"}` plus `order`. A text file in a group (its `README.md`) is a plain file. |
| `fonts/<file>` | font binaries | Listed in `tokens.json` `type.fonts[].file`. **Halyard comes from an Adobe Fonts (Typekit) kit; the repo has no font files**, so nothing can be copied: `type.fonts` stays empty, the stack is named in `type.families`, and previews render in the fallback (only Google Fonts load in artifacts). |
| `api/…`, `manifest.json` | GENERATED by the page | Never write them. |

Caps: ≤255 paths per publish call, ≤15 MiB a file, 16 MiB a call.
Paths relative, no `..`, no dot-files, no `package.json`/lockfiles/`CLAUDE.md`.

### 3.1 `tokens.json` grammar (what silently drops)

```json
{"name":"Clover Prints","version":1,
 "color":{"themes":[{"id":"light","name":"Claro"}],
  "tokens":[{"name":"cor-acao","value":"#185B37","usage":"Primary action fill (add to cart). White label on it: 7.6:1."},
            {"name":"cor-foco","value":"{cor-acao}","usage":"…alias example…"}]},
 "type":{"fonts":[],"families":{"sans":"halyard-display, \"Hanken Grotesk\", system-ui, sans-serif"},
  "groups":[{"name":"Texto","family":"sans","styles":[{"name":"rotulo","fontSize":"14px","lineHeight":"20px","fontWeight":500}]}]},
 "spacing":{"tokens":[{"name":"esp-1","value":"4px","usage":"…"}]},
 "radius":{"tokens":[{"name":"raio-botao","value":"999px","usage":"…"}]}}
```

- Every family except `type` is `{"tokens":[{name,value,usage}]}`. Extra
  families allowed with the same shape (e.g. `size` for `altura-toque`),
  ≤60 tokens each, ≤12 extra families.
- Names `^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$`, unique across all families
  except type. A token `cor-acao` compiles to `--cor-acao`, i.e. **the CSS
  custom property name minus `--`**: the site's existing names map 1:1.
- Colour values: hex, `rgb()/hsl()/oklch()` with plain numbers, or an alias
  `"{other-colour-token}"` that exists. **Dropped:** named colours
  (`transparent`, `currentColor`, `white`), `var()`, `calc()`, `color-mix()`.
- Lengths `px|rem|em|%|0` or a number; lineHeight may be unitless (<10);
  fontWeight 1–1000.
- Text-colour usage notes name their grounds and must hold 4.5:1 (3:1 for
  24 px+, borders, focus rings, icons). A failing pair from the real source
  stays exact and is flagged in its note.

## 4. Design canvas — files under `project/`

- **`project/canvas.json`** (index): `{"v":3,"createdOnFiles":{"v":1,"at":"<ISO>"},"title":"…","launch":{"view":"canvas"},"pages":[{"id":"…","name":"…"}],"boards":{"Main.dc.html":{"x":0,"y":0,"w":1440,"h":900,"title":"…","page":"<page id>","expand":"fill"}},"order":["Main.dc.html",…],"notes":{},"designSystems":[]}`.
  First artboard is `Main.dc.html`. 80 px between frames in a row, 120 px
  between rows. `notes` with `"kind":"title1"` = a 72 px row title, placed
  ≥223 px above its row. `pages` ≤40. `is_interactive: true` only on
  artboards with working controls.
- **Each artboard** is one whole `.dc.html` file:

```html
<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<title>Início — 1440</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
body{margin:0}
a{color:#185B37}a:hover{color:#0F3D24}
</style>
</helmet>
<div style="…fluid root…">…markup…</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":4200}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
```

- Rules that fail silently: keep the `support.js` line exactly; close every
  element and quote every attribute; all UI is markup (never built by
  script); `{{hole}}` is a dotted lookup into `renderVals()` only;
  `<sc-for list="{{items}}" as="item">`, `<sc-if value="{{x}}">`;
  `data-props` single-quoted JSON; no `<iframe>/<object>/<embed>`; no
  emoji; real `<button>`, `<a href>`, `<input>`+`<label>`.
- **A web PAGE** artboard: `"expand":"fill"` in its board entry, fluid root
  (no px width; `max-width` container, rem/%/fr; grids
  `repeat(auto-fit, minmax(min(<n>px,100%),1fr))`), `$preview` = `w`×`h`,
  `h` = the page's height at `w`. Desktop `w` 1280–1440; phone 390.
- **Shared parts**: `<dc-import name="Header" hint-size="100%,88px"></dc-import>`
  mounts the sibling `Header.dc.html` (itself an artboard; list it in
  `boards`). Props pass as attributes (kebab→camel). Never self-close.
- **Links between artboards**: `<a href="Produto.dc.html">` moves Play to it.
- **Assets**: every image, CSS, JS or font file is an upload
  (`Artifact publish {url, file_path, asset:true}`, or up to 25 at once with
  `file_paths`) → `/_blob/<id>`, used verbatim in `<img src>`, `url()` inside
  `<helmet><style>`, or `<link rel="stylesheet" href="/_blob/<id>">` in
  `<head>` after the support.js line. Never `data:` URIs. **So the site's real
  stylesheets can be uploaded and linked** — then page artboards can reuse
  the site's real markup and classes. Inline styles are what the properties
  panel edits; class styling still renders.
- Network: only a Google Fonts `css2` `<link>` in `<helmet>` and the uploads.
- **Install a design system into a canvas** (so its Theme menu shows the
  system's tokens): `files` entry
  `"project/ds/<folder>/tokens.json": {"artifact":"<DS url>","path":"project/tokens.json"}`
  (copied server-side) plus a `designSystems` record
  `{"title","namespace":"<folder>","artifact":"<DS url>","version":null,"copiedAt":"<ISO>"}`.
- Publish: `{url, root:"<dir>", file_path:"<dir>/project/canvas.json", files:{"project/X.dc.html":"project/X.dc.html", …}}`.
  New canvas: index + `Main.dc.html` first, then one artboard per call.
- Revising: people edit live. Read `canvas.json` and each artboard right
  before changing it; change only what was asked; a publish over a newer
  save is refused (re-read and redo).

## 5. Reading the user's tweaks back (TOOL-03)

- Token tweaks on the Design System page land in `project/tokens.json`
  (and `tokens.css`). The orchestrator `read`s `project/tokens.json`
  (`{action:"read", url, path:"project/tokens.json"}` saves it locally).
- Canvas tweaks land in the artboard's `.dc.html` (inline styles, text,
  Tweaks props). The orchestrator `read`s that file.
- Either way, a repo-side script can diff the read copy against the last
  published copy and apply changes to `styles.css` / `css/*.css`. Keep a
  copy of what was last published so the diff is exact.
- Implication: **every property the user is expected to tweak (colours,
  radius, heights, paddings, type sizes of buttons/links) should be a
  token**, so a tweak is a token edit on the Design System page, not a
  hand edit inside a preview file.
