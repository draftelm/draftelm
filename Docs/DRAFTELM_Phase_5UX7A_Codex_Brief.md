# DRAFTELM — PHASE 5UX.7A: ORIGINAL UNIFIED WORKSPACE / LIVE BOM INSPECTION PROTOTYPE

## Goal
Build a **real, browser-testable, feature-flagged prototype** of a light desktop-style DRAFTELM workspace that prevents the current BOM-to-model navigation problem. Use the competitor study **`DRAFTELM_ChippyMate_Mozaik_UX_Research_2026-11-26.md`** (place in `Docs/`) as product research, not as a template to copy. Do NOT rebuild furniture geometry or the drawing generator.

## Existing implementation / baseline
The project is Next.js, React, TypeScript, interactive furniture geometry and manufacturing data, with shared panel selection. The latest reported Phase 5UX.5D.2 baseline: **1,053 automated tests; 56 Chrome test groups; 29 reference panels / 87 measurements / 26 relationships; 16 reference SVG/PDF output streams preserved; project file format v1**. Check actual repository state and docs first. Earlier phases created compact manufacturing editor, schedule-to-panel navigation, saved projects, and Workshop (11 pages) / Detailed Engineering (15 pages) / existing full 16-page reference document packages.

## First: audit actual code
- Read docs for 5UX.5B, 5UX.5C, 5UX.5D.1, 5UX.5D.2, 5UX.4; identify actual route, UI shell, model viewer, data stores, occurrence-selection state, BOM/schedule, issue targeting, inspector, open/save, PDF.
- Capture **same-size before screenshots**: Design, Manufacturing/Panel Setup, Schedule/BOM selected part, Drawings & Export. Identify exact source of 'select BOM row -> need to switch to Design to see highlight' UX problem.
- Confirm source tree/active branch, git status and current test baseline before edits. Do not rely blindly on previous report.

## Build one original, customer-visible, feature-flagged prototype
**Design direction:** Light theme with neutral whites/warm greys, restrained teal/blue, modest borders, uncluttered typography. Do not copy ChippyMate or Mozaik assets, exact trade dress, buttons or structure pixel-for-pixel. Desktop-first but responsive.

**Workspace shell:**
1. Top compact project bar: job name, project revision and truthful unsaved/draft status, New/Open/Save using existing functions; navigation with Design / Manufacturing / Inspect / Drawings (use existing route patterns; no fake links or disabled features posing as active).
2. Left collapsible assembly/parts tree, using actual reference groups (Fronts 4; main Carcass 4; Back 1; Drawer Boxes 20) with role subgroups; derive dynamic counts from actual occurrences.
3. Centre: **existing live 3D viewer** with existing picking, view controls, reference geometry and highlight logic, visible at the same time as BOM and inspector.
4. Right contextual properties inspector for actual selected physical occurrence: real name, role, nominal dimensions, applied board/edging/grain status, and current source/issue status; link to existing editing controls. Do not create a competing editing implementation.
5. Bottom **resizable, accessible BOM/Schedule/Issues dock**; can collapse/maximise, supports keyboard, and ideally optional side dock if low-risk. Default BOM is open below model. Preserve original ten-field schedule details, counts and variant distinctions; show compact lines by default and details on demand.

**Essential interaction (must work end-to-end):**
- Click exact occurrence `D1` in docked BOM -> viewer highlights only D1 **without changing tabs**; right inspector shows D1.
- Select D2 by clicking 3D -> BOM highlights/scolls D2 into view and inspector updates.
- Grouped/variant rows never silently select a representative occurrence. Reveal exact occurrences before targeted edit.
- Issue-to-panel uses actual issue mapping to update selection and focus relevant existing editor controls; invalid mapping falls back safely.
- Switching design/manufacturing/inspection panels must preserve existing drafts, Apply scope, consent semantics, revision stale checks, camera/view selection where supported.
- No view-only click should commit/Apply or mutate geometry/specification. Viewer camera movement is ordinary UI-only state.

**Drawings treatment in prototype:**
- Keep existing fully working Workshop / Detailed Engineering / Custom drawing flow.
- Provide a clear **Drawings Review** entry that displays the actual current drawing preview prominently, with sheet navigator/settings and correct draft messaging.
- If feasible, prototype an **optional linked compact model inspector** beside the drawing; if infeasible, document as UX7C and keep existing drawing UI entirely intact. Do not rewrite or introduce a new CAD drawing editor.

**Safety / project data:**
- Keep **one engineering source of truth**. Selection and dock layout are UI state; do not duplicate BOM or project configuration.
- Reuse known occurrence, face and physical edge identities and current catalogue pins.
- Preserve project v1 Save/Open. UI docking state may remain session-only if persistence would require risky schema changes.
- **Never** replace nominal sizes with inferred cut/finished sizes. No nesting/cutting offsets, fitting holes, CNC exports, supplier claims or release approval.
- `manufacturingReady` remains false and unverified hardware stays excluded from purchasing.
- Prototype should be easy to turn off; don't remove the older working UI yet.

## Tests and browser acceptance
- TypeScript, lint, full existing test suite, Webpack production build; real Chrome tests at ~1440px desktop, 1280px smaller desktop, 390px/mobile and keyboard focus.
- Verify BOM row -> precisely corresponding 3D highlight without switching to Design; reverse model -> BOM selection; back/front/side/drawer-box roles; grouped rows; different drawer counts; physical ID stability.
- Verify opening an unresolved issue preserves drafts and Review/Apply consent logic; no changes applied until real Apply.
- Verify reference 29/87/26, BOM reconciliation, project file round trips, unchanged original 16 SVG/PDF streams and package counts.
- Capture before/after screenshots at identical viewport sizes, including BOM with D1 selected in visible 3D and right inspector, drawings, desktop/mobile.
- No console errors, no newly unsupported manufacturing readiness claims.

## Deliverables
- Feature-flagged functional prototype in actual repo, fully testable via browser without new engineering engine.
- `Docs/unified-workspace-architecture.md` — component tree, state ownership, selection flow, layout decision, responsive layout.
- `Docs/5ux7a-interactive-prototype.md` — user walkthrough, screenshots, verified before/after and known gaps.
- `Docs/5ux7a-verification.json` — test counts, build/check outcomes and screenshot paths.
- Exact changed-file list, UX7B/UX7C implementation recommendations with estimated risk.

**No commit or push automatically.** If repository has uncommitted prior phases, report them, do not overwrite or silently combine. Report source-evidence distinctions (observed in current repo, public competitor documentation, inference). The prototype should give the owner something directly usable to evaluate before broad migration.
