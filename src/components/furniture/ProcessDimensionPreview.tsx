"use client";
import type { DimensionCalculationOutput, DimensionsMm, Requirement } from "../../manufacturing/dimensions/contracts";
import { EDGE_KEYS } from "../../manufacturing/topology";
import { PROCESS_APPROVAL_STATUS } from "../../manufacturing/process/approval";
const displayed=(n:number)=>String(Number(n.toFixed(3)));
export const dimensionText = (r: Requirement<DimensionsMm>) => r.state === "known" ? `${displayed(r.value.u)} × ${displayed(r.value.v)} × ${displayed(r.value.t)} mm` : `Unresolved · ${r.reason}`;
export const amountText = (r: Requirement<number>) => r.state === "known" ? `${displayed(r.value)} mm` : "Not supplied";
export default function ProcessDimensionPreview({ result, draft = false, advanced = false }: { result: DimensionCalculationOutput; draft?: boolean; advanced?: boolean }) {
  return <section className="process-preview" aria-label={draft ? "Draft dimension preview" : "Applied process calculation"}>
    <h3>{draft ? "Draft preview · not applied" : "Applied project calculation"}</h3><p className="process-status">{PROCESS_APPROVAL_STATUS}</p>
    <dl className="process-dimensions"><div><dt>Required finished · U × V × T</dt><dd>{dimensionText(result.finished)}</dd></div><div><dt>Prepared substrate · U × V × T</dt><dd>{dimensionText(result.preparedSubstrate)}</dd></div><div><dt>Initial cutting blank · U × V × T</dt><dd>{dimensionText(result.cuttingBlank)}</dd></div><div><dt>Raw board thickness</dt><dd>{amountText(result.rawStockThicknessMm)}</dd></div><div><dt>Finished board thickness</dt><dd>{amountText(result.finishedThicknessMm)}</dd></div></dl>
    <p>Calculation: {result.calculation}. Display rounded to 0.001 mm; full precision is retained. Display precision is not a manufacturing tolerance.</p>
    {advanced && <><h4>Exact physical contributions</h4><div className="process-table-wrap"><table><thead><tr><th>Physical edge</th><th>Affected span</th><th>Effective build-up</th><th>Preparation removal</th></tr></thead><tbody>{EDGE_KEYS.map((edge, i) => <tr key={edge}><th>E{i + 1} · {edge}</th><td>{result.perEdge[edge].axis.toUpperCase()}</td><td>{amountText(result.perEdge[edge].effectiveBuildUpMm)}</td><td>{amountText(result.perEdge[edge].preparationRemovalMm)}</td></tr>)}</tbody></table></div><details><summary>Rule pins, source evidence and calculation diagnostics</summary><ul>{result.contributions.map(c => <li key={c.effectKey}>{c.effectKey} · {c.deltaMm} mm · {c.rule.id} v{c.rule.version} · {c.source.kind}: {c.source.reference} / {c.source.revision}</li>)}</ul><ul>{result.unresolved.filter(d=>d.code!=="unapproved-rule").map((d,i)=><li key={i}>{d.path}: {d.message}</li>)}</ul><p>Rule approval assertions are unverified. Trusted approval is unavailable.</p></details></>}
  </section>;
}
