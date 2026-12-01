/** Isolated 5D.5B solver for typed, captured applied inputs. No UI, persistence,
 * catalogue lookup, clock, machine rounding, geometry mutation or release. */
import { manufacturingFingerprint as fingerprint } from "../canonical";
import { catalogueReferenceIssues } from "../catalogue";
import { EDGE_KEYS } from "../topology";
import type { EdgeKey } from "../types";
import type {
  DimensionBinding, DimensionCalculationInput, DimensionCalculationOutput,
  DimensionDiagnostic, DimensionDiagnosticCode, DimensionRule, DimensionsMm,
  ManufacturingProcessProfile, Requirement,
} from "./contracts";
import { validateDimensionContract, validateDimensionStageResult } from "./validation";

export const MFC_SEQUENCE = ["initial-cutting-blank", "substrate-preparation", "prepared-substrate", "applied-edging", "required-finished"] as const;
const known = <T>(value: T): Requirement<T> => ({ state: "known", value });
const unresolved = <T>(reason: string): Requirement<T> => ({ state: "unresolved", reason });
const same = (a: unknown, b: unknown) => fingerprint(a) === fingerprint(b);

/** Definition consistency, NOT authentication. Approval is deliberately outside
 * the subject to avoid circular assertions and accidental self-authorisation. */
export function dimensionRuleFingerprint(rule: DimensionRule): string {
  const { pin, approval: _approval, ...definition } = rule;
  void _approval;
  return fingerprint({ policy: "dimension-rule-definition-1", id: pin.id, version: pin.version, ...definition });
}
export function dimensionProfileFingerprint(profile: ManufacturingProcessProfile): string {
  const { pin, approval: _approval, rules, ...definition } = profile;
  void _approval;
  return fingerprint({ policy: "dimension-profile-definition-1", id: pin.id, version: pin.version, ...definition,
    rules: rules.map(r => ({ pin: r.pin, definition: dimensionRuleFingerprint(r) })) });
}

/** Comparison bounds binary64 evaluation error only. Never a physical tolerance. */
export function dimensionArithmeticAgrees(a: number, b: number): boolean {
  return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 16 * Number.EPSILON * Math.max(Math.abs(a), Math.abs(b));
}

export function calculateManufacturingDimensions(input: DimensionCalculationInput, current: DimensionBinding): DimensionCalculationOutput {
  const diagnostics: DimensionDiagnostic[] = [];
  const add = (code: DimensionDiagnosticCode, path: string, message: string) => diagnostics.push({ code, path, message, occurrenceId: input.binding.occurrenceId, action: "Resolve this exact applied occurrence and applicable pinned process evidence before cutting." });
  let inputFingerprint = "";
  try { inputFingerprint = fingerprint({ calculator: "rectangular-prefaced-mfc-1/binary64-1", input }); }
  catch { add("invalid-number", "input", "Inputs must be finite plain manufacturing data; no result fingerprint can be issued."); }
  try { diagnostics.push(...validateDimensionContract(input, current).diagnostics); }
  catch { add("incompatible-process", "input", "Input is not a consistent typed dimension contract."); }
  const output: DimensionCalculationOutput = {
    binding: structuredClone(input.binding), inputFingerprint,
    processPin: input.process.state === "known" ? known(structuredClone(input.process.value.pin)) : unresolved("Process not established"),
    nominal: structuredClone(input.nominal), finished: unresolved("Finished-envelope applicability not established"),
    preparedSubstrate: unresolved("Applicable edge build-ups not established"), cuttingBlank: unresolved("Applicable preparation not established"),
    rawStockThicknessMm: structuredClone(input.rawStockThicknessMm), finishedThicknessMm: structuredClone(input.finishedThicknessMm),
    contributions: [], rules: [], sources: [], unresolved: diagnostics,
    calculation: "blocked", approval: { status: "unverified", reasons: ["No trusted current scoped approval resolver is installed."] },
    sequence: [], perEdge: Object.fromEntries(EDGE_KEYS.map(edge => [edge, { axis: edge.startsWith("u") ? "u" : "v", effectiveBuildUpMm: unresolved("Not resolved under applicable rule"), preparationRemovalMm: unresolved("Not resolved under applicable rule") }])) as DimensionCalculationOutput["perEdge"],
    perAxis: { u: { totalBuildUpMm: unresolved("Not resolved"), totalPreparationRemovalMm: unresolved("Not resolved") }, v: { totalBuildUpMm: unresolved("Not resolved"), totalPreparationRemovalMm: unresolved("Not resolved") } },
    compatibilitySignature: unresolved("Complete process and constraints required"),
    cuttingEligibility: { status: "blocked", reasons: ["Production authority is unavailable in Phase 5D.5B."] },
    manufacturingReady: false, projectRelease: "not-released",
  };
  if (!inputFingerprint) return output;
  const scope = input.supportedConstruction;
  if (!scope || scope.state !== "known") {
    add("missing-convention", "supportedConstruction", "An explicit supported construction-family convention is required; rectangular geometry alone is insufficient.");
    return output;
  }
  const construction = scope.value;
  if (construction.family !== "rectangular-prefaced-mfc-1" || construction.geometry !== "rectangular" || construction.materialFamily !== "pre-faced-mfc" || input.convention.state !== "known" || input.convention.value !== "finished-envelope") {
    add("incompatible-process", "supportedConstruction", "Only the explicit rectangular pre-faced MFC finished-envelope convention is supported.");
    return output;
  }
  output.sources.push(structuredClone(construction.conventionSource));
  if (!construction.conventionSource.reference.trim() || !construction.conventionSource.revision.trim()) add("missing-source", "supportedConstruction/conventionSource", "Convention needs applicable provenance and revision.");
  for (const [key, value] of Object.entries(input.binding)) if (!value.trim()) add("missing-source", `binding/${key}`, "Exact applied identity, revision and source binding must be populated.");
  const orientation = input.frame.orientation;
  if (construction.thicknessAxis !== orientation.normal.axis || !same(input.nominal, {
    u: construction.sourceDimensionsMm[orientation.u.axis], v: construction.sourceDimensionsMm[orientation.v.axis], t: construction.sourceDimensionsMm[orientation.normal.axis],
  })) add("ambiguous-edge-mapping", "supportedConstruction/sourceDimensionsMm", "Local U/V/T must equal exact source spans mapped through the physical signed frame.");
  if (!Object.values(construction.sourceDimensionsMm).every(n => Number.isFinite(n) && n > 0)) add("invalid-number", "supportedConstruction/sourceDimensionsMm", "Source dimensions must be finite and strictly positive.");
  if (input.material.state === "known" && !catalogueReferenceIssues(input.material.value.product, "material").length) {
    const spec = input.material.value.product.entry.specification;
    if (spec.status === "unassigned" || spec.value.kind !== "material" || spec.value.stockMaterialId !== input.material.value.stockMaterialId) add("unknown-material", "material", "Exact material definition does not match applied stock identity.");
    else if (spec.value.nominalThicknessMm === undefined || input.rawStockThicknessMm.state !== "known" || spec.value.nominalThicknessMm !== input.rawStockThicknessMm.value) add("incompatible-process", "rawStockThicknessMm", "Raw thickness must explicitly agree with the pinned board specification for this family.");
  }
  const thicknessCompatible = input.rawStockThicknessMm.state === "known" && input.finishedThicknessMm.state === "known"
    && input.rawStockThicknessMm.value === input.finishedThicknessMm.value && input.finishedThicknessMm.value === input.nominal.t;
  if (!thicknessCompatible) add("incompatible-process", "finishedThicknessMm", "This sequence cannot change thickness; raw board, required finished and geometry thickness must agree explicitly.");
  const structurallyBlocked = () => diagnostics.some(d => !["unapproved-rule", "unresolved-requirement", "unknown-effective-build-up"].includes(d.code));
  // A missing profile does not invalidate an independently established finished envelope.
  if (thicknessCompatible && !diagnostics.some(d => !["unapproved-rule", "unresolved-requirement", "unknown-effective-build-up", "missing-profile", "stale-version"].includes(d.code))
    && validateDimensionStageResult(input.nominal)) output.finished = known({ ...input.nominal });
  if (input.process.state !== "known") return output;
  const profile = input.process.value;
  output.sources.push(structuredClone(profile.source));
  if (!profile.supportedFamily || profile.supportedFamily.id !== construction.family || profile.supportedFamily.thickness !== "unchanged" || !same(profile.supportedFamily.sequence, MFC_SEQUENCE)) add("incompatible-process", "process/supportedFamily", "Unsupported or duplicated operation sequence; sheet trim, kerf and thickness-changing operations are outside this family.");
  else output.sequence = [...MFC_SEQUENCE];
  try {
    if (profile.pin.fingerprint !== dimensionProfileFingerprint(profile)) add("stale-version", "process/pin", "Profile definition differs from its captured canonical pin.");
  } catch { add("invalid-number", "process/pin", "Profile definition contains invalid data."); }
  const rules = [...profile.rules];
  const replaced = new Set<string>();
  for (const override of input.overrides) {
    const at = rules.findIndex(r => same(r.pin, override.replacesRule));
    if (at >= 0 && !replaced.has(override.replacesRule.id)) { rules[at] = override.replacement; replaced.add(override.replacesRule.id); }
  }
  const expected = construction.expectedRulePins;
  if (expected.length !== rules.length || new Set(expected.map(p => p.id)).size !== expected.length || rules.some(r => !expected.some(p => same(p, r.pin)))) add("stale-version", "supportedConstruction/expectedRulePins", "Exact applied rule pins differ; never replace them with latest definitions.");
  const effects = new Set<string>();
  const unchangedFaces = new Set<string>();
  let edgingSeen = false;
  for (const rule of rules) {
    output.rules.push(structuredClone(rule.pin)); output.sources.push(structuredClone(rule.source));
    try { if (rule.pin.fingerprint !== dimensionRuleFingerprint(rule)) add("stale-version", `rules/${rule.pin.id}`, "Rule definition differs from its canonical pin."); }
    catch { add("invalid-number", `rules/${rule.pin.id}`, "Invalid numeric rule definition."); }
    const edge = rule.target.kind === "edge" ? rule.target.edge : undefined;
    const prep = rule.operation === "pre-milling" && rule.semantics === "material-removal-allowance" && rule.from === "initial-cutting-blank" && rule.to === "prepared-substrate";
    const build = rule.operation === "edge-application" && rule.semantics === "outside-effective-build-up" && rule.from === "prepared-substrate" && rule.to === "required-finished";
    const face = rule.target.kind === "face" && rule.operation === "surface-finishing" && rule.semantics === "outside-effective-build-up" && rule.from === "prepared-substrate" && rule.to === "required-finished";
    const semanticKey = prep && edge ? `preparation:${edge}` : build && edge ? `build-up:${edge}` : face && rule.target.kind === "face" ? `unchanged-face:${rule.target.face}` : "unsupported";
    if (semanticKey === "unsupported" || effects.has(semanticKey) || rule.effectKey !== semanticKey) add("conflicting-allowances", `rules/${rule.pin.id}/effectKey`, "Unsupported, conflicting or repeated physical effect, even if IDs differ.");
    effects.add(semanticKey);
    if (build) edgingSeen = true;
    if (prep && edgingSeen) add("incompatible-process", "process/rules", "Preparation cannot follow applied edging.");
    const parameterName = prep ? "preparation-removal-mm" : face ? "face-build-up-mm" : "effective-build-up-mm";
    if (rule.parameters.length !== 1 || rule.parameters[0]?.name !== parameterName) { add("incompatible-process", `rules/${rule.pin.id}/parameters`, "Exactly one explicitly named effect parameter is supported."); continue; }
    const parameter = rule.parameters[0], range = parameter.supportedRangeMm;
    if (!range || !Number.isFinite(range.min) || !Number.isFinite(range.max) || range.min < 0 || range.max < range.min) add("incompatible-process", `rules/${rule.pin.id}/supportedRangeMm`, "Supply the applicable finite nonnegative rule domain; no production bounds are assumed.");
    const value = parameter.value;
    if (value.state !== "known") continue;
    if (!Number.isFinite(value.value) || value.value < 0 || range && (value.value < range.min || value.value > range.max)) { add("invalid-number", `rules/${rule.pin.id}/parameters`, "Effect is outside its explicit applicable domain."); continue; }
    if (edge && (prep || build)) {
      const applied = input.edges[edge], applicable = rule.supportedEdge;
      if (!applicable || applied.treatment === "unknown" || applied.treatment === "none" && (applicable.treatment !== "none" || applicable.product !== null)
        || applied.treatment === "specified" && (applicable.treatment !== "edge-band" || applied.product.state !== "known" || !same(applicable.product, applied.product.value))) {
        add("incompatible-process", `rules/${rule.pin.id}/supportedEdge`, "The rule must apply to this exact pinned edge product or explicit untreated edge.");
        continue;
      }
      if (build) {
        const treatment = input.edges[edge];
        if (treatment.treatment === "unknown" || treatment.effectiveBuildUpMm.state !== "known") continue;
        if (treatment.effectiveBuildUpMm.value !== value.value || treatment.treatment === "none" && value.value !== 0) { add("incompatible-process", `edges/${edge}`, "Applied effective build-up disagrees with this physical edge rule."); continue; }
        if (treatment.treatment === "specified" && treatment.product.state === "known") {
          const spec = treatment.product.value.entry.specification;
          if (spec.status === "unassigned" || spec.value.kind !== "edge-treatment" || spec.value.treatmentKind !== "edge-band") add("incompatible-process", `edges/${edge}/product`, "Only conventional edge-banding or explicit untreated edges are supported.");
          else if (spec.value.nominalThicknessMm !== undefined && treatment.nominalProductThicknessMm.state === "known" && spec.value.nominalThicknessMm !== treatment.nominalProductThicknessMm.value) add("incompatible-process", `edges/${edge}/nominalProductThicknessMm`, "Nominal product thickness contradicts its exact pin; it is not an effective-build-up rule.");
        }
      }
      output.perEdge[edge][prep ? "preparationRemovalMm" : "effectiveBuildUpMm"] = known(value.value);
      output.contributions.push({ rule: structuredClone(rule.pin), source: structuredClone(rule.source), from: rule.from, to: rule.to,
        axis: edge.startsWith("u") ? "u" : "v", edge, effectKey: rule.effectKey,
        deltaMm: prep ? -value.value : value.value, kind: prep ? "machine-operation-allowance" : "build-up-compensation" });
    } else if (face && rule.target.kind === "face") {
      const treatment = input.surfaceTreatments[rule.target.face];
      if (value.value !== 0 || treatment.state !== "known" || treatment.value.product !== null || !same(treatment.value.dimensionalRule, rule.pin)) add("incompatible-process", `surfaceTreatments/${rule.target.face}`, "Pre-faced material only: explicit zero face change and exact face rule required. Applied finishes/laminates are unsupported.");
      else unchangedFaces.add(rule.target.face);
    }
  }
  for (const edge of EDGE_KEYS) for (const kind of ["preparation", "build-up"]) if (!effects.has(`${kind}:${edge}`)) add("unresolved-requirement", `edges/${edge}/${kind}`, "Each physical edge needs one explicit applicable rule, including untreated and zero preparation.");
  for (const face of ["a", "b"] as const) if (!unchangedFaces.has(face)) add("incompatible-process", `surfaceTreatments/${face}`, "Explicit unchanged pre-faced surface evidence is required.");
  if (structurallyBlocked() || output.finished.state !== "known") return output;
  const allKnown = (key: "effectiveBuildUpMm" | "preparationRemovalMm") => EDGE_KEYS.every(edge => output.perEdge[edge][key].state === "known");
  const amount = (edge: EdgeKey, key: "effectiveBuildUpMm" | "preparationRemovalMm") => {
    const fact = output.perEdge[edge][key];
    if (fact.state !== "known") throw new Error("Internal unresolved effect; never substitute zero");
    return fact.value;
  };
  if (!allKnown("effectiveBuildUpMm")) return output;
  const builds = { u: amount("u-min", "effectiveBuildUpMm") + amount("u-max", "effectiveBuildUpMm"), v: amount("v-min", "effectiveBuildUpMm") + amount("v-max", "effectiveBuildUpMm") };
  output.perAxis.u.totalBuildUpMm = known(builds.u); output.perAxis.v.totalBuildUpMm = known(builds.v);
  const prepared = { u: input.nominal.u - builds.u, v: input.nominal.v - builds.v, t: input.nominal.t };
  if (!validateDimensionStageResult(prepared)) { add("impossible-dimension", "preparedSubstrate", "Build-up compensation leaves a nonpositive or nonfinite substrate."); return output; }
  output.preparedSubstrate = known(prepared);
  if (!allKnown("preparationRemovalMm")) return output;
  const removal = { u: amount("u-min", "preparationRemovalMm") + amount("u-max", "preparationRemovalMm"), v: amount("v-min", "preparationRemovalMm") + amount("v-max", "preparationRemovalMm") };
  output.perAxis.u.totalPreparationRemovalMm = known(removal.u); output.perAxis.v.totalPreparationRemovalMm = known(removal.v);
  const blank: DimensionsMm = { u: prepared.u + removal.u, v: prepared.v + removal.v, t: prepared.t };
  if (!validateDimensionStageResult(blank) || !["u", "v"].every(axis => {
    const a = axis as "u" | "v";
    return dimensionArithmeticAgrees(blank[a] - removal[a], prepared[a]) && dimensionArithmeticAgrees((blank[a] - removal[a]) + builds[a], input.nominal[a]);
  })) { add("impossible-dimension", "cuttingBlank", "Initial blank is nonfinite or fails forward reconstruction under binary64 comparison."); return output; }
  output.cuttingBlank = known(blank);
  const illustrative = output.sources.some(s => s.kind === "illustrative") || profile.approval.status === "illustrative"
    || rules.some(r => r.approval.status === "illustrative") || input.material.state === "known" && input.material.value.product.entry.syntheticExample
    || EDGE_KEYS.some(edge => input.edges[edge].product.state === "known" && input.edges[edge].product.value.entry.syntheticExample);
  output.calculation = illustrative ? "illustrative" : "calculated-unverified";
  const grain = input.grain;
  const grainSupported = grain.state === "known" && (grain.value.direction === "non-directional" || ["longitudinal", "transverse"].includes(grain.value.direction) && "sense" in grain.value && ["either", "positive", "negative"].includes(grain.value.sense));
  if (!grainSupported) add("unresolved-requirement", "grain", "An explicit supported local grain requirement is needed for compatibility and stock layout.");
  const rotations = construction.allowedRotations;
  const face = construction.faceConstraint;
  if (face.state !== "known" || !["a", "b"].includes(face.value.active) || typeof face.value.reversalAllowed !== "boolean") add("unresolved-requirement", "faceConstraint", "Explicit active face and reversal constraint required.");
  if (rotations.state !== "known" || !rotations.value.length || new Set(rotations.value).size !== rotations.value.length || rotations.value.some(r => ![0, 90, 180, 270].includes(r))) add("unresolved-requirement", "allowedRotations", "Explicit supported nonduplicated quarter-turn restrictions required.");
  if (grainSupported && face.state === "known" && rotations.state === "known" && !diagnostics.some(d => d.code !== "unapproved-rule")) {
    output.compatibilitySignature = known(fingerprint({ policy: "dimension-compatibility-1", family: construction.family,
      material: input.material, nominal: input.nominal, finished: output.finished, prepared: output.preparedSubstrate, blank,
      thickness: input.rawStockThicknessMm, edges: input.edges, effects: output.perEdge, faces: input.surfaceTreatments,
      face: face.value, grain: grain.value, rotations: [...rotations.value].sort((a, b) => a - b),
      profile: profile.pin, rules: rules.map(r => r.pin), overrides: input.overrides.map(o => ({ replacesRule: o.replacesRule, replacement: o.replacement.pin })),
    }));
  }
  return output;
}
