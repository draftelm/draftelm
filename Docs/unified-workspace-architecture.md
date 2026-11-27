# Unified live workspace architecture — Phase 5UX.7A

**5UX.7C update:** [Workspace and vector viewer refinement](5ux7c-complete-workspace-refinement.md) adds a spacious drawing viewer, viewer-only vector zoom/pan and resizable navigation/model panes. Model Tools now dock non-modally inside the retained live model; the earlier blocking Model Tools dialog is superseded. Engineering owners and project schema remain unchanged.

**5UX.7B.2 update:** [Modal workspace](5ux7b2-modal-workspace.md) moves detailed inspection, drawings and technical tools into accessible retained dialogs, reusing the same live Canvas and owners. The CSS-only docking/inline drawing descriptions below describe the earlier prototype.

**5UX.7B.1 update:** [Layout, readable forms and engineering references](5ux7b1-layout-readability.md) adds container-aware form primitives, focused editor expansion and explicit technical disclosures. Source/applied/draft ownership and project format remain as described here.

This is an opt-in, original light workspace prototype around the existing furniture application. It fixes simultaneous model/BOM inspection using the same live source, applied specification, occurrence selection and canvas. It adds no geometry, BOM, manufacturing calculation, catalogue authority or drawing engine.

## Actual repository audit

The starting branch was `main`, commit `8730edd` (`Complete DRAFTELM UX improvements through Phase 5UX.5D.2`). Tracked files were clean. The two user-supplied research/brief Markdown files were untracked; they remain intact and are not changes authored by this implementation. The untouched suite actually passed **1,053 tests**, and a baseline Webpack production build was captured before source changes. No applicable repository AGENTS.md was found.

The working furniture route is `/furniture`, separate from the older mechanical prototype's state/context/session modules. The real issue was a presentation boundary, plus a deliberate legacy drawer highlight policy:

1. `FurnitureProjectSession` in `FurniturePreview.tsx` owns source inputs, generated furniture result, viewer UI and `requestedSelection`. `selectPanels` reconciles actual physical IDs.
2. The legacy Design tab contains the only live Canvas and `ComponentInspector`. Manufacturing hides that whole tab. Manufacturing's BOM and Schedule can update selection correctly while the canvas remains hidden.
3. The legacy nominal BOM's aggregate actions select all component IDs on that BOM line. They do not choose a single physical occurrence.
4. `drawerSelection` deliberately expands a selected drawer panel's **visual highlight** to its parent drawer. The original inspected ID stays precise, but the model shows more than that one part.
5. `PanelManufacturingEditor` owns applied properties, versioned catalogues/pins, physical A/B/rotation views, current drawing settings and retained forms. Forms own pending Basic/Advanced values, scope, undo and reviewed consent.
6. Schedule and drawing issues use `createManufacturingReview` and the same revision/fingerprint-checked `navigate` function. PDF uses a captured current `DrawingDocument` and cancels after stale input or session replacement.
7. Full-project schema v1 already saves source configuration, applied occurrence data, pins, profile/settings, selection and optional bound drafts. Generated meshes/BOM/PDF and UI docking are not project authority.

## Component tree and ownership

```mermaid
flowchart TD
  A[FurniturePreview: feature flag and project replacement epoch]
  A --> B[FurnitureProjectSession: specification, exact selection, viewer controls]
  B --> C[Existing FurnitureCanvas and SceneTransforms]
  B --> D[UnifiedPartsTree: derived roles and exact occurrences]
  B --> E[PanelManufacturingEditor: existing applied state owner]
  E --> F[Retained PanelPropertyForm and GuidedPanelSetup]
  E --> G[UnifiedInspector: read-only applied summaries]
  E --> H[UnifiedInspectionDock: BOM / Schedule / Issues]
  E --> I[Existing DrawingPanel: packages, exact sheets and PDF]
  B --> J[Existing ProjectFileControls and schema-v1 snapshot handle]
```

The prototype uses CSS grid areas and `display: contents` to change the layout of these **same DOM subtrees**. It does not conditionally replace the Canvas or reparent/remount the existing editor forms when a task or feature flag changes. Canvas still remounts when the engineering source revision changes, as before. Open/New deliberately replace the full project session, as before.

The new inspector and dock render inside the applied-state owner's React tree. They receive that owner's current properties directly. No copied applied snapshot, second configuration store or polling store is introduced. `unifiedInspection` is a pure projection over existing `manufacturingNavigationGroups`, `createWorkshopSchedule` and `createManufacturingReview`.

## Feature flag and navigation

- Default remains the original interface. Click **Try light workspace**, or open `/furniture?workspace=unified`.
- Optional build-time `NEXT_PUBLIC_DRAFTELM_UNIFIED_WORKSPACE=1` enables the prototype by default. The visible **Use original workspace** action overrides it for the current session.
- URL subscription uses `useSyncExternalStore`, with a stable server fallback. The flag does not enter the project file or masquerade as an engineering preference.
- New Design / Manufacturing / Inspect / Drawings review tabs drive the existing Design/Manufacturing state and manufacturing `panels` / `schedule` / `drawings` areas through a small `openArea` handle. The handle only selects a UI area; it never invokes Apply.
- There are no invented Quote, CNC, account or supplier actions. The older marketing navbar is hidden only while the prototype is active.
- The exact current file name, downloaded-file revision, unsaved status, New/Open/Save and optional draft recovery are still the actual `ProjectFileControls`.

The task selection, dock tab/height/collapse/maximise state, tree disclosures and drawing mini-model toggle are session presentation. Turning the prototype off/on recreates its dock/tree UI defaults, while the existing forms and Canvas remain mounted. Open/New reset these session controls. This phase adds no new saved UI-layout contract.

## Exact selection flow

```mermaid
flowchart LR
  A[Exact BOM occurrence / tree button / model pick] --> B[Existing onSelect]
  B --> C[selectPanels: existing physical-ID reconciliation]
  C --> D[Same Canvas: exact selected IDs]
  C --> E[Dock: exact row, aria-pressed, local scroll]
  C --> F[Inspector: active physical occurrence]
```

The unified Canvas receives `selection.ids`. The legacy Canvas continues receiving the original `motionSelection.highlightedIds`, including its parent-drawer behavior. No drawer movement rules or legacy selection contracts are rewritten.

Every new BOM action chooses an explicit physical occurrence. Groups and roles are disclosure summaries, not selectable representative parts. Nominal BOM membership, original quantities and manufacturing variant references remain inspectable per occurrence. A role or equal-looking nominal blank is never presented as verified manufacturing interchangeability.

The existing requested-selection object is also a UI event token, so reselecting the same active part can reopen a manually collapsed group without adding a second selection store. On model/tree selection, the dock opens the selected row's disclosure ancestors and scrolls **its own body**, not the whole page. The selected inspector uses the same active ID. `onSelect` continues revealing the actual selected layer without moving any furniture geometry or camera.

The Canvas has a read-only DOM observation of highlighted occurrence IDs, taken from actual rendered `MeshStandardMaterial` selection colours after React commits. Chrome assertions use that actual scene readback, in addition to screenshots and real pointer picks. It is never read to decide engineering state or selection.

## Issues, editing and source protection

The inspector exposes current applied material/pinned references, nominal sizes, physical grain/edge/finish summaries, affected review-item counts and exact occurrence/BOM/variant/source identities. It says when applied information is stale rather than mixing earlier specifications with new geometry.

Inspector edit actions name their destination: material, grain, physical E1, or physical face A/finish A. These are explicit choices, not an inferred good face or exposed edge. Actual issue actions reuse their existing physical paths and categories. Both use the existing three-part proof (engineering revision, applied fingerprint and source-evidence fingerprint) and existing owner `navigate` guard. Unknown paths use safe generic source/panel review.

Opening an issue reveals the same right-hand editor and focuses its existing controls. It does not stage a value, alter Apply scope, flip a face automatically, clear a draft or recover a previous approval. The existing opposite-face explicit choice and consent invalidation semantics remain unchanged. Stale bindings still withhold exact field actions and drawing export. Returning to the original source retains the original bound drafts.

The resizable dock includes the original ten-field Schedule presentation. Its Issues tab renders the same evidence adapter and full diagnostics with the row section hidden. These are read-only views of the same applied data; there is no duplicate editor or competing issue-resolution implementation.

## Layout and accessibility decisions

At 1440px and 1280px desktop widths:

- A compact real project bar and task strip sit above a warm-neutral workspace.
- The left area has optional source dimensions/visibility and four actual role groups with exact physical parts.
- The centre keeps the existing model above the open BOM dock; the right area shows selected applied properties or the retained manufacturing editor.
- The model, dock and selected inspector fit together in the viewport in the default inspection layout. Manufacturing uses a wider, internally scrolling right editor, rather than shrinking the model into a thumbnail.
- Dock separator supports pointer capture, Up/Down (20px), Home (160px), End (520px); Collapse and Maximise/Restore are real controls. Maximise is bounded so it does not intentionally erase the model.
- Native disclosures, labelled exact buttons, visible focus rings and the existing tab-keyboard model remain available. Unified task tabs reference the actual common active tabpanel.

At 390px the layout deliberately stacks model → dock → selected inspector/editor → assembly controls. It does not claim simultaneous three-column visibility on a phone. Paper preview scrolls inside its own container. Long occurrence/variant references break or remain in expandable details.

The light stylesheet is scoped to `.unified-workspace`. It uses original neutral/teal styling with existing application terminology and no competitor images, source, icons or copied assets. Legacy controls are not globally recoloured. Existing native replacement dialogs retain their original styling through their portal; full modal/theme migration is deferred.

## Drawing review

The existing drawing DOM is reflowed on desktop into a narrow purpose/contents column beside the actual large page preview. Existing Customise/settings, issue evidence, traceability, sheet selection and Generate draft PDF remain available. New presentation classes add no renderer calculations.

**Inspect in 3D** optionally reveals the same Canvas beside the drawing. There is only one Canvas and one shared selection, not a second preview scene. On mobile it stacks below the drawing. Current original selected-panel output may legitimately regenerate if inspection changes; named package scope keeps the earlier inspection-independent all-edited behavior.

The original configuration remains 16 reference sheets, Workshop 11 and Detailed Engineering 15 for the unchanged unapplied reference. Counts always come from actual generation and can grow with applied records, legends, notes and pagination. All documents stay preliminary, `manufacturingReady=false`, compliance unverified, with unverified hardware excluded from approved purchasing.

## Compatibility and boundaries

Project-file schema remains **v1**, drawing-profile schema **3**. Source fields, pins, applied data, per-occurrence identities, drawing preferences and optional drafts use existing snapshots/parsers. No new migration or unsupported legacy recovery is invented. Old projects open normally; new project files also remain usable through the original UI.

Geometry, hardware/clearance/construction rules, BOM derivation, variant resolver, physical face/edge mapping, drawing generation and PDF plotting/export engines were not modified. Nominal values are never relabelled as verified cutting or finished sizes. There is no nesting, process allowance, supplier integration, CNC/DWG/DXF/STEP exporter or release approval.

See [prototype walkthrough and evidence](5ux7a-interactive-prototype.md) and [final verification manifest](5ux7a-verification.json).
