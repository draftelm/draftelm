/** Presentation only. Never returned to engineering validators or project serializers. */
export function isSerializedReference(value: string): boolean {
  const start = value.search(/[\[{]/);
  if (start < 0) return false;
  try { const parsed: unknown = JSON.parse(value.slice(start)); return parsed !== null && typeof parsed === "object"; } catch { return false; }
}
export function referenceSummary(value: string): string {
  if (!isSerializedReference(value)) return value;
  // Stable display checksum only; never a domain identity or comparison.
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
  return `${value.startsWith("manufacturing-variant:") ? "Manufacturing variant" : "Source snapshot"} · ${(hash >>> 0).toString(16).padStart(8, "0").toUpperCase()}`;
}
export function orientationText(value: unknown): string {
  if (!value || typeof value !== "object") return "Not specified";
  const v = value as Record<string, unknown>;
  if (v.kind === "non-directional") return "Non-directional stock";
  if (v.kind === "directional" && ["u", "v"].includes(String(v.along))) return `Along physical ${String(v.along).toUpperCase()} · ${v.reversalAllowed === true ? "reversal permitted" : v.reversalAllowed === false ? "reversal not permitted" : "reversal not specified"}`;
  const axes = (["u", "v", "normal"] as const).map(key => {
    const axis = v[key] as { axis?: unknown; sign?: unknown } | undefined;
    return axis && ["x", "y", "z"].includes(String(axis.axis)) && [1, -1].includes(Number(axis.sign)) ? `${key === "normal" ? "T" : key.toUpperCase()} ${axis.sign === 1 ? "+" : "−"}${String(axis.axis).toUpperCase()}` : null;
  });
  return axes.every(Boolean) ? axes.join(" · ") : "Structured constraint; inspect technical source details";
}
/** Decode only known source-summary fields; never rehydrate or replace live state. */
export function configurationText(revision: string): string {
  try {
    const p = JSON.parse(revision).parameters, d = p?.dimensions;
    if (p?.family === "drawer-chest" && p.units === "mm" && d && [d.width, d.height, d.depth].every(n => typeof n === "number" && Number.isFinite(n) && n > 0) && Number.isSafeInteger(p.drawerCount) && p.drawerCount > 0) return `Drawer chest · ${d.width} × ${d.height} × ${d.depth} mm · ${p.drawerCount} drawers`;
  } catch { /* Unknown source remains explicitly undescribed. */ }
  return "Configuration summary unavailable; inspect the exact source reference";
}

import { proposalValueText } from "../../manufacturing/proposals";
/** Keep established business wording; render structured stock constraints explicitly. */
export function reviewText(value: unknown): string {
  if (value && typeof value === "object") {
    const v = value as Record<string, unknown>;
    if ("material" in v) return `${reviewText(v.material)} / stock constraint: ${reviewText(v.stockOrientation)}`;
    const inner = (v.status ? v.value : v) as Record<string, unknown> | undefined;
    if (inner && typeof inner === "object" && ["directional", "non-directional"].includes(String(inner.kind))) return `${orientationText(inner)}${v.status ? ` · ${v.status === "verified" ? "supplied verification" : v.status}` : ""}`;
  }
  const text = proposalValueText(value);
  return /[\[{][\s\S]*"[^"\n]+"\s*:/.test(text ?? "") ? "Structured requirement; inspect complete technical details" : text ?? "Not specified";
}
