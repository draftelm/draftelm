/** Inactive preflight for typed, already decoded inputs; not a JSON parser,
 * calculator, authority resolver or production eligibility decision. */
import { catalogueReferenceIssues, catalogueSnapshotFingerprint } from "../catalogue";
import { manufacturingFingerprint } from "../canonical";
import { EDGE_KEYS, panelEdgeId, panelFaceId } from "../topology";
import type { DimensionCalculationInput, DimensionDiagnostic, DimensionDiagnosticCode, DimensionRule, DimensionsMm, RuleApproval, RuleSource, VersionPin } from "./contracts";

export function validateDimensionContract(input: DimensionCalculationInput, current: DimensionCalculationInput["binding"]): {
  diagnostics: DimensionDiagnostic[]; contractConsistent: boolean;
  productionEligibility: "blocked-architecture-only"; manufacturingReady: false;
} {
  const diagnostics: DimensionDiagnostic[] = [];
  const add = (code: DimensionDiagnosticCode, path: string, message: string, action: string, ruleId?: string) => diagnostics.push({ code, path, message, action, occurrenceId: input.binding.occurrenceId, ...(ruleId ? { ruleId } : {}) });
  const number = (value: number, path: string, zero = false) => {
    if (!Number.isFinite(value) || (zero ? value < 0 : value <= 0)) add("invalid-number", path, "A finite physical millimetre value is required.", zero ? "Supply an explicit nonnegative value." : "Supply a strictly positive dimension.");
  };
  const source = (s: RuleSource, path: string) => { if (!s.reference.trim() || !s.revision.trim()) add("missing-source", path, "Source reference or revision is missing.", "Attach the applicable source and revision."); };
  const pin = (p: VersionPin, path: string) => { if (!p.id.trim() || !Number.isSafeInteger(p.version) || p.version < 1 || !p.fingerprint.trim()) add("stale-version", path, "Invalid rule/profile identity, version or fingerprint.", "Select an exact positive version and captured definition."); };
  const approval = (a: RuleApproval, path: string, subject: string) => {
    if (a.status !== "authorised" || !a.authorityRef.trim() || !a.evidenceRefs.length || a.evidenceRefs.some(x => !x.trim()) || a.subjectFingerprint !== subject) add("unapproved-rule", path, "No source-bound authorised approval assertion.", "Obtain scoped company process review; product evidence alone is insufficient.");
  };
  const same = (a: unknown, b: unknown) => manufacturingFingerprint(a) === manufacturingFingerprint(b);
  if (input.contractVersion !== "manufacturing-dimensions-proposal-1") add("incompatible-process", "contractVersion", "Unsupported dimension contract.", "Use the explicit versioned contract.");
  if (!same(input.binding, current)) add("stale-binding", "binding", "Engineering/applied binding has changed.", "Rebuild the input from the current applied revision.");
  for (const axis of ["u", "v", "t"] as const) number(input.nominal[axis], `nominal/${axis}`);
  if (input.units !== "mm" || input.precision.calculation !== "binary64-no-intermediate-rounding" || !Number.isInteger(input.precision.displayDecimalPlaces) || input.precision.displayDecimalPlaces < 0 || input.precision.displayDecimalPlaces > 6) add("incompatible-process", "precision", "Unsupported units or precision policy.", "Use mm, retain intermediate precision and select display rounding separately.");
  for (const key of ["rawStockThicknessMm", "finishedThicknessMm"] as const) {
    const fact = input[key];
    if (fact.state === "known") number(fact.value, key);
    else add("unresolved-requirement", key, fact.reason, "Establish thickness semantics and the applicable source.");
  }
  if (input.convention.state !== "known") add("missing-convention", "convention", input.convention.reason, "Review the construction dimensional convention.");
  const o = input.frame.orientation;
  if (new Set([o.u.axis, o.v.axis, o.normal.axis]).size !== 3 || [o.u, o.v, o.normal].some(a => !["x", "y", "z"].includes(a.axis) || ![1, -1].includes(a.sign))) add("ambiguous-edge-mapping", "frame/orientation", "Signed local axes are not distinct.", "Resolve the exact physical frame without size sorting.");
  for (const face of ["a", "b"] as const) {
    if (input.frame.faces[face] !== panelFaceId(input.binding.occurrenceId, face)) add("ambiguous-edge-mapping", `frame/faces/${face}`, "Face identity belongs to another occurrence.", "Restore the source-bound A/B map.");
    const treatment = input.surfaceTreatments[face];
    if (treatment.state !== "known") add("unresolved-requirement", `surfaceTreatments/${face}`, treatment.reason, "Establish the face process or explicit no dimensional effect.");
    else if (treatment.value.product && catalogueReferenceIssues(treatment.value.product, "finish").length) add("stale-version", `surfaceTreatments/${face}`, "Finish pin is invalid.", "Review the exact finish definition.");
  }
  if (input.grain.state !== "known") add("unresolved-requirement", "grain", input.grain.reason, "Establish grain and sense separately from panel size.");
  for (const edge of EDGE_KEYS) {
    const map = input.frame.edges[edge], e = input.edges[edge];
    if (map.edgeId !== panelEdgeId(input.binding.occurrenceId, edge) || map.affects !== (edge.startsWith("u") ? "u" : "v")) add("ambiguous-edge-mapping", `frame/edges/${edge}`, "Physical edge identity or affected axis is inconsistent.", "Restore E1/E2→U and E3/E4→V.");
    if (e.treatment === "unknown") add("unresolved-requirement", `edges/${edge}`, "Edge treatment is unknown.", "Specify treatment or explicit no treatment.");
    if (e.treatment === "specified") {
      if (e.product.state !== "known" || catalogueReferenceIssues(e.product.value, "edge-treatment").length) add("stale-version", `edges/${edge}/product`, "A valid exact edge product pin is required.", "Resolve the applied edge version.");
      for (const [key, code] of [["nominalProductThicknessMm", "unknown-edge-thickness"], ["effectiveBuildUpMm", "unknown-effective-build-up"]] as const) {
        const fact = e[key];
        if (fact.state !== "known") add(code, `edges/${edge}/${key}`, fact.reason, "Supply the applicable product/process source; never substitute strip width.");
      }
    }
    for (const key of ["nominalProductThicknessMm", "effectiveBuildUpMm", "stripWidthMm", "thicknessOverhangMm"] as const) if (e[key].state === "known") number(e[key].value, `edges/${edge}/${key}`, true);
    if (e.treatment === "none" && e.effectiveBuildUpMm.state === "known" && e.effectiveBuildUpMm.value !== 0) add("incompatible-process", `edges/${edge}`, "No treatment conflicts with nonzero edge build-up.", "Resolve the contradictory edge specification.");
  }
  const material = input.material;
  if (material.state !== "known") add("unknown-material", "material", material.reason, "Resolve exact engineering stock and material-system identity.");
  else if (catalogueReferenceIssues(material.value.product, "material").length) add("stale-version", "material/product", "Material pin is invalid.", "Review the exact applied material version.");
  if (input.process.state !== "known") add("missing-profile", "process", input.process.reason, "Select and pin a reviewed applicable process profile.");
  else {
    const p = input.process.value;
    pin(p.pin, "process/pin");
    source(p.source, "process/source"); approval(p.approval, "process/approval", p.pin.fingerprint);
    if (input.expectedProcessPin.state !== "known" || !same(p.pin, input.expectedProcessPin.value)) add("stale-version", "process/pin", "Process pin differs from the expected reviewed version.", "Revalidate the exact profile; never select latest automatically.");
    const applicable = (a: typeof p.applicability, path: string) => {
      if (input.convention.state !== "known" || a.convention !== input.convention.value || material.state !== "known" || a.stockMaterialId !== material.value.stockMaterialId || a.materialSystemId !== material.value.materialSystemId || a.materialPin.id !== material.value.product.entry.id || a.materialPin.version !== material.value.product.entry.version || a.materialPin.fingerprint !== catalogueSnapshotFingerprint(material.value.product.entry)) add("incompatible-process", path, "Rule/profile does not match the exact material and convention.", "Choose a matching pinned profile or resolve the engineering convention.");
    };
    applicable(p.applicability, "process/applicability");
    const checkRule = (r: DimensionRule, path: string) => {
      pin(r.pin, `${path}/pin`);
      source(r.source, `${path}/source`); approval(r.approval, `${path}/approval`, r.pin.fingerprint); applicable(r.applicability, `${path}/applicability`);
      if (r.units !== "mm" || r.semantics === "unsupported" || r.from === r.to) add("incompatible-process", path, "Operation semantics or transition unsupported.", "Define and review the dimensional operation before calculation.", r.pin.id);
      if (!r.parameters.length) add("unresolved-requirement", `${path}/parameters`, "No explicit dimensional parameters.", "Supply parameters, including explicit zero where justified.", r.pin.id);
      const names = new Set<string>();
      r.parameters.forEach((v, i) => { if (names.has(v.name)) add("conflicting-allowances", `${path}/parameters/${i}`, "Duplicate parameter.", "Resolve to one definition per parameter."); names.add(v.name); if (v.units !== "mm") add("incompatible-process", path, "Parameter units must be mm.", "Supply explicit millimetres."); if (v.value.state === "known") number(v.value.value, `${path}/parameters/${i}`, true); else add("unresolved-requirement", `${path}/parameters/${i}`, v.value.reason, "Supply the source-backed allowance."); });
    };
    const rules = [...p.rules];
    const replaced = new Set<string>();
    for (const [i, override] of input.overrides.entries()) {
      const path = `overrides/${i}`, at = rules.findIndex(r => same(r.pin, override.replacesRule));
      if (replaced.has(override.replacesRule.id) || at < 0) add("conflicting-overrides", path, "Override target is missing, stale or repeated.", "Review one explicit replacement against the pinned base rule.");
      else { replaced.add(override.replacesRule.id); rules[at] = override.replacement; }
      if (!same(override.binding, current)) add("stale-binding", path, "Override belongs to another engineering scope.", "Review against the current occurrence/revision.");
      approval(override.approval, `${path}/approval`, override.replacement.pin.fingerprint);
    }
    const effects = new Set<string>(), ids = new Set<string>();
    rules.forEach((r, i) => { const path = `process/rules/${i}`; checkRule(r, path); if (effects.has(r.effectKey) || ids.has(r.pin.id)) add("conflicting-allowances", path, "Repeated rule/effect may double-count an allowance.", "Resolve semantic effect ownership before calculation.", r.pin.id); effects.add(r.effectKey); ids.add(r.pin.id); });
    for (const pair of p.incompatibleRuleIds) if (pair.every(id => ids.has(id))) add("incompatible-process", "process/rules", "Mutually incompatible rules selected.", "Resolve the operation sequence.");
  }
  return { diagnostics, contractConsistent: diagnostics.length === 0, productionEligibility: "blocked-architecture-only", manufacturingReady: false };
}

/** Validate a future stage result without deriving one or assigning eligibility. */
export function validateDimensionStageResult(value: DimensionsMm): boolean {
  return [value.u, value.v, value.t].every(n => Number.isFinite(n) && n > 0);
}
