# Phase 5UX.8A — physical references presentation cleanup

Status: complete and verified locally on 27 November 2026. Changes remain uncommitted; nothing was pushed.

## Starting state and cause

Inspected the clean repository at `28c1372` and the actual unified Manufacturing inspector. Phase 7C.3 was committed; its recorded verification was 1,092 automated tests and 114 Chrome groups. The existing production build was `i5cH669rVHv6aJge2-tAn`.

The Basic section's nested **Exact source IDs** disclosure rendered six long reference values and full-width Copy buttons directly in the inspector. Advanced exposed another occurrence/face disclosure, all face/edge normals alongside encoded IDs, and a separate selected-edge copy disclosure. Basic face details also inserted an encoded face ID. These were presentation paths reading the existing topology, not engineering identity defects.

Captured 12 before screenshots at 1590×990, 1440×900, 1024×768 and 390×844 before replacing the production build. [Baseline evidence](ux-5ux8a/before/verification.json).

## Everyday inspector

The existing **Physical references and local orientation** disclosure remains collapsed initially. Its content now contains a compact, read-only orientation diagram, the displayed Face A/B and rotation, the proposed good-face requirement, and readable Left/Right/Top/Bottom edge dimensions. The diagram follows the actual displayed face aspect ratio. Editing still uses the original interactive diagram; the compact summary adds no second set of edge-selection controls.

One small **Technical references** action opens exact references. There are no encoded physical IDs or inline Copy buttons in the Basic summary. The encoded ID in Basic face details was replaced with a readable face label. Advanced uses the same action; its old duplicate inline physical-reference disclosures were removed. The separate duplicate physical-panel-ID disclosure was also removed because the dialog provides the exact occurrence reference.

## Technical Traceability dialog

Reuses `WorkspaceDialog` and native dialog behaviour with a focused width and independent body scrolling. On narrow screens it uses the existing full-screen dialog layout.

Seven labelled rows contain the exact physical occurrence, both face IDs, and all four edges named relative to the displayed orientation. The current face is marked Displayed face; its opposite is identified separately. Each edge shows its actual length and stable physical key. Small accessible copy icons replace repeated full-width Copy buttons. **Copy all technical references** writes labelled plain-text rows. A single status area reports successful copying or accurate clipboard failure/retry guidance.

Full exact values are visible inside this optional dialog and wrap within their own rows. Copying does not decode, shorten, normalize or regenerate an ID: individual controls write the original exact string. Copy all adds labels and newline separators around those unchanged values. Exact rows mount only while the dialog is open.

Local signed axes, U/V/T dimensions and all outward normals remain available in a compact optional technical disclosure. No JSON wall or additional copy-button series is introduced there.

The dialog is read-only. It adds only local open/copy-message state and creates no project, selection or manufacturing state owner. Closing performs no Apply, save or draft reset.

## Orientation, focus and context

Presentation calls the original `panelFaceView` and reads existing topology IDs. Rotation, face flipping, mirrored signed axes and local edge/face identity retain their existing semantics. Good-face text comes from the current manufacturing draft; the trace identifiers come from the current physical topology.

Native initial focus, focus trapping, Done/Close, safe Escape and focus restoration are reused. Cancellation now stops propagation at the dialog boundary so Escape in the focused trace dialog does not also close an enclosing Advanced settings dialog. The existing Tab handler already excludes nested dialogs from a parent's focus loop. No confirmation is required because this new dialog has no editable draft.

Browser checks verify that copying and closing preserve selection, camera, file status, Basic proposal scope, good-face/edge drafts, valid review consent and Advanced material drafts. Save/Open continues to use schema v1. Consent still resets when opening a saved project, as required by the existing safeguards; opening Technical Traceability itself does not invalidate it. Basic field-specific Apply leaves an unrelated Advanced material draft unapplied.

## Validation

TypeScript, lint, Webpack production build and all **1,098 automated tests** pass (1,092 existing plus six new tests). New tests cover all seven IDs, all 29 panels across both faces/four rotations, mirrored and swapped signed frames, long/Unicode/percent-encoded identifiers, exact combined clipboard text, immutable source/topology data, and explicit versus unknown good-face roles.

Existing production Chrome suites passed: Modal workspace 19 groups, Inspector cleanup 15 groups and Model/workflow corrections 15 groups. Their checks include all 16 reference SVG strings and decoded PDF vector/text streams, exact 3D/BOM selection, guarded Apply, project Save/Open, keyboard/mobile layouts and one active WebGL context. Reference package counts remain 11 Workshop / 15 Detailed Engineering / 16 Custom. PDF creation metadata is not asserted byte-identical. No engineering snapshots were changed.

The new traceability suite additionally checks every row and Copy all against exact strings, no horizontal overflow at all four sizes, focus trapping/return, nested Escape, retained Basic consent and Advanced drafts, explicit field-specific Apply after a schema-v1 round trip, an imported mirrored-frame fixture through all face/rotation combinations, and denied clipboard recovery. The new suite passed **14 groups**, producing **63 production Chrome groups total** across the three existing suites and the new suite. All ran against the same finished Webpack build, 4aA6GdTNWitILiLmYpDxC. Final traceability checks report zero page, console and network errors. Each viewport retained one active WebGL context.

| Production Chrome suite | Passed groups |
| --- | ---: |
| Modal workspace | 19 |
| Inspector cleanup, adapted exact-reference navigation | 15 |
| Model/workflow corrections | 15 |
| Physical traceability | 14 |
| **Total rerun/new groups** | **63** |

[Machine verification](5ux8a-verification.json) · [individual reports and TypeScript/lint/test/build logs](ux-5ux8a/validation/).

## Screenshot review

Captured and inspected **12 before** and **18 after** screenshots. The Basic summary is compact and contains one technical action; exact values are readable inside the focused dialog. On mobile, rows stack and the reference body scrolls independently beneath fixed dialog controls. The final Top-edge row/local-frame disclosure can require vertical scrolling on a phone. No encoded identifier causes horizontal row or document overflow.

[Before/after comparison gallery](ux-5ux8a/index.html) · [final browser evidence](ux-5ux8a/after/verification.json).

| State | Desktop/laptop | Mobile |
| --- | --- | --- |
| Basic orientation | [Before](ux-5ux8a/before/1440-basic-orientation.png) / [After](ux-5ux8a/after/1440-basic-orientation.png) | [After](ux-5ux8a/after/390-basic-orientation.png) |
| Exact references | [Inline before](ux-5ux8a/before/1440-inline-exact-ids.png) / [Dialog after](ux-5ux8a/after/1440-technical-traceability.png) | [Full-screen dialog](ux-5ux8a/after/390-technical-traceability.png) |
| Advanced entry | [Inline before](ux-5ux8a/before/1440-advanced-inline-ids.png) / [Focused dialog after](ux-5ux8a/after/1440-advanced-traceability.png) | [Focused dialog](ux-5ux8a/after/390-advanced-traceability.png) |
| Review after Save/Open | [Explicit scope/Apply](ux-5ux8a/after/1440-review-after-roundtrip.png) | [Review](ux-5ux8a/after/390-review-after-roundtrip.png) |

Additional evidence: [mirrored frame with Face B at 90°](ux-5ux8a/after/1440-mirrored-rotated-trace.png), [clipboard failure guidance](ux-5ux8a/after/1440-clipboard-guidance.png). The mirrored project is an explicitly synthetic test fixture imported through the existing schema-v1 parser; no reference engineering snapshot was changed.

The screenshot review checked actual reading widths, copy-control size, mobile wrapping, the absence of inline encoded IDs and retention of the larger Advanced editor behind the child dialog. Passing tests alone was not treated as visual sign-off.

## Files

- `PhysicalReferences.tsx`, `physical-references.css`: shared compact summary and focused traceability dialog.
- `physicalReferencePresentation.ts`: read-only row/clipboard formatting and shared appearance-role wording.
- `GuidedPanelSetup.tsx`: compact Basic references and removal of ordinary encoded face labels.
- `PanelPropertyForm.tsx`, `PanelManufacturingEditor.tsx`: shared Advanced entry point and removal of redundant inline IDs.
- `WorkspaceDialog.tsx`: scoped cancellation for focused child dialogs.
- `tests/physicalReferencePresentation.test.ts`, `scripts/check-physical-traceability.mjs`: focused regression coverage.
- `scripts/check-inspector-cleanup.mjs`: adapted existing exact-copy checks to the new dialog, retaining orientation and draft/Apply assertions.

Component files are under `src/components/furniture/`, except `WorkspaceDialog.tsx` under `src/components/presentation/`.

## Engineering safeguards and remaining limitations

No changes to geometry, manufacturing, drawing/PDF or project engines. Preserve 29 reference physical panels, 87 nominal measurements, 26 functional relationships, BOM/variant identity, physical face/edge/grain mappings, versioned catalogue pins, reviewed Apply and project schema v1. Manufacturing readiness remains false; unverified hardware stays excluded from approved purchasing.

Copy requires browser clipboard permission. Failure reports guidance and does not claim success. Mobile/keyboard verification uses production Chrome viewport emulation; physical devices and assistive-technology workshop tests remain recommended. The diagram is an orientation aid, not a cutting or machining drawing. No new verified dimensions, allowances, hardware rules, supplier APIs or manufacturing approval were introduced.


## Repeating verification

Run `npx tsc --noEmit --pretty false`, `npm run lint`, `npm test` and `npm run build -- --webpack`. Then set `DRAFTELM_PLAYWRIGHT_MODULE` to the existing Playwright installation and run `scripts/check-physical-traceability.mjs`. Set a separate `DRAFTELM_UX_ARTIFACTS` output directory when rerunning older suites so historical screenshots remain intact. Production Chrome serves completed `.next` artifacts through local routing; do not rebuild them while checks are running. Older SVG/PDF comparison suites require their historical reference artifacts. No runtime dependency or UI framework was added.
