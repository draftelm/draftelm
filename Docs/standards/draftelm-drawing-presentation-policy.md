# DRAFTELM Manufacturing drawing presentation policy

29 November 2026 · original internal policy `manufacturing-presentation-1` · Phase 5UX.9C.

This is an implemented and internally tested engineering presentation convention. It is **not a statement of BS 8888 conformity**. The current BS 8888:2025 and applicable referenced standards still require appropriately licensed technical assessment. Public edition metadata and familiar drafting practices do not verify normative requirements. The standards register owns that distinction.

## Document geometry and authority

All coordinates, text heights, line weights, offsets and hatch spacing are physical paper millimetres. Existing projection, measurement and section planners remain authoritative. `plotSheet` supplies the same original primitives to SVG and vector PDF. Screen fit/zoom/pan and live-model transforms have no authority over printed scale, engineering geometry or BOM quantities. Print PDF at Actual size / 100% to retain the declared scale.

A3 landscape (420 x 297 mm) is the priority. Existing A4 (297 x 210), A2 (594 x 420) and A1 (841 x 594) landscape remain supported. Central paper dimensions include an A0 architectural reference (1189 x 841), but A0 is absent from the accepted format type, parser and UI: **A0 generation is unsupported**. No portrait or automatic physical printer calibration is implied.

`presentation.ts` consolidates the 10 mm frame, body top at 23 mm, reserved bottom bands, 37 mm title block, note/heading pitches and physical paper sizes. Additional existing company fields reserve the existing 10 mm rows. Usable drawing space ends above the sheet-note/title area. Sheet-note wrapping can move its band upward to keep it clear of the title block. Existing generators retain their proven family layouts and continuation mechanisms. Reference zones are not implemented.

## Document identification

The header identifies the software/document type, rather than using a standards name as branding. DRAFTELM is the generator, not an invented company identity. Company/owner text prints only when actually provided in existing metadata.

The original full-width title block uses project / drawing title / drawing number fractions 23% / 47% / 30%. Ordinary titles wrap onto a second line. The second row retains revision, units, true scale summary, projection convention, sheet/total and paper. Existing company/additional fields retain their owners and persistence. Values use 2.8 mm in the first row and 2.5 mm elsewhere; captions use 2 mm. Status uses 3 mm. Long artificial revision/number strings can still carry an explicit ellipsis; complete values remain in the bound document. This is a known metadata limitation, never permission to elide a dimension.

`APPROVAL: Not recorded` and `ISSUE DATE: Not recorded` identify the absence of a formal record. PDF generation time is not an issue/approval event. Existing user-supplied additional fields remain supplied text, not authenticated signatures. No person, date, formal release or owner identity is fabricated. Every sheet retains `PRELIMINARY - NOT FOR MANUFACTURE`; `manufacturingReady` and `complianceVerified` remain false.

The shared render/export boundary validates physical format, exact numbering/order/total, project/company/additional fields, drawing revision, declared scale against the actual paper/model transform, and preliminary status against the captured profile. Changed printed metadata cannot masquerade as the bound document.

## Projection and scale

Fresh Manufacturing workflow defaults use **first-angle**: plan below front, right-side view to the left. **Third-angle** remains implemented: plan above front, right-side to the right. Existing saved profiles retain their actual selected convention. Reset/profile-default selection explicitly adopts the current Manufacturing workflow default. Named packages preserve projection settings.

Both conventions use the same authoritative named projection bases: front X/Y; plan X/Z with rear upward; right-side Z/Y with rear to the right. Convention changes actual placement and an independently constructed schematic frustum/end-view symbol together. First-angle puts the end-view schematic beside the large end; third-angle beside the small end. Symbol proportions are original internal choices, pending licensed verification. The title block identifies projection as the GA arrangement. Exploded, panel-face, section and detail views remain individually labelled and do not imply an orthographic arrangement they do not follow.

The GA retains a principal isometric plus supporting orthographics and scoped parts list. Its primary width adapts to real overall width/depth within bounded page proportions. Supporting balloon margins use 8 mm; the isometric retains 16 mm. The reference supports now fit at 1:10, with the principal isometric still 1:10. Larger/non-default projects select their own conventional scales; no reference dimensions or four-drawer count are hardcoded. Geometry is never stretched to fill space. Enlarged details state their real scale.

## Lines, lettering and schedules

| Role | Default physical width / pattern |
| --- | --- |
| Visible outline | Workshop 0.30 mm; Engineering 0.35 mm |
| Visible internal / projected edge | 0.18 mm |
| Section cut | 0.45 mm |
| Hidden | 0.18 mm, dashed 3 / 1.5 mm |
| Centre | 0.18 mm, chain 8 / 1.5 / 1 / 1.5 mm |
| Cutting plane | 0.35 mm, chain 10 / 2 / 1 / 2 mm |
| Dimension / extension / leader | 0.18 mm |
| Hatch | 0.13 mm |
| Frame | 0.50 mm |
| Title block | 0.25 mm |
| Reference/detail boundary | 0.18 mm, dashed 2.5 / 1.5 mm |
| Table / table header | 0.18 / 0.35 mm |
| Grain / edge-treatment symbols | 0.25 / 0.50 mm |

Existing bounded company overrides remain supported. Semantic strokes are independent of interface colour. Manufacturing PDF remains monochrome and uses the same semantic widths/dashes as SVG. Hidden-line style support does not imply every current view generates hidden edges; opaque visible-edge views deliberately omit concealed geometry.

Arial/Helvetica-compatible lettering remains the shared SVG/PDF policy. Dimensions stay 2.5 mm; balloons 3 mm; view headings increase to 3 mm at 3.8 mm pitch; ordinary view notes increase to 2.5 mm at 3.2 mm pitch. Existing panel-map notes and ten-field schedule text already use 2.5 mm and retain that height. Schedule/hardware lettering increases from 2 to 2.5 mm. Table headers have stronger rules. A scale that wraps alone beneath a heading is explicitly labelled SCALE. Existing standard PDF font coverage remains limited; unsupported manufacturing text blocks export rather than silently substituting engineering information.

All ten manufacturing fields, exact ordered occurrences, nominal values, unknown finished sizes, physical requirements and quantities remain. A dynamic-programming partition balances complete schedule rows across the **already required** page count; it does not merge occurrences, change order or duplicate quantities. Fragmented long rows retain original continuation handling. Legacy isolated-edge functional details use one row of views on A4, giving readable note space instead of shrinking lettering. Extra pages there are an explicit presentation consequence, not a change to current A3 package membership.

## Dimensions and precision

Overall, nominal component and existing functional requirements retain exact IDs, anchors, measurement values, equivalent-occurrence relationships and coverage. Existing component/functional planners continue to test fixed-size labels, alternate sides/lanes and scales. No indiscriminate edge dimensioning or fabricated manufacturing features are added.

Where an extension line crosses dimension lettering, original paper plotting inserts a 0.5 mm clearance around the conservative text envelope. This applies to its own short-span label and adjacent dimension labels on the sheet. The semantic anchors, measured dimension line, arrowheads, source references and complete values remain. Collision logic now identifies extension primitives by semantic role rather than assuming the first two array entries are witness lines. No white raster overlay or second renderer is used.

Manufacturing numeric display explicitly uses a **decimal point**, no grouping and no locale-dependent input conversion. This is an internal policy pending licensed current-edition verification. The owner's note about the earlier 2020 decimal-comma convention is recorded in the standards register; neither that note nor public metadata verifies the applicable 2025 requirement. Application-wide inputs and Customer formatting are unchanged.

Six-decimal cleanup is permitted only when the difference falls within 64 floating-point epsilon units relative to the value, addressing cancellation noise in measured source coordinates (e.g. a represented 12.699999999999932 mm clearance displays 12.7). This computational threshold is **not a manufacturing tolerance**. Values with genuinely finer represented precision outside that noise bound print their full numeric representation, expanded without exponent notation. Stored geometry/measurements are never rounded. Recurring nominal division results can consequently have long labels; a future engineering precision policy must define their manufacturing meaning rather than inventing tolerances here.

Nominal carcass dimensions, actual closed physical-panel envelope, component nominal blanks and auxiliary REF measurements remain distinct. The reference is independently 900 x 850 x 500 mm carcass and 900 x 850 x 518 mm closed represented envelope. Neither is a verified finished or cutting size. No ISO 2768 note, datum, tolerance class, banding deduction or machining allowance is inferred. Missing requirements remain unresolved; Phase 5D.5 owns verified cutting/finished-size engineering.

## Validation status and limits

The new print audit reports conservative page bounds, text collisions, dimension/extension crossings and dimension intrusion into the title area. Findings support inspection; they do not grant release. PDF export additionally uses actual embedded-font advances and rotated text bounds to refuse ink outside the physical page. Existing source/semantic/reconciliation validation and live-current export guards remain mandatory.

Implemented/tested conventions are recorded separately from requirements awaiting licensed verification and unsupported capabilities in the standards register/checklist. There is no verified assembly sequence, production cutting, new joint/hardware machining, manual XYZ motion, nesting, CNC, DXF/DWG export or release workflow in this phase.

## Phase 5UX.9C.1 amendments

These original internal conventions supersede the earlier free-slot GA list placement and unconstrained exploded packing. They remain unverified against licensed BS 8888:2025/referenced standards and do not establish conformity.

- Pack parallel physical panel layers from inside outward, preserving assembled order on the thickness axis. Solve projected silhouette clearance without allowing an internal front to pass through its outer decorative front. The scene is presentation-only; source coordinates, roles and balloon identities remain authoritative.
- Root exploded groups retain physical Y order. Derive a minimum **14 mm paper annotation envelope** from fitted scale, projected geometry, heading/notes/balloon space and list reservation; recalculate when scale changes. This is a paper layout rule, not a furniture tolerance. Cross-group intersections are checked. Intentional rigid-group occlusions remain explicit, independently verified records; unintended concealment/overlap and unsatisfied paper clearance remain diagnostics.
- Default assembly parts lists to **top-right** in the usable frame. Reserve their region before GA view layout. Reflow aligned first-/third-angle supports and select truthful conventional scales; reference supporting views become 1:20, primary isometric stays 1:10. Do not put lists into an incidental central gap. Where a readable list leaves insufficient fixed annotation envelopes, use full-width AP continuations rather than reduced lettering. Top-left requires a justified family layout; none is necessary in the reviewed cases.
- Named Workshop sheets print their audience and practical assembly/applied-requirement notes. WR prints every required supported nominal relationship and unresolved source requirement codes. Detailed sheets print their audience, source/scope and exact occurrence definitions; ED carries existing source/functional diagnostics and auxiliary reference measurements, alongside existing SC/FC construction context and detailed physical specifications. Complete material, face, grain, edging and schedule requirements remain in both profiles.
- Classify existing values as overall, functional assembly, component definition, construction relationship or reference. Inspection has no supported records. Equal-value register grouping requires exact numeric equality. No datum, tolerance, production cut, machining or installation information may be fabricated to distinguish purposes.

[Correction report and evidence](../5ux9c1-manufacturing-drawing-corrections.md) records intentional output/count changes and remaining acceptance limits. Custom selection and Customer Drawings remain protected.


## Accepted 9C.1 baseline and deferred owner feedback — Phase 5UX.10A

29 November 2026. The product owner has **visually accepted Phase 9C.1**. Its drawing geometry, scales, balloons and package behaviour are preserved during manual inspection foundation work. Session viewer XYZ offsets have no authority over orthographics, sections, details, dimensions, deterministic exploded drawings, revision or PDF output.

The following are **future refinements, not implemented in Phase 10A**:

- Intelligent drawing-space utilisation: choose the largest suitable conventional scale for the actual component geometry and drawer quantity. Include annotations, balloons, tables and reserved drawing zones in the fit. Maximise usable paper space where appropriate and reduce unnecessary whitespace while preserving readability, accurate printed scale and aligned orthographic views. Never stretch geometry to fit.
- Global balloon placement: prefer slightly greater clearance from component outlines, measured in **physical paper millimetres**, not pixels. Consider placements around the view perimeter; avoid annotations, unrelated geometry and crossing leaders. Preserve exact item identities and apply the policy across relevant assembly drawings and non-default configurations, rather than one reference cabinet.
- Customer Drawing presentation improvements remain deferred under their own audience contract.

This records accepted owner feedback without changing the 9C.1 renderer, fixtures or company convention implementation. Standards verification and manufacturing release remain separate unresolved requirements.
