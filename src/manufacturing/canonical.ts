/** Portable, collision-free canonical JSON fingerprints, following the engine's
 * revision convention. Not compact hashes, part numbers or security signatures. */
export function manufacturingFingerprint(value: unknown): string {
  const visit = (v: unknown): unknown => {
    if (v && typeof v === "object" && Object.getOwnPropertySymbols(v).length) throw new Error("Symbol keys are not manufacturing JSON data.");
    if (v === null || typeof v === "string" || typeof v === "boolean") return v;
    if (typeof v === "number" && Number.isFinite(v)) return Object.is(v, -0) ? 0 : v;
    if (Array.isArray(v)) {
      if (Object.keys(v).length !== v.length || !Array.from({ length: v.length }, (_, i) => Object.prototype.hasOwnProperty.call(v, i)).every(Boolean)) throw new Error("Sparse or extended arrays are not manufacturing JSON data.");
      return v.map(visit);
    }
    if (v && typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype) return Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([k, child]) => [k, visit(child)]));
    throw new Error("Manufacturing data must contain finite plain JSON values only.");
  };
  return JSON.stringify(visit(value));
}

export const compareManufacturingText = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;

/** Equality with the same finite plain-JSON semantics as the canonical string,
 * without allocating one escaped string for a whole projection. Large source
 * and process fingerprints are compared verbatim, never by a lossy digest. */
export function equalManufacturingData(a: unknown, b: unknown): boolean {
  if (a === null || b === null) return a === b;
  if (typeof a !== typeof b) return false;
  if (typeof a === "number") return Number.isFinite(a) && Number.isFinite(b) && a === b;
  if (typeof a === "string" || typeof a === "boolean") return a === b;
  if (typeof a !== "object" || typeof b !== "object") return false;
  if (Object.getOwnPropertySymbols(a).length || Object.getOwnPropertySymbols(b).length) return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || Object.keys(a).length !== a.length || Object.keys(b).length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!Object.prototype.hasOwnProperty.call(a, i) || !Object.prototype.hasOwnProperty.call(b, i) || !equalManufacturingData(a[i], b[i])) return false;
    return true;
  }
  if (Object.getPrototypeOf(a) !== Object.prototype || Object.getPrototypeOf(b) !== Object.prototype) return false;
  const x = a as Record<string, unknown>, y = b as Record<string, unknown>, keys = Object.keys(x).sort(), other = Object.keys(y).sort();
  return keys.length === other.length && keys.every((k, i) => k === other[i] && equalManufacturingData(x[k], y[k]));
}
