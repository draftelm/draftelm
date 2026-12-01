# Manufacturing drawing validation checklist

29 November 2026 · original internal checklist · Phase 5UX.9C. A software pass is not engineering release or standards conformity.

| Check | Implementation/evidence | Acceptance boundary |
| --- | --- | --- |
| Repository baseline | `ux-5ux9c/validation/initial-git-status.txt`, initial file hashes and baseline log | 1,135 actual baseline tests; inherited work retained; no reset/commit/push |
| Preserve original drawings | `ux-5ux9c/before/reference-svgs.json`, decoded streams, three actual package PDFs, rendered pages | Sixteen original reference sheets retained as historical evidence; deliberate redesign need not be byte-identical |
| Explicit before audit | `ux-5ux9c/before/audit.md` | Every reference sheet inspected; existing correct geometry not presumed defective |
| Paper, frame and usable space | `presentation.ts`, new physical-region tests, actual PDF media boxes | A3 priority; existing A4–A1 supported; A0 architecture reference only |
| Title block | `titleBlock.ts`, metadata validation, A4 long-field test and PDF inspection | Genuine metadata only; preliminary status; unknown issue/approval identified; no fabricated signatures |
| Printed identity | `metadataValidation.ts`, altered revision/number/status/paper tests | Bound profile/project/revision/number/total/format cannot be silently changed at export |
| Projection | First-/third-angle orientation tests, original schematic and actual Chrome view positions | Same named source bases; convention moves views and schematic together; individually labelled sections/details |
| Scale | Existing model-to-paper maths, conventional-fit tests and PDF vectors | Printed per-view and GA summary scales must match the actual paper/model transform; altered scale labels are rejected. Actual size / 100% printing; browser zoom does not establish print scale |
| Line categories | Central semantic styles, SVG/PDF parity and style tests | Visible, internal, section, hidden, centre, cutting-plane, dimension, extension, leader, hatch, table/header, grain and treatment roles remain distinct |
| Lettering | 3 mm headings, 2.5 mm notes/dimensions/schedules; actual font metrics in PDF bounds | No text shrink to force fit; existing standard-font glyph limits remain explicit |
| Decimal policy | `formatManufacturingNumber`, fine-precision/noise tests | Decimal point internal policy; no application input locale change; source doubles unchanged; licensed current-edition requirement unresolved |
| Dimension placement | Existing side/lane/scale placement, semantic stroke checks and witness-line clearance | Exact anchors/values/requirements retained; no essential dimension deletion to cure collisions |
| Collision evidence | `assessManufacturingPresentation`, actual per-sheet manifests, SVG/PDF inspection | Conservative text/bounds/crossing findings, separate from actual-font physical page export gate; not an exhaustive proof of all possible collisions |
| GA | Reference and non-default source/closed-envelope comparisons | Carcass and closed physical-panel envelope distinguished; drawer count/configuration derived from source |
| Exploded/subassembly | Existing presentation-only offsets, stable scoped items/lists and scene validation | No authoritative coordinate/BOM/revision change; unresolved visibility diagnostics retained; no claimed assembly sequence |
| Components / physical requirements | Existing 87 linked measures, exact MP occurrence and face/edge/grain tests | Nominal grouping does not imply finished manufacturing interchangeability; handed/mirrored requirements stay separate |
| Sections/details | Existing intersection/hatch/reference validation; actual SC/FC PDF inspection | Real cut geometry only; A-A/B/C-C and D/E/F/I/J references remain traceable; no invented machining |
| Schedules | New balanced-row/continuation tests, ten-column review and actual MS/HW PDFs | Exact order/IDs/quantities retained; unknown finished sizes stay unknown; unverified hardware excluded from approved totals |
| Packages and order | Reference before/after membership and actual PDF counts | Workshop 11, Detailed 15, Custom 16; non-default/paper counts reported separately; legacy A4 isolated detail continuations explicit |
| Engineering invariants | Eight before/after source manifests and new exact source tests | Whole source, applied properties, source revision, BOM/schedule, 87 nominal records and 26 required relationships; catalogue protections through existing suite/browser |
| Applied revision / drafts | Existing source guard tests, new printed-identity guards, production pending/stale/export scenarios | Pending drafts do not enter output; source/configuration/audience changes cancel obsolete export |
| Customer protection | Original seven Customer fixtures and 26 cases; complete retained browser protection suite | CD-001/002/003, A3/A4, colour/mono, metadata, settings, selected pages, PDF and schema-v1 remain protected |
| Workspace | Production Chrome at 1590x990, 1440x900, 1024x768 and 390x844 | Exact drawing destination/return, non-modal tools, zoom 25–400%, Fit page/width, pointer/keyboard pan and one retained WebGL context |
| Visual review | Sixteen actual revised reference PDF renders + contact sheets; non-default extracted pages with original page mapping; production screenshots | Review geometry proportions, lettering, frame, title block, dimensions, hatching, schedule and preliminary status. Screen/PDF review only; physical printer and owner acceptance not asserted |
| Standards | Updated standards register and presentation policy | Implemented/tested internal conventions separated from pending licensed requirements and unsupported capabilities |
| Next phase | Manual component inspection plan and roadmap | Session-only XYZ display transform; source/BOM/drawing/persistence invariants remain mandatory |

Current receipt: [Phase report](../5ux9c-manufacturing-drawing-presentation.md) · [actual validation logs](../ux-5ux9c/validation/README.md) · [visual gallery](../ux-5ux9c/index.html). Passing this checklist does not resolve tolerances, material/process evidence, verified cutting/finished sizes, hardware installation engineering or manufacturing release.

## Phase 5UX.9C.1 correction gate

The [current report](../5ux9c1-manufacturing-drawing-corrections.md) and [receipt](../ux-5ux9c1/validation.json) supersede the historical 9C handoff above.

| Check | Required evidence |
| --- | --- |
| Actual checkpoint and tests | Clean initial `main` at `4aa4da7`; fresh 1,167-test baseline; final checks recorded separately |
| Front layering | Authoritative assembled contact unchanged; decorative/internal/rear order preserved in world Z and projection; negative-Z fronts, positive-Z rear; exact source-linked balloons/quantities |
| Root exploded spacing | Actual conservative projected bounds at actual printed scale; at least 14 mm annotation envelope in reviewed reference/three-/five-drawer cases; zero unintended intersections/concealment |
| Four original findings | Same four internal-front IDs retained as independently established intentional occlusions; no blanket removal of diagnostics |
| Unsupported fit | Deliberately overfull 12-drawer A4 retains explicit insufficient-clearance / balloon findings |
| Lists | Reserved top-right GA region, readable lettering, no table/view or balloon/table intersection; AP fallback; first-/third-angle alignment retained |
| Information purpose | Compare the same GA/DS/CP sheets between Workshop and Detailed; useful annotations/traceability differ; WR required relationships and ED existing diagnostics/reference content validated against source |
| Numerical consistency | Same source, applied revision, 29 panels, 87 nominal measurements, 26 core relationships, complete BOM/requirements/variant semantics; no invented production/inspection/tolerance data |
| Packages and exact navigation | Reference 12 Workshop / 17 Detailed / 16 Custom; justified extra registers; literal Custom selection and exact occurrence destinations retained |
| Customer and workspace | Unchanged Customer fixtures/source; CD-001/002/003, A3/A4, colour/mono, metadata/persistence/PDF; pending isolation, exact return, zoom/pan, linked model and one WebGL context |
| Real visual evidence | Fresh before/after SVG and actual PDF renders, reference packages, three-/five-drawer and supported paper/construction cases; owner acceptance remains a separate gate |
| Evidence retention | Original checkpoint untouched; separate reviewed correction fixture; concise gallery/one representative PDF in repository; full local artifacts and regeneration commands documented |

Phase 5UX.10A follows product-owner visual acceptance of these corrections. Manufacturing release, verified cutting sizes and licensed standards assessment remain unresolved.


## Phase 5D.5C.2 additional checks

- Check exact shared finished/prepared/initial blank U/V/T against A–D solver fixtures, applied rows, component notes and actual PDF text. Unknown is never zero.
- Preserve 87 design measurements, 26 required core relationships, 29 reference panels, assembly order/lists/balloons and both projection conventions. Do not replace principal geometry with blank dimensions.
- Compare Workshop essential edge/preparation information against Detailed pins/provenance and exact occurrence/variant tables; inspect readable continuations rather than shrinking text.
- Review intentional terminology/layout/old-new page counts before adopting the separate Manufacturing fixture; retain the accepted 9C.1 checkpoint.
- Compare Customer entities and decoded PDF streams with the inherited baseline for CD-001/002/003, A3/A4, colour/mono and metadata. Leave Customer fixtures unchanged.
- Keep unverified calculation, approval blockers, production cutting eligibility blocked and `manufacturingReady=false` explicit. Software/PDF review is not physical print acceptance or BS 8888 conformity.

Evidence: [5D.5C.2 report](../5d5c2-manufacturing-output-integration.md), [receipt](../5d5c2-validation.json).
