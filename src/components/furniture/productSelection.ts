import { appendCatalogueVersion, mergeManufacturingCatalogue } from "../../manufacturing/catalogue";
import type { CatalogueEntry, CatalogueKind, CatalogueProduct, CatalogueReference, ManufacturingCatalogue } from "../../manufacturing/catalogue";

export const PRODUCT_FIELDS = ["manufacturer", "product", "range", "type", "decor", "sku"] as const;
export const PRODUCT_LABELS = { manufacturer: "Manufacturer / brand", product: "Product", range: "Range", type: "Type", decor: "Decor / colour", sku: "Product / SKU reference" };
export function productFacts(entry: CatalogueEntry): [string, string][] {
  if (entry.specification.status === "unassigned") return [["Status", "Not specified"]];
  const d = entry.specification.value;
  return [...PRODUCT_FIELDS.map(k => [PRODUCT_LABELS[k], d.product?.[k] ?? "Not specified"] as [string, string]),
    ["Nominal thickness", "nominalThicknessMm" in d && d.nominalThicknessMm !== undefined ? `${d.nominalThicknessMm} mm` : "Not specified"],
    ["Manufacturer codes", d.manufacturerCodes.map(c => `${c.manufacturerId}: ${c.code}`).join(", ") || "Not specified"]];
}
export function productUnavailable(entry: CatalogueEntry, stockId: string, thickness: number): string | undefined {
  if (entry.specification.status === "unassigned") return "Definition not specified";
  const d = entry.specification.value;
  if (d.kind === "material" && (d.stockMaterialId !== stockId || d.nominalThicknessMm !== undefined && d.nominalThicknessMm !== thickness)) return "Different engineering stock or thickness — source change required";
}
export function findProducts(catalogue: ManufacturingCatalogue, kind: CatalogueKind, search: string): CatalogueEntry[] {
  const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return catalogue.entries.filter(e => e.kind === kind && words.every(w => [e.name, ...productFacts(e).map(([, v]) => v)].join(" ").toLowerCase().includes(w)));
}
export interface CustomProduct { name: string; manufacturer: string; product: string; range: string; type: string; decor: string; sku: string; thickness: string; treatmentKind: "edge-band" | "lipping" | "other" }
export const emptyCustomProduct = (): CustomProduct => ({ name: "", manufacturer: "", product: "", range: "", type: "", decor: "", sku: "", thickness: "", treatmentKind: "edge-band" });
/** Local proposal only; existing strict parser, immutable versioning and pin merge validate it. */
export function customProductVersion(catalogue: ManufacturingCatalogue, pins: CatalogueReference[], kind: CatalogueKind, supplied: CustomProduct, stockId: string, thickness: number, synthetic: boolean) {
  if (!supplied.name.trim()) throw new Error("Name the supplied product before creating a proposal.");
  const id = `custom-${supplied.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
  if (id === "custom-") throw new Error("Use a product name containing letters or numbers.");
  const known = mergeManufacturingCatalogue(catalogue, catalogue, pins), owner = { kind: "project" as const, id: "local" };
  const product: CatalogueProduct = { schemaVersion: 1 };
  for (const key of PRODUCT_FIELDS) if (supplied[key].trim()) product[key] = supplied[key].trim();
  const common = { product, manufacturerCodes: supplied.manufacturer.trim() && supplied.sku.trim() ? [{ manufacturerId: supplied.manufacturer.trim(), code: supplied.sku.trim() }] : [], supplierCodes: [] };
  const definition = kind === "material" ? { ...common, kind, stockMaterialId: stockId, nominalThicknessMm: thickness }
    : kind === "finish" ? { ...common, kind, specificationId: supplied.sku.trim() || supplied.name.trim() }
      : { ...common, kind, treatmentKind: supplied.treatmentKind, ...(supplied.sku.trim() ? { specificationId: supplied.sku.trim() } : {}), ...(supplied.thickness.trim() ? { nominalThicknessMm: Number(supplied.thickness) } : {}) };
  const entry: CatalogueEntry = { id, owner, kind, version: Math.max(0, ...known.entries.filter(e => e.id === id && e.owner.kind === owner.kind && e.owner.id === owner.id).map(e => e.version)) + 1, name: supplied.name.trim(), syntheticExample: synthetic, specification: { status: "provisional", reason: synthetic ? "SYNTHETIC custom product; no manufacturing or purchasing approval." : "User-supplied custom product proposal; source and engineering approval unresolved.", value: definition } };
  return { catalogue: appendCatalogueVersion(known, entry), entry };
}
