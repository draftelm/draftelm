/** Pure, deliberately fail-closed future nester admission boundary. No production
 * authority resolver is installed in 5B, so no trusted item can be minted here. */
import { manufacturingFingerprint as fingerprint, equalManufacturingData } from "../canonical";
import { catalogueReferenceIssues } from "../catalogue";
import type { CatalogueReference } from "../catalogue";
import type { DimensionBinding, DimensionCalculationInput, DimensionCalculationOutput, Requirement, RuleSource, TrustedNestingComponent, VersionPin } from "./contracts";
import { calculateManufacturingDimensions } from "./engine";

export interface NestingStockEvidence {
  identity: VersionPin;
  material: CatalogueReference;
  rawThicknessMm: number;
  source: RuleSource;
  grainAlong: "u" | "v" | "non-directional";
}
export interface NestingAdmission {
  component: Requirement<TrustedNestingComponent>;
  reasons: string[];
  manufacturingReady: false;
}
/** Recompute from CURRENT captured applied inputs, never from legacy nominal
 * data or a cached result. Callers must obtain current inputs from reviewed Apply
 * in 5C. This API deliberately has no cutSize or arbitrary eligibility flag. */
export function assessNestingEligibility(result: DimensionCalculationOutput, currentInput: DimensionCalculationInput, currentBinding: DimensionBinding, stock: Requirement<NestingStockEvidence>): NestingAdmission {
  const reasons: string[] = [];
  const current = calculateManufacturingDimensions(currentInput, currentBinding);
  try {
    if (!equalManufacturingData(result,current)) reasons.push("Calculation, source revision, process/rule pins, parameters or approval assertions are stale or altered.");
  } catch { reasons.push("Invalid result data cannot establish a cutting blank."); }
  reasons.push(...describePlanningNestingBlockers(current,currentInput,stock));
  return { component: { state: "unresolved", reason: reasons.join(" ") }, reasons, manufacturingReady: false };
}

/** Explanatory planning blockers only. The planning assembler has independently
 * checked the complete factory projection against exact applied inputs. This
 * helper cannot produce a trusted component; the public admission API above
 * retains its independent recalculation and result comparison. */
export function describePlanningNestingBlockers(current:DimensionCalculationOutput,currentInput:DimensionCalculationInput,stock:Requirement<NestingStockEvidence>):string[] {
  const reasons:string[]=[];
  if (current.calculation === "blocked" || current.cuttingBlank.state !== "known") reasons.push("Unresolved or nominal-only dimensions are not cutting blanks.");
  if (current.calculation === "illustrative" || current.sources.some(s => s.kind === "illustrative")) reasons.push("Illustrative fixtures are never production cutting evidence.");
  if (current.unresolved.length) reasons.push(...current.unresolved.map(d => `${d.code}: ${d.path}`));
  if (current.compatibilitySignature.state !== "known") reasons.push("Manufacturing compatibility signature is unresolved.");
  if (stock.state !== "known") reasons.push("Exact available stock identity, version, material and source are required.");
  else {
    const s = stock.value;
    if (!s.identity.id.trim() || !Number.isSafeInteger(s.identity.version) || s.identity.version < 1 || !s.identity.fingerprint.trim() || !s.source.reference.trim() || !s.source.revision.trim()) reasons.push("Stock identity/version/provenance is incomplete.");
    if (s.source.kind === "illustrative" || s.material.entry.syntheticExample) reasons.push("Illustrative stock is ineligible.");
    if (catalogueReferenceIssues(s.material, "material").length || currentInput.material.state !== "known" || fingerprint(s.material) !== fingerprint(currentInput.material.value.product)) reasons.push("Stock material does not match the exact applied pin.");
    if (!Number.isFinite(s.rawThicknessMm) || s.rawThicknessMm <= 0 || currentInput.rawStockThicknessMm.state !== "known" || s.rawThicknessMm !== currentInput.rawStockThicknessMm.value) reasons.push("Stock thickness is incompatible.");
    const grain = currentInput.grain;
    if (grain.state !== "known" || !["u", "v", "non-directional"].includes(s.grainAlong)
      || grain.value.direction === "longitudinal" && s.grainAlong !== "u" || grain.value.direction === "transverse" && s.grainAlong !== "v") reasons.push("Stock grain is missing or incompatible with local panel requirements.");
  }
  reasons.push("No trusted current approval resolver exists: authority, evidence, applicability, exact scope and revocation cannot be verified. Production cutting remains blocked.");
  return reasons;
}
