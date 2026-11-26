# DRAFTELM | ChippyMate & Mozaik UX / Workflow Research

**Research date:** 26 November 2026  
**Purpose:** Make an evidence-based, original DRAFTELM interface and development decision after Phase 5UX.5D.2.  
**Status:** Public-source desk research and visual analysis; not a hands-on evaluation of paid competitor software.

## Executive decision

Adopt a **light, adaptive, single-project CAD/manufacturing workspace**. The default Design and Manufacturing views use a left assembly/navigation area, large central live furniture view, and right contextual inspector. A compact, **dockable BOM / manufacturing schedule opens below or beside the still-visible model**, and selection remains synchronized in both directions. Drawings use a **large focused drawing-review studio** with settings/sheet thumbnails on the left, document preview in the centre, and an optional linked mini-model or component inspector when it helps. Large catalogue selection and special engineering checks may use focused dialogs. No new engineering calculation engine is required for the first prototype.

This combines the approachability and task-specific overlays visible in ChippyMate's public imagery with the production information, job-level presets, and full technical editor documented in Mozaik. The resulting interface, icons, copy, visual styling, layouts and code must be independently designed.

## Method and limits

- Examined ChippyMate's public homepage, pricing, tutorials, sign-in landing content and **user-supplied public screenshots** of fitted furniture, 3D, right-side Unit Inspector, Materials and Sheet Cutting, Cutting List, drawing-preview dialogs, quote dashboards and specialist profile windows.
- Examined Mozaik's UK Manufacturing and product pages, Help Centre guides for Room, Products, Product Editor, Cutlist, MultiPrint, 2D/3D Viewer, Settings, Material Library, Material Templates, Drawer Box Library, Edge Banding, dimension discrepancies, Settings Templates and Cadmate setup questions; inspected illustrative screenshots from public guides including the top/bottom/back construction-option diagrams.
- **Not** every page across both websites, every embedded image, or every historic release/video was evaluated. Publicly inaccessible account-only settings were not tested. ChippyMate's precise live behaviour is inferred only where an image suggests it; a screenshot cannot prove exact state synchronization or performance.
- Evidence levels: **Documented** = explicit vendor guide/claim; **Visible** = obvious in user-supplied/public screenshot; **Inference** = design reasoning, NOT competitor functionality verified firsthand.
- No DRAFTELM source repository access in this research session; current DRAFTELM status is based on prior Codex reports. Validate the code before implementation.

## 1. ChippyMate findings

### A. Main editor layout — Visible
Public images show a **light three-zone editor** with top project actions (e.g. 3D, Drawings, Materials, Quote), a left Construction Setup and room/wall panel, a large centre front/plan/side design canvas, and a right **Unit Inspector**. Selected units are visibly highlighted on the canvas. The right inspector offers grouped units (size, carcass, drawers, doors, shelves, ends, overrides) rather than permanently showing all fields. Canvas options include dimensions, wireframe, hiding fronts, zoom and fit. Different screenshots show fitted wardrobes, sloped cabinetry, kitchens and media units. These prove general presentation patterns, not that each function supports arbitrary manufacturing rules.

### B. Cutting list and sheet view — Visible
A user-provided screenshot shows **Cutting List** opened in a large overlay dialog with a dense parts table and options for a PDF/print/copy. Another shows **Materials and sheet cutting** in a large focused overlay: material/sheet rectangles grouped by sheet, a selected component details area and filters/print actions. These appear to be inspection/workshop views reachable from the top toolbar, not little dropdowns. Sheet utilisation, grain arrows and part mapping appear in the marketing imagery; the underlying algorithm, allowances and suitability for production were not independently tested.

### C. Drawings — Visible
Public screenshots show a **Drawings** dialog: configuration left (customer/construction views, page size/scale/view inclusion), generous live PDF/page preview right, and print/download at bottom. This is an excellent template *interaction pattern* for DRAFTELM's existing Workshop / Detailed Engineering / Custom packages, without copying layout pixels or proprietary assets.

### D. Product positioning and setup — Documented
ChippyMate markets itself principally as UK/Ireland carpentry and fit-out **quoting software** with customer records, reusable rates, PDF/quote sharing and 3D previews; its tutorials begin with a quote type, customer, editor and project grouping. Public pricing snapshot: Core £15/month, Pro £25/month, annual Pro £240/year (verify before commercial comparison). Its website recommends a laptop/desktop for the full builder. The screenshots/marketing are *not* evidence of approved shop-ready hole patterns, material procurement validation or CNC output.

**DRAFTELM implications:** Use welcoming interaction, prominent part inspector, clear top actions and progressive disclosure; preserve a different manufacturing-first engineering scope and much stricter provenance/release rules. Do not conflate its visual sheet-cutting screenshots with verified manufacturing calculations in DRAFTELM.

## 2. Mozaik findings

### A. Task-specific central work areas — Documented
Mozaik Products allows library-based placement with a large design area, placement parameters, product preview and a specific-item selector. The Product Editor is its own rich workspace with a live 3D preview, product log, Size / Info / Shape / Face / Interior / Parts / Hardware tabs and technical controls. The **Cutlist is a dedicated top-level tab**, not documented as a permanently docked panel under a live 3D viewer. MultiPrint gives the page canvas the most space, with left drawing/library components, preview and drawing/annotation tools. The 2D/3D Viewer has front/back/top/side/perspective views, layer visibility, orbit/pan, exploded assemblies and named saved views.

**DRAFTELM implication:** Keep central *context* adaptive. The model stays visible for design/manufacturing/BOM inspection, but drawings can take the main canvas and offer a linked mini-model on demand.

### B. Reusable defaults with controlled overrides — Documented
Settings Templates store recurring door/material/hardware settings. Material Templates separately assign material to categories and component roles, including doors/fronts, drawer boxes, cabinet parts and banding. Cabinets can follow **Use Job Setting** or receive a specific product override. Libraries contain physical stock thickness, sheet dimensions, grain and trim information. Product Editor provides modification history and manual part changes. This supports DRAFTELM's company preset > project role > occurrence override hierarchy and explains why a compact 'Inherited / Changed / Source' summary is crucial.

### C. Edge-banding workflow reveals an opportunity — Documented
Mozaik's edge-banding guide explicitly directs users through five areas: material records; material templates; edge-assignment table; job parameter; and door/drawer-front library toggles. The edge-assignment window lets users click the physical side of a part or use a dropdown. This is technically powerful but a potentially multi-step experience. DRAFTELM should give Basic users **one contextual part/face/edge selection workflow** while retaining resolved inherited sources and company override rules in Advanced.

### D. Cutting versus finished sizes — Documented
Mozaik explains that a panel with 400 mm finished width and verified 2 mm banding on two opposing edges has a 396 mm cutting width in its illustrated rule. The Cutlist has an explicit **Display Finished Part Size** toggle. This is a UX lesson, **not permission to implement DRAFTELM's cutting arithmetic without validated shop/process inputs**. Today, label DRAFTELM's dimensions as nominal and mark cutting/finished values 'Not established' until Phase 5D.5 provides verified material/process rules.

### E. Construction standards — Documented and visually inspected
Cadmate's setup questions illustrate plinth height, cabinet height, ends to floor or kick, front/rear rails, back/end/top/bottom join options and reveals. Its sectional diagrams show materially different ways panels meet, and reveal drawings distinguish multiple gaps. Mozaik's Drawer Box Library also configures construction, joinery, bottom recesses, standard heights/depths and clearances. DRAFTELM should eventually capture these as company-approved **construction families with explicit geometry and validation**, not just presentation presets. Do not implement this engineering scope in a UX shell phase.

### F. Other notable patterns — Documented
- Cutlists can be filtered by material/room/cabinet; different list types distinguish door, assembled drawer, panel stock and fabricated components.
- MultiPrint's drawing sheets are live and are automatically updated following project changes. It uses named page content, scale, symbols, annotations and dynamic project fields.
- 2D/3D Viewer supports different rendering levels and saved views, including front elevation and exploded assembly.
- Mozaik Manufacturing targets non-CNC cabinet shops and explicitly separates manufacturing drawing/optimizer functionality from CNC code in higher tiers.

**DRAFTELM implications:** Implement selection synchronization now, add named views and compact sheet/navigation controls later; prioritize real construction-rule validation over visually sophisticated but unsupported nested cutting plans.

## 3. Direct comparison and DRAFTELM decisions

| Dimension | ChippyMate (public images / site) | Mozaik (official guides) | DRAFTELM decision |
|---|---|---|---|
| Look | Light, modern and card/inspector-driven | Classic technical desktop UI | Original light workshop palette, clear hierarchy |
| Primary canvas | Central 2D design with 3D action | Task-specific design / editor / drawings / lists | Adaptive canvas; live model for design, manufacturing and BOM |
| Left side | Construction setup / areas | Product/room/tool library; drawings tree | Furniture tree, user-visible roles and tools |
| Right side | Contextual Unit Inspector | Editor tabs and 3D viewer tool panels | Contextual properties and source/issue details |
| BOM/cut list | Large overlay in screenshots | Dedicated Cutlist tab | Docked bottom as default; side-by-side inspection or expanded view |
| Drawings | Focused settings + preview overlay | Dedicated MultiPrint drawing canvas | Drawing Review studio; optional mini-model or 3D split |
| Selection | Canvas item highlights visible | Product selection, part editor, viewer | Bidirectional stable occurrence selection from BOM/viewer/issues/drawings |
| Materials | Saved rates/catalogues advertised | Deep structured stock/templates/overrides | Basic exact product picker; source/approval evidence, no fake catalogues |
| Edging | Public imagery not enough to verify governance | Five configuration locations; click-to-map physical sides | One visual Basic edit + advanced provenance, safe Apply |
| Engineering readiness | Quoting-focused scope | Manufacturing documented by module | Explicit preliminary/draft; approved release unimplemented |
| Product advantage | Accessible UI | Technical breadth | Traceable manufacturing-first core with a far simpler unified workflow |

## 4. Original DRAFTELM interface proposal

### Shell and navigation
- **Light default**: warm off-white/light neutral canvas, white panels, subtle dividers, restrained dark teal/blue action colour and accessible selection highlight. Avoid reproducing competitors' precise icon sets, colours, terminology or component arrangements.
- **Top project bar:** Project/New/Open/Save, job name/revision/draft status; adjacent mode navigation Design / Manufacturing / Inspect / Drawings / Review & Export. Do not add Quote or CNC actions before implemented.
- **Left sidebar:** product/assembly tree, four panel groups and occurrence list, switchable to template/catalogue navigation; collapsible, width-resizable.
- **Centre viewport:** existing interactive 3D, front/side/isometric, explode/selection. For BOM review keep viewport visible, not a tab away.
- **Right inspector:** selected part (name and stable ID), controls chosen by current task: dimensions, material, physical edges, grain/face, source, issues; technical details on demand.
- **Bottom dock:** BOM / Schedule / Issues, with drag-resize, optional side dock, maximise/restore and keyboard-accessible panel resizing.
- **Drawings workspace:** dedicated large page/document canvas; package and sheet tree on left; sheet status and controls at top/right; optional compact linked 3D preview. Preserve current Workshop 11, Engineering 15 and original 16-sheet configurations; never claim release approval.
- **Dialogs:** catalogue picker, advanced configuration, replacement confirmations and export preview are valid; do not hide routine 3D inspection behind a dialog.
- **Small screens:** stacked inspector/schedule sheets; do not promise a fully featured three-column desktop layout at 390px.

### Critical real interaction — BOM to model
1. Open project in Design or Manufacturing and expose BOM dock.
2. Click drawer front D1 (a stable physical occurrence, not only an aggregated role label).
3. Keep model visible and highlight precisely D1; optionally focus it without changing camera unless user requests.
4. Highlight its part/row and update right inspector in the same action.
5. Click D2 in 3D; selected BOM row and right inspector update in reverse.
6. Group rows expand into physical occurrences; never infer a representative part incorrectly.
7. Issue link selects affected occurrence and focuses material/edge/face/grain/finish if supported. Pending drafts, scope, review consent and project revision remain intact.
8. If source revision changes, invalidate stale selection-based review/export data instead of silently approving it.

### Drawings interaction
1. Choose Drawings; use large sheet canvas (no need to keep full 3D model visible if it crowds technical dimensions).
2. Left lists Workshop / Detailed Engineering / Custom and actual ordered sheets.
3. Selecting a page opens exact rendered preview with accurate page count, revision, and unresolved issue markers.
4. Toggle 'Inspect in 3D' to show a linked mini-model or side-by-side model drawing.
5. Clicking a part-related issue navigates to affected occurrence via existing shared state, not a disconnected duplicate.
6. 'Generate draft PDF' uses current existing tested engine; never makes manufacturingReady true.

### Material / cutting terminology safeguards
- Nominal model size: currently supported geometry dimensions.
- Cut blank size: **unverified / unavailable** unless supported by approved shop-specific rule set.
- Finished size: **unverified / unavailable** unless supported by same validated rule set.
- Material SKU/pins: only source-grounded company records; supplier/stock validation open when absent.
- Sheet optimization/continuous grain fit: show intention / provisional state until a real optimizer with trims, kerf, stock direction and shop processes exists.

## 5. Implementation sequencing

| Phase | Deliverable | Risk gate |
|---|---|---|
| **5UX.7A — NOW** | Audit current repo and implement an original **feature-flagged interactive unified-workspace prototype**, prioritizing bidirectional BOM-to-live-model selection; before/after screenshots | No geometry/BOM/drawing changes; all old views still accessible |
| **5UX.7B** | Harden and migrate Design + Manufacturing to responsive light shell with left tree / centre model / right inspector, dock resize/persist only safe UI preferences | Preserve draft/Apply, revisions and Save/Open v1 |
| **5UX.7C** | Full drawing studio and optional linked mini 3D; refine schedule/issue docking | Preserve original SVG/PDF fixtures and exact sheet counts |
| **5UX.7D** | Workshop-user study: cross-tool navigation, nominal vs cut terminology, group exceptions | Test independent users and measure task failures |
| **5D.5** | Source-verified engineering calculations for blank versus finished panels; manufacturing rules | No guessed arithmetic, tolerances, approval or release |

### 5UX.7A acceptance tests
- On a normal desktop viewport the live 3D model, BOM and selected-part inspector are visible together without navigating to Design.
- Selecting physical occurrence in BOM highlights only that occurrence in model; model selection highlights the exact BOM row and properties.
- Group summaries never silently imply identical parts or erase variants/occurrence IDs.
- Existing Basic/Advanced draft and reviewed Apply consent persist as current semantics require; selection never auto-applies or drops edits.
- No duplicate engineering state store. Reuse selected occurrence identity, model component selection, schedule data, project revision and pinned catalogues.
- Docked schedule expandable; long rows and narrow screens degrade deliberately; keyboard and screen-reader labels.
- Old interface remains available behind a feature flag until new shell is proven and accepted.
- Use actual reference 29 panels / 87 measures / 26 relationships and full original 16 SVG/PDF streams as regression gates; last reported suite baseline 1,053 tests, 56 Chrome check groups.
- Project-file schema v1 unchanged unless supported migration is specifically designed and tested. UI-only dock geometry can stay session-level.
- Manufacturing readiness false; unverified hardware excluded from approved purchasing.

## 6. Source register (public, clickable)

**ChippyMate**
1. [Homepage and screenshot gallery](https://chippymate.com/) — design/3D/quote workflow and public screenshot captions.
2. [Tutorials](https://chippymate.com/tutorials) — starting a quote, dashboard, project grouping, categories.
3. [Pricing](https://chippymate.com/pricing) — public Core/Pro plan and positioning snapshot.
4. [App entry page](https://app.chippymate.com/) — login/workspace areas, desktop-first note.
5. User-provided November 26 screenshots in this conversation — direct visual evidence of Fitted Furniture editor, Unit Inspector, Materials and Sheet Cutting, Cutting List and Drawings overlays. Do not reuse competitor images as DRAFTELM production assets.

**Mozaik**
6. [Mozaik Manufacturing, UK](https://www.mozaiksoftware.com/en-GB/mozaik-products/mozaik-manufacturing-) — scope, product library, manufacturing and MultiPrint positioning.
7. [Products Tab](https://mozaik.support.cyncly.com/hc/en-us/articles/43425255945617-Mozaik-Products-Tab-Customer-Guide) — libraries, model placement, selected item/3D.
8. [Room Tab](https://mozaik.support.cyncly.com/hc/en-us/articles/43424883102865-Mozaik-Room-Tab-Customer-Guide) — room workspace, defaults and dimensions.
9. [Product Editor](https://mozaik.support.cyncly.com/hc/en-us/articles/44831885477905-Mozaik-Product-Editor-Customer-Guide) — editor tabs, live preview, parts and overrides.
10. [Cutlist Tab](https://mozaik.support.cyncly.com/hc/en-us/articles/43534171162513-Mozaik-Cutlist-Tab-Customer-Guide) — lists, filters, finished toggle, exports.
11. [MultiPrint](https://mozaik.support.cyncly.com/hc/en-us/articles/43461669894801-Mozaik-MultiPrint-Tab-Customer-Guide) — dedicated canvas, live drawings, sidebar.
12. [2D/3D Viewer](https://mozaik.support.cyncly.com/hc/en-us/articles/44022076105745-2D-3D-Viewer-Customer-Guide) — viewing modes, saved views, explode and layers.
13. [Settings Tab](https://mozaik.support.cyncly.com/hc/en-us/articles/43424511537169-Mozaik-Settings-Tab-Customer-Guide) — material/construction defaults.
14. [Settings Templates](https://mozaik.support.cyncly.com/hc/en-us/articles/43948382857105-Settings-Templates-Customer-Guide) — reusable settings.
15. [Material Template Library](https://mozaik.support.cyncly.com/hc/en-us/articles/52651333702801-Mozaik-Material-Template-Library-Customer-Guide) — component role material hierarchy.
16. [Material Library](https://mozaik.support.cyncly.com/hc/en-us/articles/52648912231825-Mozaik-Material-Library-Customer-Guide) — stock, banding, grain, trims.
17. [Edge Banding workflow](https://mozaik.support.cyncly.com/hc/en-us/articles/40831414012945-How-to-Apply-Edge-Banding) — five configuration locations and side mapping.
18. [Cutting/finished dimension explanation](https://mozaik.support.cyncly.com/hc/en-us/articles/43567545837585-Resolving-Part-Dimension-Discrepancies-Edge-Banding) — finished size and banding logic.
19. [Drawer Box Library](https://mozaik.support.cyncly.com/hc/en-us/articles/43952293037969-Mozaik-Drawer-Box-Library-Customer-Guide) — construction, standard depth/height and jointing.
20. [Cadmate setup questions and illustrated joint conventions](https://help.cadmate.com.au/en_AU/getting-started/common-questions-to-consider-when-setting-up-mozaik) — plinths, rails, backs, doors and gaps.
21. [Mozaik support Design & Documentation index](https://mozaik.support.cyncly.com/hc/en-us/categories/41498689522705-Design-Documentation) — further advanced source context.

## 7. Copyright and independence

Studying publicly displayed software functions, conventions and workflows can inform an original product. Do **not** copy competitors' source, imagery, distinctive visual assets, screen layouts pixel-for-pixel, branding or proprietary documentation into DRAFTELM. Build an independently designed visual system and components. This is general product-design guidance, not a legal opinion.

## 8. Codex handoff

Use this report as a reference, inspect the **actual repo** and previous Phase 5UX.5B / 5UX.5C / 5UX.5D.1 / 5UX.5D.2 docs, then begin **5UX.7A** with the highest priority BOM-to-model interaction. Write a short, honest distinction in implementation report between research-backed UI principle, code actually implemented and deferred functionality.
