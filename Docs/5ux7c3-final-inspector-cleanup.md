# Phase 5UX.7C.3 — final inspector and manufacturing control cleanup

Status: complete and verified locally on 27 November 2026. All changes remain uncommitted; nothing was pushed.

## Actual starting state

The repository still contained the uncommitted Phase 7C.2 implementation, documentation and screenshots. Its recorded baseline was 1,084 tests and 99 Chrome groups. Inspected the actual forms, role membership, scope handlers, orientation resolver, reviewed Apply calls, save/recovery owner and viewer controls. A starting patch plus hashes/copies of the five files changed in this phase are retained at `/private/tmp/draftelm-7c3-baseline/`; inherited work was preserved.

Captured 20 baseline screenshots from the existing Phase 7C.2 production build before rebuilding. They show the original inactive Review action, duplicate back-panel scope choices, raw references inside the Basic disclosure, and no persistent explosion indicator after closing tools. [Before evidence](ux-5ux7c3/before/verification.json).

## Simplifications

When no proposal exists, the contextual action surface says **Applied specification** and gives a short instruction to choose a manufacturing property. There is no inactive Review button. Pending proposals retain the visible **Review changes** action and separate **Draft change — not applied** state. During Advanced review, the repeated Review action is replaced by short review instructions. Keyboard focus enters the labelled review region and returns to the visible Advanced action on Back to editing. Restoration is scoped to that action because the hidden Basic form is retained by the same owner. Applied project data and downloaded project files retain their separate status and commands.

Basic physical references start collapsed. Expanding the section presents the physical panel name, Face A/B, display rotation and **Left / Right / Top / Bottom** edge lengths. Exact encoded occurrence, face and edge references sit behind a second **Exact source IDs** disclosure with copy controls. Advanced retains optional exact occurrence/face references and a copyable selected edge reference; source IDs are no longer inserted as an ordinary edge-editor label. Advanced review and issue navigation label edges relative to the actual displayed face instead of showing local U/V keys as ordinary labels.

The display still reads `panelFaceView` from the existing topology and saved orientation. It does not remap physical keys, recalculate geometry, rename canonical IDs, change source serialization, or treat a rotation/flip as a change to the selected physical edge.

## Scope behaviour

The presentation helper `scopeChoices.ts` compares candidate scopes as exact sets of physical occurrence IDs, independent of order. Equal counts, similar names or nominal dimensions do not imply equivalence. Only duplicate buttons are removed; active scope, array order, recovered targets and review consent are not normalized or rewritten by this helper.

For the single reference back panel, **Selected panel only** and **All 1 back panels** resolve to the same occurrence. Only the first choice remains, beside **Apply scope · 1 panel**. Multi-panel front, carcass and drawer-box roles retain both selected-only and group choices, plus the existing occurrence chooser. An explicit click still uses the original scope handler and invalidates the current review.

Existing individually selected targets remain selected when adding a drawer. The available role choice updates to actual membership (for example, ten drawer-box sides for five drawers), while the active proposal does not silently expand. A recovered five-panel carcass scope on the back panel remains five targets until an explicit narrowing action. The contextual action surface explains the existing Basic role restriction immediately and disables Review; the domain command and its exception policy are unchanged. Advanced can still review an explicitly wider scope.

## Draft, review and Apply safeguards

No manufacturing state machine changed. Basic uses the original `assertGuidedRoleScope`, `reviewPanelFields` and `applyReviewedPanelFields`; Advanced retains `reviewPanelPropertyEdit` and `applyReviewedPanelPropertyEdit`. The additional blocking message reads the existing role guard without mutating state.

Review → confirm the exact fields/scope → **Apply to project** remains mandatory. Catalogue picks stay proposals; provisional records stay provisional. Existing source/revision checks, conflict confirmation for other dirty targets, per-occurrence exceptions, Undo/Restore, draft recovery and file Save/Open are retained. Save is still a separate file download and never performs Apply.

## Exploded assembly state

A small overlay beside the model toolbar says **Exploded view · N%** while the requested explosion is non-zero. **Reset assembly** calls the existing explosion reset only. It does not reset drawer targets, selected panels, camera, project data or file status. Reassembly has a brief visible progress state. The indicator is inside the existing retained model surface, so it follows the same model into drawing/full-inspection dialogs. In the narrow drawing-linked model it sits at the lower edge to avoid the tools header.

The overlay occupies no layout row and does not intentionally resize the canvas. After reset, keyboard focus returns to Model tools. Explosion and drawer travel remain viewer-only demonstrations, not verified assembly or hardware movement.

## Responsive and visual review

Checked production Chrome at 1590×990, 1440×900, 1024×768 and 390×844. The inspector retains independent scrolling and viewport containment. Readable edge names replace long encoded strings in ordinary reference content; exact strings can wrap within optional technical details. The single-back-panel scope avoids duplicated buttons. Mobile retains the compact dock and focused dialogs.

Inspected actual screenshots for readability at all four sizes, including the laptop inspector, expanded Basic reference summary, selected-only review, exploded indicator and mobile state. Advanced screenshots verify optional exact IDs and readable side names in before/after comparisons, with the duplicate Review action removed. The keyboard check caught and corrected restoration into a retained hidden Basic form; final checks assert focus on the Advanced review region and return to its visible Review action.

[Before/after gallery](ux-5ux7c3/index.html) · [final browser evidence](ux-5ux7c3/after/verification.json) · [machine verification](5ux7c3-verification.json).

| State | Laptop, 1440×900 | Mobile, 390×844 |
| --- | --- | --- |
| Applied, no proposal | [Explanation](ux-5ux7c3/after/1440-clean-inspector.png) | [Explanation](ux-5ux7c3/after/390-clean-inspector.png) |
| Single back-panel scope | [One choice](ux-5ux7c3/after/1440-back-scope.png) | [One choice](ux-5ux7c3/after/390-back-scope.png) |
| Readable references | [Face and edges](ux-5ux7c3/after/1440-readable-references.png) | [Face and edges](ux-5ux7c3/after/390-readable-references.png) |
| Pending proposal | [Review action](ux-5ux7c3/after/1440-draft-review-action.png) | [Review action](ux-5ux7c3/after/390-draft-review-action.png) |
| Explicit single-panel review | [Scope and consent](ux-5ux7c3/after/1440-single-panel-review.png) | [Scope and consent](ux-5ux7c3/after/390-single-panel-review.png) |
| Exploded view | [Indicator and Reset](ux-5ux7c3/after/1440-exploded-indicator.png) | [Indicator and Reset](ux-5ux7c3/after/390-exploded-indicator.png) |
| Reassembled | [Same camera/selection](ux-5ux7c3/after/1440-reset-assembly.png) | [Same camera/selection](ux-5ux7c3/after/390-reset-assembly.png) |

Additional captures: [dynamic role counts](ux-5ux7c3/after/1440-dynamic-role-scope.png), [blocked recovered scope](ux-5ux7c3/after/1440-blocked-recovered-scope.png), [exact Advanced references](ux-5ux7c3/after/1440-advanced-exact-reference.png), [readable Advanced review](ux-5ux7c3/after/1440-advanced-readable-review.png). Total: 20 baseline and 32 final screenshots.

## Validation

TypeScript, lint, 1,092 automated tests (1,084 existing plus eight new tests) and Webpack production build passed. New tests cover exact ID-set equivalence and non-equivalence, non-mutating choice deduplication, empty options, real role membership for 1/4/5 drawers, and guarded single-panel Apply with all other occurrences unchanged.

Production browser checks include Basic details hidden initially, readable references through both faces/all rotations, real exact-ID clipboard copying, back/front/carcass/drawer-box scopes, dynamic counts without implicit broadening, legacy recovery with a visible blocking reason, single-target review/Apply, file Save/Open, and visible explosion/reset with one active renderer. All 99 existing production Chrome check groups passed, plus 15 new inspector groups: **114 unique groups**. The final build i5cH669rVHv6aJge2-tAn was used for the final 15-group inspector run and an additional seven-group subset covering linked drawing/Advanced return, guarded consent, applied drawing/PDF consistency and one renderer. Those seven overlap existing coverage and are not added to the total. The earlier complete 99-group pass is retained with its available build identifiers.

| Production Chrome suite | Groups |
| --- | ---: |
| Guided manufacturing | 8 |
| All-group manufacturing | 6 |
| Compact manufacturing | 6 |
| Intelligent schedule | 6 |
| Drawing packages | 8 |
| Project recovery | 8 |
| Furniture workspaces | 14 |
| Modal workspace | 19 |
| Workspace refinement | 9 |
| Model/workflow corrections | 15 |
| Inspector cleanup | 15 |
| **Total unique groups** | **114** |

Final inspector checks report zero page, console and network errors, and one active WebGL context. All 16 reference SVG strings and the reference PDF's decoded vector/text content remain unchanged; PDF creation metadata is not asserted byte-identical. Reference packages remain 11 Workshop / 15 Detailed Engineering / 16 Custom sheets. No engineering snapshots were updated.

[Individual reports, logs and incremental patch](ux-5ux7c3/validation/) retain the actual evidence. Repeat TypeScript with npx tsc --noEmit --pretty false, lint with npm run lint, tests with npm test and production build with npm run build -- --webpack. Chrome scripts reuse the existing local Playwright installation through DRAFTELM_PLAYWRIGHT_MODULE; set DRAFTELM_UX_ARTIFACTS to a phase-specific output directory for older suites. Do not rebuild .next while production browser checks are reading it. The new suite is scripts/check-inspector-cleanup.mjs; its recovered-scope fixture is retained verbatim in validation/legacy-wide-scope.draftelm.json. Older suites still require their historical SVG/PDF comparison artifacts.

## Files changed in this phase

- `src/components/furniture/scopeChoices.ts` — exact target-set comparison and duplicate choice presentation.
- `GuidedPanelSetup.tsx` — scope buttons, readable references, human accessible occurrence names and existing role-guard explanation.
- `PanelPropertyForm.tsx` — optional copyable exact face/edge references and displayed edge names in navigation/review.
- `ManufacturingWorkflowBar.tsx` — explanation instead of a disabled Review action when no draft exists.
- `FurniturePreview.tsx`, `unified-workspace.css` — viewer-only explosion indicator, reset and compact styling.
- `tests/inspectorCleanup.test.ts`, `scripts/check-inspector-cleanup.mjs` — meaningful unit and production interaction coverage.

The Phase 7C.2 changes remain present; this list describes the incremental Phase 7C.3 work.

## Preserved invariants and limitations

No changes to the parametric, manufacturing, drawing/PDF or project engines. Preserve 29 reference physical panels, 87 nominal component measurements, 26 functional relationships, geometry/BOM/variant identity, physical edge/face and grain semantics, versioned catalogue pins, draft/reviewed Apply commands, schema v1 and revision safeguards. Manufacturing readiness remains false. Unverified hardware remains excluded from approved purchasing.

Labels are relative to the displayed face; they are not new world-space manufacturing directions. Scope deduplication is not evidence of part interchangeability. Grouped drawings remain nominal, and no new cutting, machining, hardware or manufacturing approval rules were added. Mobile/keyboard checks use Chrome viewport emulation; physical-device and assistive-technology workshop testing remain recommended. View layout and tool position remain session-only. Clean scope-only view choices also use their existing session lifetime; schema-v1 recovery continues to retain actual pending proposal scopes.
