# Phase 5UX.9A — Customer and Manufacturing drawing architecture

28 November 2026. Audience architecture and navigation implemented; Customer sheet generation remains Phase 5UX.9B. No commit or push.

[Visual evidence](ux-5ux9a/index.html) · [engine audit](ux-5ux9a/drawing-engine-audit.json) · [116-entry preservation ledger](ux-5ux9a/feature-coverage.json) · [validation receipts](ux-5ux9a/validation/README.md).

## Actual baseline and repository safety

The inherited working tree contains uncommitted 8B/C1/C2/C3 work on HEAD `0af93f1`. It was preserved. Initial Git status and file hashes were recorded before changes. The actual existing production build was `YGxEcRJEOe2_0JM7WUtMJ`; fresh baseline testing passed **1,099 tests**. Twenty-eight new before captures cover the existing Custom, Workshop, Detailed Engineering, selected-component and zoomed drawing states at 1590×990, 1440×900, 1024×768 and 390×844. Exact sixteen-sheet SVG/PDF and both named-package PDF references were captured before rebuilding.

Reviewed the requested architecture, standards register, feature matrix, C3 report, purpose packages, 7C/7C.2 corrections and roadmap, then inspected their actual source owners and regression fixtures. Earlier proposed audience wireframes are architecture references, not evidence of an existing Customer generator. No applicable project/ancestor AGENTS.md was found. No reset, checkout, fixture update, dependency change, commit or push was performed.

## Delivered audience separation

Drawing Review now has two primary, labelled keyboard-accessible tabs: **Customer Drawings** and **Manufacturing Drawings**. They reuse the existing `WorkspaceTabs` interaction, with per-item panel references so both tabs point to the actual retained panels. Manufacturing is the initial audience. This choice is separate from Workshop/Detailed Engineering/Custom, paper, profiles, sheet selection, drawing revision and release status.

The complete existing Manufacturing surface stays mounted. Switching audience neither calls Apply nor updates project drawing settings, generated document, selected sheet, catalogue, physical selection or viewer transform. Returning to Manufacturing retains the same vector viewport and package. New exact component requests select Manufacturing before presenting their existing individual/grouped destination or honest missing-sheet result. A request does not silently select General Assembly, expand package scope or manufacture an absent sheet.

Customer currently provides a real **availability and applied-source inspection** panel. It shows the actual project name separately from the existing drawing title, current/withheld applied-source status, physical occurrence count and exact pinned-definition count. Exact project/revision/applied/evidence references use existing labelled copyable technical records on request. It explicitly says that customer preview, PDF generation and review are not available. Planned views are explanatory text, not editable controls or synthetic thumbnails. There is no fake export button or approval selector.

Exact source records are rendered on explicit expansion. This also avoids exposing the existing session-generated project ID during server rendering, where a different initial ID would otherwise cause hydration mismatch. The browser's actual project ID is copied on request; the root identity owner and file format are unchanged. No hydration warning is suppressed.

Existing linked live-model inspection can be used from either audience. It remains a technical project viewer, not a generated Customer presentation or supplier-texture preview. There is one retained WebGL Canvas. The same audience navigation also operates in the original workspace's existing drawing area.

## Existing engine audit and reuse

| Concern | Actual owner / existing contract | 9A decision and 9B reuse boundary |
| --- | --- | --- |
| Drawing document and sheets | `drawings/types.ts`: DrawingDocument schema 1, DrawingProfile schema 3, explicit DrawingSheet/viewports, references and preliminary flags | Unchanged. Future Customer input/review types are separate; do not reinterpret a Manufacturing document as a Customer output |
| Generation and source validation | `generate.ts`, reconciliation, manufacturing resolver/binding and GA validation | Same authoritative FurnitureResult and applied PanelManufacturingDocument; no second geometry store |
| Geometry/projection | `projections.ts`, visibility, viewports, assembly/component/section/functional planners | Reuse source panels, projection primitives and semantic references. Customer interiors and perspective need an explicit new view plan |
| Sheet definitions/layout | `generate.ts`, layout/composition, manufacturing output, contextual sheets | Original GA/EA/DS/CS/CP/SC/FC/MP/MN/MS/CL/LC/HW families remain as configured; do not redesign technical layouts |
| Dimensions | GA, component and functional plans; linked nominal dimensions and coverage | Preserve 29/87/26 reference semantics. Future Customer overall dimensions must measure the closed physical envelope, not relabel carcass depth or assert finished/cutting sizes |
| Annotations | Semantic annotation/balloon, assembly parts lists, manufacturing face/edge/grain maps and catalogue legend | Existing annotations unchanged. Customer summaries need explicit selection and readable status, not production tables by default |
| Title blocks and numbering | Profile titleBlock/numbering, layout and `generate.ts` sheet metadata | Same project/company, extra fields, prefix/revision/scheme/start and sheet numbering; no automatic title synchronisation from project naming |
| Paper/scale | A4–A1 landscape; first-/third-angle; paper-mm fitted viewports and scale labels | Reuse units and fit maths. Screen zoom is separate from printed scale; new Customer layouts need their own deliberate fit policy |
| SVG | `plot.ts`, `SheetPreview.tsx`, common PlotEntity primitives | Manufacturing primitives and SVG strings unchanged. Future colour must be explicit and tested rather than recolouring technical output globally |
| PDF | Lazy `pdf.ts`, same `plotSheet`, vector/text export and existing unsupported-character refusal | Manufacturing export unchanged internally. Current PDF ink is monochrome; Customer colour/fonts require explicit implementation and SVG/PDF parity tests |
| Packages | `outputPackages.ts`, existing versioned recipe IDs and legacy literal semantics | Workshop 11 / Detailed Engineering 15 / reference Custom 16 preserved. Audience does not choose a recipe |
| Exact component mapping | `panelDrawingDestination.ts`; explicit manufacturing occurrence or nominal panel-face references | Same exact individual/grouped mapping; unavailable stays unavailable and disables the visible export action |
| Revision/export validity | Engineering revision, applied binding and existing latest-document guard | Original document guard retained. New audience-intent epoch also cancels exports after any audience change, including changing back before completion |
| Project/preferences | `projectFile.ts`, profiles/preferences; strict project v1 and drawing preference envelope 3 | No new JSON keys or migrations; audience is session-only |
| Viewer | `DrawingViewport`, `drawingView`, DrawingReviewWorkspace/RetainedSurface | Same 25–400% manual zoom, fit, pointer/keyboard pan, sheet navigation, live model and return context |

The [machine-readable audit](ux-5ux9a/drawing-engine-audit.json) records these boundaries and relevant files. Existing `purpose-drawing-packages-v1.json` and every original test/fixture remain unchanged. A named package's counts are reference cases, not a promise for every paper size, applied specification or supported drawer count.

## Shared authoritative source contract

`src/drawings/audiences.ts` introduces `DrawingAudience` and the original `DrawingSourceBindingV1`. The latter contains provenance only:

```ts
{
  schemaVersion: 1;
  engineeringRevision: string;
  appliedFingerprint: string;
  sourceEvidenceFingerprint: string;
  cataloguePinFingerprints: string[];
}
```

`drawingSourceBinding` calls the existing strict applied-document/source validator, then derives the existing schedule proof and exact applied pin fingerprints. It contains no geometry, independent editable specifications, pending drafts, camera, animation, selected package or approval flags. `drawingSourceIsCurrent` rechecks source and exact versioned provenance; stale geometry, altered applied values/pins, changed source evidence, unsupported binding versions and unexpected fields cannot compare as current.

Manufacturing continues through its original `generateDrawingDocument(result, profile, …, appliedInput)` path. The Customer source panel receives those same root result/applied owners. Tests verify that all three generated Manufacturing packages agree with this source binding. A future Customer generator must capture the same authoritative source and bind its own presentation recipe/settings/output separately. A source binding is not a complete output-validity token: recipe, paper, chosen sheets, notes, branding and appearance also affect an eventual Customer output.

The source binding is derived session data, not a new accepted on-disk document. Its helper is not a Customer JSON parser or authenticated approval service. Future external input needs bounded runtime validation and a separately authorised persistence contract.

## Versioned Customer contract design

The new module includes **future input/review TypeScript contracts**, with comments explicitly identifying their unimplemented generator/persistence boundary. No Customer configuration is currently created, ingested or saved by these types.

| Future field | Existing authoritative data | Work required in 9B or a later explicit phase |
| --- | --- | --- |
| Project/customer identity | Real ProjectContent identity now passed read only; drawing title is separately retained | Customer name/reference does not yet exist. Define bounded optional customer metadata and persistence before authoring it |
| Company branding | Existing company text and inert branding asset references in profiles | Resolve authorised asset IDs/content hashes; validate rights/size/format. No external URL or copied competitor logo/template |
| Overall dimensions | Existing physical source geometry and nominal GA envelope plan | Deliberate closed physical-panel envelope, projecting fronts included. Reference carcass depth is 500 mm; existing GA overall depth is 518 mm. Label nominal meaning; no finished-size or cutting claim |
| Colour appearance | Applied descriptions, finish requirements and catalogue evidence; viewer role colours are display aids | Versioned indicative solid colours with provisional/user-indicative status. Do not reinterpret viewer role colours or unsupported supplier textures as real decor |
| Isometric/perspective | Existing parallel isometric projection and live 3D inspection | Deterministic source-bound Customer view plan; perspective is not an existing paper drawing projection and needs its own camera/projection contract |
| Front/side/plan | Existing source projections and view fitting | Original Customer page composition and clear overall dimensions, independent of Manufacturing package settings |
| Interior views | Existing physical IDs/section geometry, no Customer interior recipe | Explicit supported visibility policy and exact panel IDs; no silent derivation from live layer hiding, drawer motion or explosion |
| Material/finish summaries | Applied records, exact pins, provisional/unassigned states | Explicit selected occurrence scope and status-preserving summaries; no draft text or automatic approval |
| Customer notes | No Customer note store | Bounded original text and font/export policy, separate from applied engineering requirements |
| Selected presentation sheets | Future audience-specific recipe/version and sheet IDs | Explicit Customer namespace, unique IDs, valid content/scope; no remapping of existing technical sheets |
| Review metadata | No authenticated Customer review record | Future source/recipe/output hash/sheet scope, comments, actor and timestamp. Design-reviewed is not manufacturing release; source/output changes make review historic |

`CustomerDrawingConfigurationV1` separates source, project/customer identity, branding, nominal-envelope policy, indicative appearance, applied summaries, selected sheet/view requests and notes. `CustomerDesignReviewV1` separately describes future not-submitted/sent/changes-requested/design-reviewed records. Noninitial review states require actor/time in the type. No such record is fabricated in this phase, and types alone do not establish authentication or runtime validation.

## Persistence, revisions and exports

Audience is local `DrawingPanel` presentation state. A new project/Open creates a new session starting on Manufacturing. Closing/reopening Drawing Review within the same session retains the chosen audience, unless an explicit component-drawing request selects Manufacturing. No local preference or project-file key was added. Existing drawing profile, literal/recipe scope, applied data, pins and optional pending recovery continue through strict schema v1.

Project file identity/name, drawing title/company fields, engineering revision, human drawing revision and downloaded-project savedRevision remain distinct. Passing the real project identity read only does not overwrite title-block metadata or regenerate Manufacturing output merely because an audience changes.

The existing latest-document/unmount check still prevents obsolete PDF output. The additional audience-intent version cancels an in-flight Manufacturing export on a change to Customer, including a round trip back to Manufacturing before the promise resolves. It does not alter the generated document or silently approve/apply anything. Customer exposes no export action. A current Manufacturing PDF remains preliminary and does not save the project.

All drafts, scopes, exceptions, reviewed consent, unfinished product forms, Undo/Restore, inspector categories and technical dialogs remain owned by the existing editor. Audience/source inspection does not consume those pending values. Exact drawing/editor and inspection return routes remain intact.

## Visual and interaction acceptance

The original light workspace styling is retained. Audience labels are primary visible choices, outside the Manufacturing package navigation. Manufacturing keeps its large vector canvas, collapsible/resizable sheet navigation, independent settings scroll and existing footer actions. Customer is a separately scrolling availability/source panel; it contains no drawing-looking placeholder.

Actual screenshots were viewed for hierarchy, contrast, wrapping, paper area and status clarity at the four requested sizes. Customer cards stack on smaller widths; mobile audience labels fit, and Close/Done remain accessible. There are no new nested dialogs. Viewer-only operations leave sheet SVG and printed scale unchanged. The [gallery](ux-5ux9a/index.html) pairs actual before/after states and separately labels Customer/source/compatibility evidence.

The existing 200 px compact linked model is an inspection thumbnail. Opening tools there can horizontally scroll/clamp content; use **Expand linked model** for readable comprehensive tools. This phase preserves that existing layout rather than altering model/workspace algorithms. Acceptance checks camera, Canvas dimensions and non-modal tools in the expanded linked pane. Main workspace tool behaviour also remains covered by the preserved inspector regression. Physical touch/assistive-technology review remains outside emulated Chrome evidence.

## Verification

- Fresh baseline: **1,099 automated tests passed**. Final source: **1,109 passed, zero failures** (ten new source/version/pin/package/v1 cases).
- TypeScript, lint and Webpack production build passed; build `jhEYk3WmGDZJVa7lD22Mf`.
- Production Chrome 158.0.8127.37: **27 check groups passed**, 28 before / 98 after captures, zero page/hydration/console/network errors. Four target sizes and Original workspace verified.
- All **16 Custom SVG strings and decoded PDF vector/text outputs unchanged**, plus Workshop 11 and Detailed Engineering 15 PDF streams. Also match the retained C3 originals; no snapshots updated.
- Reference **29 physical panels / 87 nominal measurements / 26 functional relationships**, exact BOM/variants, face/edge/grain mapping, pins, reviewed Apply, schema v1, `manufacturingReady=false`, zero approved unverified-hardware purchasing and one active WebGL context retained.
- All **116 features accounted for**; 27 audience-context access paths recorded. **32 existing command/state definitions** and the original document export guard are unchanged.
- Integrity: 1448 initial files, 1441 unchanged, seven intentional existing-file edits, no missing files. All 81 existing domain/drawing/project files, 37 existing test files and 14 model/drawing viewer files unchanged. No final build-input drift.


Production Chrome uses actual completed Webpack HTML/JS/CSS routed locally, rather than a development server. It verifies client interactions and exports, not hosting/deployment. Source audits account for all 116 inventory entries and the existing C3 control contract; optional advanced metadata is not individually reauthored in this phase. Original snapshots were not updated to pass comparisons.

## Actual code changes

| File | Change |
| --- | --- |
| `components/drawings/DrawingPanel.tsx` | Local audience navigation, retained panels, read-only source binding, exact-request audience selection, separate export-intent guard |
| `components/drawings/CustomerDrawingFoundation.tsx` — new | Honest availability and applied-source inspection; no generator, settings authoring, export or approval |
| `components/drawings/drawing-audiences.css` — new | Light audience navigation, retained grid sizing, independent Customer scrolling and responsive source cards |
| `drawings/audiences.ts` — new | Audience/provenance helpers and explicitly future Customer input/review contract types |
| `components/furniture/FurniturePreview.tsx` | Pass actual project identity read only; existing capture/geometry/selection handlers unchanged |
| `components/furniture/PanelManufacturingEditor.tsx` | Forward that identity to both existing drawing surfaces; snapshot, Apply, navigation and return owners unchanged |
| `components/furniture/WorkspaceTabs.tsx` | Optional per-item panel reference; old callers retain exactly their existing default behaviour |
| `tests/drawingAudiences.test.ts` — new | Ten meaningful provenance, source-invalidity, pin/version, package and strict-v1 compatibility cases |
| `scripts/check-drawing-audiences.mjs`, `verify-drawing-audiences.mjs` — new | Before/after captures, audience/export/viewer/source/save scenarios and reused preserved-inspector coverage |

Paths above are under `src/` except tests/scripts. Requested documentation updates are this report, drawing product architecture, preservation matrix and roadmap, with audit/visual/validation receipts under `Docs/ux-5ux9a/`. No Manufacturing engine, original output fixture, PDF renderer, construction calculation or project parser changed.

## Detailed 5UX.9B requirements

1. Agree a bounded Customer recipe and runtime-validated configuration before presenting authoring controls. Define project/customer/company/notes fields and a persistence decision; do not silently extend strict project v1. Initially session-only configuration must say so.
2. Capture one valid source/applied/pin bundle. Generate original Customer documents from that source with independent versioned presentation settings, no alternate furniture store, unapplied edits, live camera/layers, explosion or drawer displacement. Revalidate the complete source plus configuration/output token before export and after asynchronous work.
3. Implement deterministic front/side/plan and original colour page composition first. Derive nominal overall extents from closed physical panels including front projection; distinguish carcass, nominal model envelope and unavailable finished/cutting sizes. Keep exact references internally.
4. Explicitly design interior visibility and optional isometric/perspective views. Do not imply perspective or customer colour is already supported by the current monochrome paper renderer. Reuse projection, fit, clipping and source-reference helpers where valid; keep Manufacturing defaults/primitives untouched.
5. Implement indicative appearance using authorised/user-supplied evidence and retained provisional/unknown status. No inferred supplier textures or colour fidelity claim. Validate asset identity, rights, format, resource limits and unsupported text before export.
6. Reuse the accessible vector viewport, paper units and guarded export lifecycle. Deliberately add Customer colour/font primitives/serializers and SVG/PDF parity fixtures. Preserve all original Manufacturing reference outputs; review any intentional technical engine change separately.
7. Keep customer notes and design review separate from engineering requirements and manufacturing release. Authenticated durable review is a further identity/storage/schema decision. A changed source, appearance, note, branding, recipe or selected sheet invalidates the current output/review binding.
8. Add asymmetric/envelope, interior-scope, provisional colour, invalid/unavailable asset, overflow/font, stale export, pending-draft isolation and old-file compatibility tests. Perform real drawing/print/manufacturer/customer review in addition to browser checks.

Standards verification against appropriately licensed BS 8888:2025 and applicable referenced documents remains pending in the [standards register](standards/drawing-standard-register.md). Its eleven original verification topics remain applicable. BS 8888:2020 is the owner's earlier reference edition; no protected PDF/text/tables/illustrations were added, no tolerance/datum policy was invented, and no conformity is claimed. Existing technical templates remain unchanged until a deliberate later standards/layout phase. Phase 5D.5 remains required for verified cutting dimensions and production nesting; machining, manual XYZ, nesting and CNC/DWG/DXF remain out of scope.
