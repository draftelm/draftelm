# Phase 5UX.9C.1 evidence

[Gallery](index.html) · [12-page actual PDF comparison](review.pdf) · [source-page mapping](gallery-pages.json) · [engineering report](../5ux9c1-manufacturing-drawing-corrections.md) · [validation receipt](validation.json).

The first six gallery pages pair GA-001, EA-001 and DS-001 before/after. CP-002 then compares the same nominal definitions between Workshop and Detailed. WR/ED demonstrate purposeful information selection; three-/five-drawer EA pages demonstrate non-default fitting. PNGs are actual 144 dpi CoreGraphics PDF renders. SVGs are generated through the same Manufacturing primitive renderer. Original page numbers/titles are retained in the combined PDF; `gallery-pages.json` maps its pages to the complete source PDFs.

Full evidence remains at `/private/tmp/draftelm-9c1-validation/`, including eight before/after source/paper cases, complete packages, invariants, print/composition diagnostics, PDF renders, production browser screenshots/downloads and command logs. Temporary local storage is not a durable archive. Regeneration and the isolated-checkpoint before procedure are documented in the phase report. No historical tracked evidence or `.gitignore` was changed.

The controlled API and actual browser have separately identified view inputs. Each is internally source-bound; actual browser vector/text output is compared with its own downloaded PDF. Do not infer byte equality between contexts. The concise repository gallery uses controlled exports and labels them accordingly.

The original Customer, purpose-package and Manufacturing presentation fixtures remain unchanged. `tests/fixtures/manufacturing-corrections-v1.json` records the deliberately reviewed corrections separately. It was adopted after inspecting real output and checking exact engineering invariants, rather than replacing the historical golden.

Screen/PDF inspection does not grant manufacturing release, licensed standards conformity, physical printer calibration or product-owner acceptance. The correction report records remaining sparse-scale and overfull-paper cases explicitly.
