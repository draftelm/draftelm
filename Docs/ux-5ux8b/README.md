# Phase 5UX.8B — live UI audit evidence

Audit date: 28 November 2026 (Europe/London). This directory contains documentation evidence, a capture helper and validation logs. It does not implement the proposed architecture.

## Baseline and method

- Source `0af93f1fac0235bbc1aefc9d0b0d2aa3a94b285b`; clean initial working tree.
- Existing production build `4aA6GdTNWitILiLmYpDxC`, matching the recorded 5UX.8A build. No source rebuild or dependency installation was performed.
- Interactive headless Chrome `158.0.8127.37`, software WebGL, isolated contexts. Browser requests route to existing `.next/server/app` HTML and `.next/static` JS/CSS/font files at a synthetic local URL; there is no deployed-server/network-service verification.
- Desktop 1440×900 and mobile viewport emulation 390×844. Screenshots are fresh rendered UI, with `.txt` companions containing the runtime body text. Dialog body text can include retained/offstage owners; screenshots determine what is visually presented.
- [Machine capture report](live/audit.json): capture list, viewport/document sizes, canvas/context observations, package sheet IDs/labels, all sixteen Custom SVG preview hashes, PDF page count and runtime errors.
- [Fresh test log](validation/tests.log): `npm test`, **1,098 passed / 0 failed / 0 skipped / 0 cancelled**. No app source, tests, engine fixture, dependency or existing document was edited. [Documentation integrity report](validation/documentation-audit.json) records final link/hash checks.

The screenshots audit current behavior; the six wireframes describe future behavior. Customer Drawings, arbitrary XYZ movement and Sheet Nester do not exist in this baseline and therefore have no current-app screenshots. The original low-fidelity text wireframes are in the requested Markdown documents, not disguised as implemented UI.

## Representative screenshots

| Capture | What to inspect |
| --- | --- |
| [Desktop main workspace](live/1440-main-workspace.png) | Light canvas, exact parts hierarchy, selected applied inspector, collapsed BOM dock |
| [Construction inputs](live/1440-construction-inputs.png) | Four parameter fields currently behind Design dimensions & visibility |
| [Automatic explosion](live/1440-automatic-explosion.png) | Existing tool palette, explosion slider and separated viewer geometry |
| [Basic manufacturing](live/1440-manufacturing-basic.png) | Group/occurrence navigation, Basic/Advanced switch and task cards in narrow inspector |
| [Empty product picker](live/1440-board-picker-empty.png) | Correct absence of assumed company products or supplier data |
| [Technical traceability](live/1440-technical-traceability.png) | Seven exact references and optional local frame; read-only focused dialog |
| [Advanced manufacturing](live/1440-manufacturing-advanced.png) | Retained wider form, precise material/grain controls and optional version creator |
| [Full BOM](live/1440-bom-full.png) | 29 exact occurrences, search/group/role filters and retained live model |
| [Full schedule](live/1440-schedule-full.png) | Manufacturing table; horizontal table scrolling retains all ten columns |
| [Full issues](live/1440-issues-full.png) | Engineering blockers distinct from missing/provisional source and property review |
| [Custom drawings](live/1440-drawings-custom.png) | Original sixteen-page configuration, vector GA, direct sheet selection and download |
| [Workshop drawings](live/1440-drawings-workshop.png) | Eleven-sheet reference recipe; excluded content remains explicit |
| [Detailed Engineering](live/1440-drawings-detailed.png) | Fifteen-sheet reference recipe; still preliminary |
| [Drawing settings](live/1440-drawing-settings.png) | Current profile/template/preferences configuration behind a secondary navigation surface |
| [Linked drawing model](live/1440-drawing-linked-model.png) | Same canvas transferred into optional linked 3D pane; no second renderer |
| [Mobile main workspace](live/390-main-workspace.png) | Central model, Parts launcher, direct task buttons and compact dock |
| [Mobile manufacturing](live/390-manufacturing-basic.png) | Model above the scrollable requirements surface; property controls need vertical travel |
| [Mobile drawings](live/390-drawings-custom.png) | Collapsed Pages navigation, small fit-page technical text, zoom and next/download controls |
| [Original workspace](live/1440-original-workspace.png) | Compatibility layout and its legacy inspector/navigation; original drawer-level highlight behavior |
| [Home prototype](live/1440-home-prototype.png) | Separate mechanical-part onboarding and placeholder marketing/account affordances |
| [Home questionnaire](live/1440-home-questionnaire.png) | Functioning independent question/blueprint flow from an explicitly synthetic request |

[Generated reference Custom PDF](live/reference-custom-draft.pdf) is a fresh sixteen-page **DRAFT / not for manufacture** application export, not a standards document. Sheet order/labels and SVG hashes are audit observations, not replacement golden fixtures. No comparison against every historical vector/PDF fixture was rerun in this documentation-only phase.

## Original wireframe index

| Wireframe | Location |
| --- | --- |
| Main unified workspace | [Architecture consolidation](../5ux8b-product-architecture-consolidation.md#original-unified-workspace-wireframe) |
| Contextual component inspector | [Right contextual inspector](../5ux8b-product-architecture-consolidation.md#right-contextual-inspector) |
| Customer Drawings | [Drawing product architecture](../drawing-product-architecture.md#original-customer-drawings-wireframe) |
| Manufacturing Drawings | [Drawing product architecture](../drawing-product-architecture.md#original-manufacturing-drawings-wireframe) |
| Manual XYZ inspection | [Manual component inspection](../manual-component-inspection-plan.md#original-xyz-inspection-wireframe) |
| Sheet Nester | [Sheet Nester architecture](../sheet-nester-architecture.md#original-sheet-nester-wireframe) |

## Visual findings and limits

The desktop model/selection surface already provides a useful centre of work. Redundant group/role wrappers in the tree and component selectors in the inspector create repeated navigation. The current Advanced editor offers useful space and precise fields but exposes a large form rather than a property-specific task. Preserve its capability while moving entry points closer to the selected component.

The full schedule deliberately scrolls horizontally for its complete fields; hiding those columns to fit would lose information. The mobile Manufacturing capture shows that the initial view gives limited room to actual property decisions. Drawings correctly preserve paper proportions, which makes fit-page text small on phones; fit-width/zoom and a straightforward sheet browser remain essential. A small linked 3D pane is useful for identity context, not detailed modelling. Resizing retained model hosts needs settled-frame camera/focus checks during implementation; transient frames must not be mistaken for different geometry.

This is a representative expert audit, not an exhaustive end-to-end browser revalidation or a measured manufacturer study. Live captures exercise navigation, tool inspection, package switching, all sixteen Custom vector previews, reference PDF export, mobile surfaces, compatibility mode and a synthetic home questionnaire entry. Apply/bulk/clipboard/mirrored-orientation/Save/Open edge cases were source/test-audited and covered by the new automated rerun plus historical 8A browser evidence; they were not all newly browser-retested. No physical mobile device, screen-reader session, actual panel-saw/CNC setup, supplier data service, licensed technical standard or deployed application was available for verification.

## Reproduce without touching source

Use the existing completed `.next` artifacts; do not build while capturing. Set `DRAFTELM_PLAYWRIGHT_MODULE` to an existing compatible Playwright installation. The audit does not install it as a dependency.

```sh
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/existing/node_modules/@playwright/test node Docs/ux-5ux8b/audit-live.cjs
npm test > Docs/ux-5ux8b/validation/tests.log 2>&1
```

The helper overwrites only this phase's `live/` captures/report and generated draft PDF. Run from the repository root. It launches local Chrome and may need sandbox execution approval. Earlier capture attempts exposed helper assumptions (legacy selection highlights a whole drawer, the visible PDF control is Download draft PDF, and the home route does not reach the helper's network-idle condition). The final helper uses the actual behaviors and a rendered home control/interaction check; no application change was made to satisfy it. Those helper timeouts are not reported as application failures. Runtime errors, if present in the final report, must still be disclosed.
