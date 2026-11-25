# Compact manufacturing across all component groups — Phase 5UX.5C

**Phase 5UX.5D.1 update:** [Workshop Schedule and issue navigation](intelligent-manufacturing-schedule.md) adds concise role summaries, exact occurrence detail/actions and evidence-backed review links. The original ten-field dataset, manufacturing variants, drawing/PDF engines and project schema v1 remain unchanged. Earlier descriptions of the dense screen table are historical.

The same compact Basic editor now covers Drawer fronts, Carcass panels, Back panel and Drawer boxes. It retains the material, edge banding and good face/grain/finish tasks, exact product picker, physical face/edge diagram, expandable details and reviewed field-specific Apply. There is no second engineering store or editor per group.

## Navigation and actual membership

| User group | Reference count | Role views / initial Basic scope |
| --- | --- | --- |
| Drawer fronts | 4 | Drawer fronts: 4 |
| Carcass panels | 4 | Sides: 2; Top & base: 2 |
| Back panel | 1 | Back: 1 |
| Drawer boxes | 20 | Sides: 8; Fronts & rears: 8; Bottoms: 4 |

Counts derive from registered existing assembly ownership and semantic IDs, not display names, dimensions, stock similarity or array positions. The carcass assembly still owns five panels. The back is only separated in navigation; geometry, assemblies, BOM membership and manufacturing variants are unchanged. For N drawers, fronts count N and boxes count 5N; box roles count 2N/2N/N. Unclassified panels remain individually scoped under Other panels.

`manufacturingNavigationGroups` refines the existing identity adapter in `src/manufacturing/groups.ts`. Each navigation group has derived roles. `manufacturingPanelRole` resolves one physical occurrence to that role. Neither function establishes manufacturing equivalence, good faces, edge exposure, stock compatibility or grain continuity.

Selecting a group or role inspects a physical occurrence; it never applies properties. The occurrence dropdown contains the active role's members in Basic and all physical panels in Advanced. In-session navigation remembers the last inspected member of each group/role. Mode and workspace switching retain the same active physical occurrence and form. Remembered inactive navigation choices are session-only; opening a file reconstructs the active group and role from its saved selection.

## What changed visibly

- Four explicit group counts replace the former fronts/carcass-including-back/boxes choices.
- Role buttons separate vertical sides, horizontal top/base, box ends and box bottoms. The selected panel's actual name, role size and proposal target count sit beside the controls.
- The physical diagram precedes scope controls, so larger horizontal and back panels remain visible beside decisions at normal and smaller desktop sizes. The visual column stays alongside long decisions while scrolling.
- New Basic proposals start with the selected role. All-role, selected-only and exact occurrence choices remain explicit; a bottom proposal never silently includes walls or box ends.
- Existing board, edging and finish product summaries stay visible. Search uses supplied product/manufacturer/range/type/decor/thickness/code facts. Material choices still enforce only existing engineering stock/thickness checks; tape compatibility and approval remain unresolved.
- An empty catalogue can create a provisional local version in Basic. Unknown attributes stay absent; names or provisional records do not confer approval.

The physical edge mapper is unchanged. Top/Bottom/Left/Right are presentation labels returned by `panelFaceView`, including signed frames, horizontal panels, side panels and back panels. Flipping or quarter-turn rotation changes the view basis, never the occurrence's A/B face or `u-min/u-max/v-min/v-max` edge identity. List selection remains available alongside keyboard-operable diagram edges. Grain arrows appear only for an explicit directional requirement. Unknown and explicit no treatment remain distinct.

## Reviewed Apply and exceptions

Basic calls `assertGuidedRoleScope` before preparing a review and again inside the Apply callback. This is a Basic selection policy; the existing generic domain command and Advanced editor retain their exact-scope behaviour.

Within a role, the existing review still compares every target's material, orientation and selected fields. A role is not a promise that all signed frames or supplied specifications are compatible. Mirrored orientations still block copying physical grain/edge/face decisions atomically. Material selection still checks each actual target stock/thickness. There is no automatic orientation mapping or partial success.

The existing compact review shows equal comparisons once, separates different before-values, reports preserved individual exceptions and expands every physical occurrence, pin and full before/after row. Exact targets/fields, missing/provisional information and source diagnostics remain available. Confirmation is required; changing source, catalogue, draft, scope, frame or view invalidates the old review. Other panels' pending drafts still require explicit replacement consent. Schedules and PDF consume only applied occurrence data.

## Version-1 project recovery remains compatible

The `.draftelm.json` schema stays **1**. Group and role membership are derived from source IDs, so no new navigation metadata or duplicated engineering values are serialized. Applied properties, immutable pins, full source specification, drawing profile/panel views and optional drafts use the existing owners and format.

The original `manufacturingComponentGroups` adapter is intentionally retained as the schema-v1 import scope boundary: fronts / five-panel carcass / boxes. Older files may contain a legitimate pending five-panel carcass scope or twenty-panel box scope. Tightening that parser boundary would reject existing files; silently replacing their saved scopes would lose customer decisions.

Instead, Open retains the exact old fields and targets. Basic displays **Recovered scope crosses the selected role**, lists all retained targets under Choose occurrences, and refuses review/Apply until the customer explicitly chooses this role or an individual panel. The broader pending data can be saved again intact. Advanced remains available for explicit wider editing. Recovery never promotes drafts into the applied document, restores checked consent or invents a migration.

The existing file validator still rejects genuinely unknown/cross-legacy-group IDs, stale source/applied bindings, missing/conflicting pins, unsupported fields/versions and malformed input before replacing live state. New/Open/Save, unsaved indications, native leave warnings and PDF cancellation on replacement are unchanged. The separate applied-only save warning remains in force.

## Files and verification

Implementation: `src/manufacturing/groups.ts`, `PanelManufacturingEditor.tsx`, `PanelPropertyForm.tsx`, `GuidedPanelSetup.tsx`. The domain geometry, BOM, property/variant engines, catalogue schema, face/edge mapper, drawing generator and project schema are unchanged.

New tests: `tests/allGroupManufacturing.test.ts` and `scripts/check-all-group-manufacturing.mjs`. Existing compact/guided browser scripts now assert the four groups and role scopes. Their former broad-carcass navigation checks are replaced by role-boundary checks; the new suite separately exercises an actual mirrored-frame conflict and explicit individual fallback.

The new automated cases cover 4+4+1+20, dynamic widths/counts, role partitions, renamed/reordered sources, all A/B × four rotations for six orientation/role examples, role-specific changes and exclusions, Basic cross-role refusal, old broad draft preservation, exact products/pins in multiple roles and deterministic BOM/drawing regeneration. Full-suite results and browser evidence are recorded after final verification.

Browser command (local Playwright tooling may be reused):

```sh
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test \
DRAFTELM_UX_BASELINE_PDF=/path/to/prior/reference-package.pdf \
DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5ux5c \
node scripts/check-all-group-manufacturing.mjs
```

Before editing source, the same script ran with `DRAFTELM_CAPTURE_BEFORE=1` against the prior Phase 5UX.4 production build. Before/after carcass, back and drawer-box captures use the same 1500 × 1100 viewport, selected occurrence and top scroll position. Samples use synthetic, provisional test records in isolated browser contexts; they are not supplier catalogues or approvals.

## Deferred improvements

- Fronts/rears and left/right sides remain combined role views. Customers can narrow to exact occurrences; no inside/outside good-face policy is inferred.
- Mixed signed frames require individual proposals. Automatic physical mappings across them need a separately reviewed contract.
- Mobile intentionally stacks diagram and decisions, so long custom-product/review disclosures still require scrolling. There is no workshop-user timing or accessibility-certification claim.
- Multi-edge gestures, an assembly locator beside the panel, purpose-based output selection, schedule simplification and catalogue administration remain separate milestones.
- Existing recovery limits remain: no automatic crash journal, portable undo history, unfinished catalogue forms, viewer-motion recovery or future engine migration.

A suitable next milestone is a concise manufacturing review/schedule with issue-to-occurrence navigation, keeping output scope explicit and retaining every existing diagnostic and purchasing exclusion. No CNC, finished-size allowances, supplier integrations or new engineering calculations are included here.

## Screenshot comparison

| Configuration and physical occurrence | Prior 5UX.4 build | 5UX.5C build |
| --- | --- | --- |
| Carcass base — `chest/carcass/base` | [Before](ux-5ux5c/before-carcass.png) | [After](ux-5ux5c/after-carcass.png) |
| Back — `chest/carcass/back` | [Before](ux-5ux5c/before-back.png) | [After](ux-5ux5c/after-back.png) |
| Box bottom — `chest/drawer-1/bottom` | [Before](ux-5ux5c/before-drawer-boxes.png) | [After](ux-5ux5c/after-drawer-boxes.png) |

The main comparisons use 1500 × 1100, the same reference dimensions, the same selected occurrences and the top of the page. The after capture includes the truthful revision status from a real reference-file download. The new scope defaults are 2 top/base panels, 1 back and 4 bottoms rather than the former broader carcass/box scopes. Desktop inspection also ran at 1280 × 900. At 390 × 844, [carcass](ux-5ux5c/mobile-carcass-panels.png), [back](ux-5ux5c/mobile-back-panel.png) and [box-bottom](ux-5ux5c/mobile-drawer-boxes.png) captures show a five-drawer source after explicit source review. Mobile stacks the same editor; it does not use a separate data model.

## Final verification report

- **986 automated tests passed** (908 baseline + 78 new cases); TypeScript, ESLint and Webpack production build passed.
- **42 Chrome check groups passed** on the completed build: 6 all-group, 6 compact, 8 guided, 14 workspace and 8 project-recovery groups. Desktop 1500 × 1100, smaller desktop 1280 × 900, mobile 390 × 844 and keyboard paths were exercised.
- A real multi-role `.draftelm.json` download reopened with exact applied occurrence specifications, 5 pinned records (including retained v1 and pending v2 products), drawing settings, panel views and **3 pending drafts**. Saving the restored state reproduced the manufacturing and recovery payloads exactly. Review confirmation did not recover. Applied multi-role PDF streams matched before and after Open.
- Existing broad schema-v1 carcass scopes saved/reopened without losing targets or values; Basic refused review until explicit narrowing. Mirrored same-role frames still blocked the whole group and allowed an explicit individual proposal. Changing a loaded reference to five drawers correctly required the existing source-binding review before editing resumed; no automatic rebase was introduced.
- All 16 reference SVG sheets and decoded 16-page A3 PDF vector/text streams matched the prior phase. The reference retains 29 panel IDs, 87 measurements, 26 core relationships, reconciled BOM, preliminary status, `manufacturingReady=false` and zero approved purchasing for unverified hardware.
- The workspace camera screenshot check exceeded its existing pixel threshold during one concurrent graphics-heavy run. The isolated rerun passed without changing camera code or weakening the threshold. This is headless Chrome verification, not a physical workshop usability study or printer trial.

The complete [verification manifest](ux-5ux5c/verification.json) records build ID, check groups, recovery examples and regression reports. Generated project/PDF demonstrations remain in `/private/tmp/draftelm-5ux5c/`; screenshots and the report are retained in the repository. No commits or pushes were performed.
