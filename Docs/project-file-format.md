# DRAFTELM project file format — version 1

**5D.5C.1 optional process extension:** [Exact implementation and compatibility policy](5d5c1-manufacturing-process-configuration.md#persistence-and-older-application-compatibility). Schema remains **1**. `manufacturing.catalogue.processProfiles?` holds immutable supported process definitions, including unreviewed incomplete parameters. `manufacturing.process? = {schemaVersion:1, assignments:[...]}` holds exact project/group/individual scope snapshots, embedded profile/rule pins, sources/evidence and permitted individual per-edge overrides. The existing product `cataloguePins` also includes references needed by saved process versions and applied historical snapshots.

The new reader preserves absence on legacy files and supplies no process/family defaults. **Previous strict v1 applications reject files containing these extensions**; they cannot silently strip or downgrade them. This follows the established optional drawing extension strategy and is backward-compatible reading, not forward compatibility. Process/profile schemas reject unsupported/extra fields, overlapping scopes, conflicting same-version products/profiles, malformed numbers and fabricated approval/eligibility/results before atomic project replacement. Calculations recompute from current source/applied inputs on Open; no derived stage becomes geometry.

Saved definitions and applied assignments/overrides persist. Existing opt-in panel draft recovery is preserved. Unfinished process profile/assignment forms, checked consent and process undo history are session-only, excluded even when panel recovery is enabled. They remain retained across dialog/navigation close and reset on New/Open. No locally editable process record can grant trusted approval or production eligibility. See [validation](5d5c1-validation.json).


**Phase 5UX.5D.2:** [Purpose-based drawing packages](purpose-based-drawing-packages.md) adds Workshop / Detailed Engineering / Custom, exact generated contents and linked review. Original output remains available; project schema v1 and drawing engines remain unchanged.

**Phase 5UX.5C compatibility:** Project schema remains 1. [Four-group manufacturing navigation](all-component-manufacturing.md) and structural role views derive from saved physical IDs. Older broad carcass/box draft scopes are preserved exactly by the existing import boundary; Basic flags cross-role scopes and requires explicit narrowing before review/Apply. Applied data, pins, drawing settings and draft fields are not migrated or discarded.

Phase 5UX.4 introduces the first **complete** furniture project file: `name.draftelm.json`. It is UTF-8 JSON, downloaded explicitly by the customer. It needs no account, server storage or database. A saved file is a preliminary engineering snapshot, never a manufacturing release or authenticated approval.

The type and validation contract is [projectFile.ts](../src/project/projectFile.ts). `PortableDraftelmProjectFile` describes the on-disk representation; `DraftelmProjectFile` is the validated in-memory representation with regenerated source bindings. The existing furniture and manufacturing types remain the engineering authority.

## Envelope

| Field | Content and recovery policy |
| --- | --- |
| `format`, `schemaVersion` | Literal `DRAFTELM`, integer `1`. Required; unknown versions reject before rehydration. |
| `identity` | Stable locally generated random project `id` and customer-editable `name`. New project creates a new ID; opening/saving retains it. Names do not identify manufacturers or grant approval. |
| `provenance` | Application name, exact engineering recipe `engineRevision`, UTC `savedAt`, positive integer `savedRevision`, and the engine's canonical `engineeringRevision`. File revision increments on each requested download and is separate from drawing revision and engineering revision. |
| `specification` | Entire supported `FurnitureSpecification` v2: drawer-chest family, millimetres, dimensions, drawer count, material identities, panel stocks/thicknesses, every implemented construction and hardware setting, and engineering verification/evidence records. Defaults are not filled in on import. |
| `manufacturing.properties` | One applied occurrence record per physical panel, including assembly ID, orientation, source revision, material, stock orientation, grain, grain-matching group and registration, physical face/edge IDs, treatments, other requirements and supplied verification. Existing domain schema/resolver versions and `manufacturingReady: false` are required. |
| `manufacturing.syntheticExample`, `beforeExample` | Synthetic provenance and optional prior applied snapshot used by Exit synthetic example. A saved prior snapshot must also be valid against this exact engineering source. A null prior snapshot retains the existing source-default exit behaviour. |
| `manufacturing.catalogue` | Entire active project/company library collection, including unused authored versions. Existing catalogue v1 limit: 200 versions. Owner scope is namespace metadata, not company authentication. |
| `cataloguePins` | Deduplicated exact pinned records, catalogue namespace, immutable entry version, supplied product/manufacturer/supplier facts and canonical fingerprint. Includes pins used by applied records, pre-example restoration and included drafts, even when the active library has another namespace. |
| `manufacturing.drawing` | Current schema-3 drawing profile and base profile ID, including projection, paper, numbering/revision, company/title-block fields, visibility/output choices, line-weight settings and supported extension references. |
| `manufacturing.panelViews` | Physical occurrence → A/B face and quarter-turn presentation, independently of geometry. |
| `manufacturing.mode`, `area` | Basic/Advanced and current manufacturing task. |
| `presentation` | Design/Manufacturing workspace and exact selected physical panel IDs/active ID. |
| `recovery` | Null for applied-only saves, or a separate schema-1 uncommitted recovery section bound to project ID, source revision and applied specification fingerprint. See below. |

There are no independent editable group defaults in the implemented engine. Basic component groups are deterministically derived from physical occurrences. Grain continuity is an explicit per-occurrence `grainMatching` relationship, not an inferred group or texture. All supported constraints live in the full source specification, applied occurrence properties and pinned catalogue records; they are not reconstructed from a stale BOM or PDF.

## Regenerable bindings and excluded outputs

On disk, the applied document binding contains only `engineeringRevision` and `resolverVersion`. Each panel binding contains `engineeringRevision`. Source geometry/BOM snapshots, per-panel geometry snapshots and orientation snapshots used by the existing validators are **not** written as a second geometry authority. Open rebuilds those fields with `createPanelManufacturingDocument` and canonical orientation fingerprints, then invokes the existing strict manufacturing validator. No record is approved or demoted by that reconstruction.

Recovery fingerprints use these same portable records. After successful validation they are expanded to the existing full in-memory document/record fingerprints. Supplied verification fingerprints remain intact; they must match the reconstructed record and engineering revision.

Excluded: meshes, regenerated components/assemblies, standalone BOMs, generated drawings, PDF bytes, caches, camera/visibility, drawer opening, explosion state, current drawing-sheet navigation, form undo history, prior bulk/guided review objects, checked consent, unfinished catalogue-entry/preset authoring, and reusable legacy browser edging-preset collections. Applied treatments and pins selected from those tools are saved. Pending library authoring must be completed into a library version before it is portable.

## Draft recovery

When explicitly included, each pending panel stores its draft strings (including incomplete values), staged catalogue pins, optional grain matching, physical selected edge, Advanced target scope, and Basic task, selected fields and exact target scope. Bindings name the project, source and original applied occurrence. It is acceptable for an incomplete draft to fail Apply validation; incomplete text is not committed engineering data.

Open validates the draft structure, identities, group scope, catalogue definitions and original bindings. A stale recovery section rejects the entire import. It does not partially replace the applied project or guess a merge. Recovery seeds the existing forms as pending edits. All review/confirmation state starts empty; history starts empty. Undo works for subsequent session changes; Restore applied values discards recovered edits. Nothing invokes Apply during restoration.

## Validation and failure boundary

Before any live state replacement:

1. Check file size (maximum 16 MiB), parse JSON and limit nesting (40), JSON record count (200,000), and array lengths. Reject prototype-manipulation keys.
2. Validate exact envelope version, required/unknown fields, identity, date and positive saved revision. Legacy partial browser keys are not accepted as project files.
3. Validate the full source shape, supported types/units, finite nonnegative numeric inputs (file-boundary maximum 1,000,000), material IDs, integer counts and existing construction constraints. The engine retains its maximum 64 drawers and actual fit checks.
4. Require the exact supported engine recipe, regenerate with `generateFurniture`, require valid geometry and the same canonical engineering revision.
5. Reconstruct source bindings and run `assertPanelManufacturingDocument`: every physical occurrence exactly once, assembly ownership, source revision, orientation, face/edge identities, property shape, supplied evidence and matching constraints. Missing, duplicated or unknown occurrences reject.
6. Parse the active library and every pin; require exact applied/draft pin resolution and reject conflicting content/evidence for the same namespace/owner/ID/version. An embedded pin can resolve a version absent from the active library. Higher versions are reported and never substitute existing pins.
7. Validate the current drawing profile with the existing parser, including `hardwarePurchasing: approved-only`; validate presentation IDs and optional recovery.
8. Show name, family, dimensions, drawer count, saved revision/time and unresolved manufacturing warnings. Replace the whole furniture session only after explicit confirmation.

Unknown engineering fields are rejected, never discarded. Domain errors are shown in human-readable text. Bad JSON, unsupported schemas/recipes, stale applied data, missing pins, invalid references and stale recovery all preserve the existing project. Missing manufacturing facts remain unresolved; provisional/supplied verification never becomes release approval.

## Version strategy

Version 1 is the first full-project contract. There are **no invented migrations** from partial panel, library or drawing-preference browser saves. Those tools remain separately available and truthfully labelled.

`parseProjectFile` is the future migration dispatch boundary. A future schema requires a separately documented pure migration, fixtures, validation of the migrated candidate and preservation of original files. Unsupported newer versions and incompatible engine recipes currently reject with an explicit message. Import never silently upgrades products, defaults, source dimensions, evidence or engine formulas. There is no backwards-compatibility promise for future engineering recipe changes until that migration/review contract exists.

Canonical fingerprints establish data consistency, not cryptographic authenticity or reviewer identity. Files are editable local JSON and may contain customer/company codes or evidence references; there is no external fetch or supplier integration.
